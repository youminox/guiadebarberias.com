import { AMAZON_TAG_ES, type AmazonProductRecommendation } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const MEMORY_CACHE_TTL_MS = 5 * 60 * 1000;

export interface AmazonCreatorsItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonCreatorsVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonCreatorsBundleParams {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: "ES";
  partnerTag?: string;
}

export interface AmazonCreatorsBundleResponse {
  ok: boolean;
  action?: string;
  country: string;
  partner_tag: string;
  live: boolean;
  reason?: string;
  items: Record<string, AmazonCreatorsItem>;
  searches: Record<string, AmazonCreatorsItem[]>;
  dimensions: string[];
  variations: AmazonCreatorsVariation[];
}

export interface AmazonCreatorsVariationsResponse {
  ok: boolean;
  country: string;
  partner_tag: string;
  asin: string;
  live: boolean;
  reason?: string;
  dimensions: string[];
  variations: AmazonCreatorsVariation[];
}

export interface AmazonCreatorsSearchResponse {
  ok: boolean;
  country: string;
  partner_tag: string;
  live: boolean;
  reason?: string;
  results: AmazonCreatorsItem[];
}

const bundleCache = new Map<
  string,
  { at: number; data: AmazonCreatorsBundleResponse }
>();
const bundleInflight = new Map<string, Promise<AmazonCreatorsBundleResponse>>();

const variationsCache = new Map<
  string,
  { at: number; data: AmazonCreatorsVariationsResponse }
>();
const variationsInflight = new Map<
  string,
  Promise<AmazonCreatorsVariationsResponse>
>();

const searchCache = new Map<
  string,
  { at: number; data: AmazonCreatorsSearchResponse }
>();
const searchInflight = new Map<string, Promise<AmazonCreatorsSearchResponse>>();

function emptyBundle(
  country: string,
  partnerTag: string,
  reason?: string
): AmazonCreatorsBundleResponse {
  return {
    ok: false,
    country,
    partner_tag: partnerTag,
    live: false,
    reason,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };
}

export async function fetchAmazonCreatorsBundle(
  params: AmazonCreatorsBundleParams
): Promise<AmazonCreatorsBundleResponse> {
  const country = params.country || "ES";
  const partnerTag = params.partnerTag || AMAZON_TAG_ES;

  const cleanAsins = Array.from(
    new Set(
      (params.asins || [])
        .map((a) => a.trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  ).sort();

  const cleanQueries = Array.from(
    new Set((params.searchQueries || []).map((q) => q.trim()).filter(Boolean))
  )
    .slice(0, 6)
    .sort();

  const cleanVariationAsin =
    params.variationAsin && ASIN_RE.test(params.variationAsin.trim().toUpperCase())
      ? params.variationAsin.trim().toUpperCase()
      : "";

  if (
    cleanAsins.length === 0 &&
    cleanQueries.length === 0 &&
    !cleanVariationAsin
  ) {
    return emptyBundle(country, partnerTag, "empty_request");
  }

  const cacheKey = JSON.stringify({
    c: country,
    t: partnerTag,
    a: cleanAsins,
    q: cleanQueries,
    v: cleanVariationAsin,
  });

  const cached = bundleCache.get(cacheKey);
  if (cached && Date.now() - cached.at < MEMORY_CACHE_TTL_MS) {
    return cached.data;
  }

  const pending = bundleInflight.get(cacheKey);
  if (pending) return pending;

  const promise = (async (): Promise<AmazonCreatorsBundleResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country,
          partner_tag: partnerTag,
          asins: cleanAsins,
          search_queries: cleanQueries,
          variation_asin: cleanVariationAsin || undefined,
        }),
      });
      if (!res.ok) {
        return emptyBundle(country, partnerTag, `http_${res.status}`);
      }
      const data = (await res.json()) as Partial<AmazonCreatorsBundleResponse>;
      const normalized: AmazonCreatorsBundleResponse = {
        ok: Boolean(data.ok),
        action: data.action || "bundle",
        country: data.country || country,
        partner_tag: data.partner_tag || partnerTag,
        live: Boolean(data.live),
        reason: data.reason,
        items: data.items && typeof data.items === "object" ? data.items : {},
        searches:
          data.searches && typeof data.searches === "object"
            ? data.searches
            : {},
        dimensions: Array.isArray(data.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data.variations) ? data.variations : [],
      };
      bundleCache.set(cacheKey, { at: Date.now(), data: normalized });
      return normalized;
    } catch {
      return emptyBundle(country, partnerTag, "network_error");
    } finally {
      bundleInflight.delete(cacheKey);
    }
  })();

  bundleInflight.set(cacheKey, promise);
  return promise;
}

export async function fetchAmazonCreatorsVariations(
  asin: string,
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonCreatorsVariationsResponse> {
  const cleanAsin = asin.trim().toUpperCase();
  if (!ASIN_RE.test(cleanAsin)) {
    return {
      ok: false,
      country: "ES",
      partner_tag: partnerTag,
      asin: cleanAsin,
      live: false,
      dimensions: [],
      variations: [],
    };
  }

  const cacheKey = `ES:${partnerTag}:${cleanAsin}`;
  const cached = variationsCache.get(cacheKey);
  if (cached && Date.now() - cached.at < MEMORY_CACHE_TTL_MS) {
    return cached.data;
  }

  const pending = variationsInflight.get(cacheKey);
  if (pending) return pending;

  const promise = (async (): Promise<AmazonCreatorsVariationsResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "variations",
          country: "ES",
          partner_tag: partnerTag,
          variation_asin: cleanAsin,
        }),
      });
      if (!res.ok) {
        return {
          ok: false,
          country: "ES",
          partner_tag: partnerTag,
          asin: cleanAsin,
          live: false,
          reason: `http_${res.status}`,
          dimensions: [],
          variations: [],
        };
      }
      const data = (await res.json()) as Partial<AmazonCreatorsVariationsResponse>;
      const normalized: AmazonCreatorsVariationsResponse = {
        ok: Boolean(data.ok),
        country: data.country || "ES",
        partner_tag: data.partner_tag || partnerTag,
        asin: data.asin || cleanAsin,
        live: Boolean(data.live),
        reason: data.reason,
        dimensions: Array.isArray(data.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data.variations) ? data.variations : [],
      };
      variationsCache.set(cacheKey, { at: Date.now(), data: normalized });
      return normalized;
    } catch {
      return {
        ok: false,
        country: "ES",
        partner_tag: partnerTag,
        asin: cleanAsin,
        live: false,
        reason: "network_error",
        dimensions: [],
        variations: [],
      };
    } finally {
      variationsInflight.delete(cacheKey);
    }
  })();

  variationsInflight.set(cacheKey, promise);
  return promise;
}

export async function fetchAmazonCreatorsSearch(
  keywords: string,
  limit = 3,
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonCreatorsSearchResponse> {
  const cleanKeywords = keywords.trim();
  if (!cleanKeywords) {
    return {
      ok: false,
      country: "ES",
      partner_tag: partnerTag,
      live: false,
      results: [],
    };
  }

  const cacheKey = `ES:${partnerTag}:${limit}:${cleanKeywords.toLowerCase()}`;
  const cached = searchCache.get(cacheKey);
  if (cached && Date.now() - cached.at < MEMORY_CACHE_TTL_MS) {
    return cached.data;
  }

  const pending = searchInflight.get(cacheKey);
  if (pending) return pending;

  const promise = (async (): Promise<AmazonCreatorsSearchResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "search",
          country: "ES",
          partner_tag: partnerTag,
          keywords: cleanKeywords,
          limit,
        }),
      });
      if (!res.ok) {
        return {
          ok: false,
          country: "ES",
          partner_tag: partnerTag,
          live: false,
          reason: `http_${res.status}`,
          results: [],
        };
      }
      const data = (await res.json()) as Partial<AmazonCreatorsSearchResponse>;
      const normalized: AmazonCreatorsSearchResponse = {
        ok: Boolean(data.ok),
        country: data.country || "ES",
        partner_tag: data.partner_tag || partnerTag,
        live: Boolean(data.live),
        reason: data.reason,
        results: Array.isArray(data.results) ? data.results : [],
      };
      searchCache.set(cacheKey, { at: Date.now(), data: normalized });
      return normalized;
    } catch {
      return {
        ok: false,
        country: "ES",
        partner_tag: partnerTag,
        live: false,
        reason: "network_error",
        results: [],
      };
    } finally {
      searchInflight.delete(cacheKey);
    }
  })();

  searchInflight.set(cacheKey, promise);
  return promise;
}

export function resolveLiveItemForProduct(
  product: AmazonProductRecommendation,
  bundle: AmazonCreatorsBundleResponse | null
): AmazonCreatorsItem | null {
  if (!bundle || !bundle.live) return null;
  if (product.asinES) {
    const byAsin = bundle.items[product.asinES.toUpperCase()];
    if (byAsin) return byAsin;
  }
  const searchList = bundle.searches[product.queryES] || [];
  if (searchList.length === 0) return null;
  const firstInStock = searchList.find((it) => it.in_stock && !it.is_out_of_stock);
  return firstInStock || searchList[0] || null;
}

export function getInStockAlternativesForProduct(
  product: AmazonProductRecommendation,
  bundle: AmazonCreatorsBundleResponse | null,
  extraSearches: Record<string, AmazonCreatorsItem[]>,
  excludeAsin?: string | null
): AmazonCreatorsItem[] {
  const pool = [
    ...(bundle?.searches[product.queryES] || []),
    ...(extraSearches[product.queryES] || []),
  ];
  const seen = new Set<string>();
  const excluded = excludeAsin ? excludeAsin.toUpperCase() : "";
  const out: AmazonCreatorsItem[] = [];
  for (const item of pool) {
    const asin = (item.asin || "").toUpperCase();
    if (!asin || asin === excluded || seen.has(asin)) continue;
    if (!item.in_stock || item.is_out_of_stock) continue;
    seen.add(asin);
    out.push(item);
    if (out.length >= 2) break;
  }
  return out;
}

export function formatCreatorsUpdatedAt(iso?: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat("es-ES", {
      timeZone: "Europe/Madrid",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace("T", " ");
  }
}
