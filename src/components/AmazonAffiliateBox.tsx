"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  AmazonProductRecommendation,
  AmazonStoreRegion,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";
import {
  AmazonCreatorsBundleResponse,
  AmazonCreatorsItem,
  AmazonCreatorsVariation,
  fetchAmazonCreatorsBundle,
  fetchAmazonCreatorsSearch,
  fetchAmazonCreatorsVariations,
  formatCreatorsUpdatedAt,
  getInStockAlternativesForProduct,
  resolveLiveItemForProduct,
} from "@/lib/amazon-creators-client";

interface AmazonAffiliateBoxProps {
  variant: "verdict" | "vs" | "inline" | "showcase" | "sidebar";
  sectionTitle?: string;
  sectionSubtitle?: string;
  products: [
    AmazonProductRecommendation,
    AmazonProductRecommendation,
    AmazonProductRecommendation,
  ];
}

function CategoryIcon({
  type,
  size = "md",
}: {
  type: AmazonProductRecommendation["categoryType"];
  size?: "sm" | "md" | "lg";
}) {
  const boxClass =
    size === "sm"
      ? "h-10 w-10 rounded-lg"
      : size === "lg"
      ? "h-20 w-20 rounded-2xl"
      : "h-12 w-12 rounded-xl";
  const iconClass =
    size === "sm" ? "h-5 w-5" : size === "lg" ? "h-9 w-9" : "h-6 w-6";

  if (type === "clipper" || type === "trimmer") {
    return (
      <div
        className={`flex ${boxClass} shrink-0 items-center justify-center bg-amber-500/15 text-amber-700 border border-amber-300/70`}
      >
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <rect x="8" y="6" width="8" height="14" rx="2" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 6V3m2 3V3m2 3V3m2 3V3m2 3V3M12 11v4"
          />
        </svg>
      </div>
    );
  }
  if (type === "shaver") {
    return (
      <div
        className={`flex ${boxClass} shrink-0 items-center justify-center bg-amber-500/15 text-amber-700 border border-amber-300/70`}
      >
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <rect x="6" y="3" width="12" height="5" rx="1.5" />
          <rect x="7" y="8" width="10" height="13" rx="2" />
          <circle cx="12" cy="14" r="1.5" fill="currentColor" />
        </svg>
      </div>
    );
  }
  if (type === "scissors") {
    return (
      <div
        className={`flex ${boxClass} shrink-0 items-center justify-center bg-amber-500/15 text-amber-700 border border-amber-300/70`}
      >
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <circle cx="6" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <line x1="20" y1="4" x2="8.12" y2="15.88" />
          <line x1="14.47" y1="14.48" x2="20" y2="20" />
          <line x1="8.12" y1="8.12" x2="12" y2="12" />
        </svg>
      </div>
    );
  }
  if (type === "razor" || type === "blade") {
    return (
      <div
        className={`flex ${boxClass} shrink-0 items-center justify-center bg-amber-500/15 text-amber-700 border border-amber-300/70`}
      >
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <rect x="4" y="4" width="16" height="5" rx="1" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v11m-3 0h6" />
        </svg>
      </div>
    );
  }
  return (
    <div
      className={`flex ${boxClass} shrink-0 items-center justify-center bg-slate-900 text-amber-400 border border-amber-500/40 shadow-2xs`}
    >
      <svg
        className={iconClass}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
        />
      </svg>
    </div>
  );
}

function ProductImage({
  src,
  alt,
  categoryType,
  size = "md",
}: {
  src?: string | null;
  alt: string;
  categoryType: AmazonProductRecommendation["categoryType"];
  size?: "sm" | "md" | "lg";
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return <CategoryIcon type={categoryType} size={size} />;
  }

  const sizeClass =
    size === "sm"
      ? "h-12 w-12 rounded-lg p-1"
      : size === "lg"
      ? "h-24 w-24 sm:h-28 sm:w-28 rounded-2xl p-2"
      : "h-16 w-16 rounded-xl p-1.5";

  return (
    <div
      className={`flex ${sizeClass} shrink-0 items-center justify-center bg-white border border-slate-200/80 shadow-2xs overflow-hidden`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}

function StoreToggle({
  region,
  setRegion,
  dark = false,
}: {
  region: AmazonStoreRegion;
  setRegion: (r: AmazonStoreRegion) => void;
  dark?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
        dark
          ? "bg-white/10 border-white/15 text-slate-200"
          : "bg-white/95 border-slate-200 text-slate-600"
      }`}
    >
      <span>Tienda:</span>
      <button
        type="button"
        onClick={() => setRegion("US")}
        className={`px-1.5 py-0.5 rounded-full transition cursor-pointer ${
          region === "US"
            ? "bg-amber-400 text-slate-950 font-extrabold"
            : dark
            ? "hover:text-white"
            : "hover:text-slate-950"
        }`}
        title={`Ver en Amazon.com (${AMAZON_TAG_US})`}
      >
        🇺🇸 US/Global
      </button>
      <span>/</span>
      <button
        type="button"
        onClick={() => setRegion("ES")}
        className={`px-1.5 py-0.5 rounded-full transition cursor-pointer ${
          region === "ES"
            ? "bg-amber-400 text-slate-950 font-extrabold"
            : dark
            ? "hover:text-white"
            : "hover:text-slate-950"
        }`}
        title={`Ver en Amazon España (${AMAZON_TAG_ES})`}
      >
        🇪🇸 ES
      </button>
    </div>
  );
}

function ViewModeToggle({
  viewMode,
  setViewMode,
}: {
  viewMode: "cards" | "table";
  setViewMode: (m: "cards" | "table") => void;
}) {
  return (
    <div className="inline-flex items-center rounded-full bg-white/10 border border-white/15 p-0.5 text-[11px] font-bold text-slate-200">
      <button
        type="button"
        onClick={() => setViewMode("cards")}
        className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
          viewMode === "cards"
            ? "bg-amber-400 text-slate-950 font-extrabold"
            : "hover:text-white"
        }`}
      >
        Tarjetas
      </button>
      <button
        type="button"
        onClick={() => setViewMode("table")}
        className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
          viewMode === "table"
            ? "bg-amber-400 text-slate-950 font-extrabold"
            : "hover:text-white"
        }`}
      >
        Tabla Comparativa
      </button>
    </div>
  );
}

interface EffectiveOffer {
  imageUrl: string | null;
  priceDisplay: string | null;
  listPriceDisplay: string | null;
  savingsPercentage: number | null;
  inStock: boolean;
  isOutOfStock: boolean;
  url: string;
  fetchedAt: string | null;
  live: boolean;
  asin: string | null;
}

function LivePriceAndStockBlock({
  offer,
  alternatives,
  dark = false,
  compact = false,
}: {
  offer: EffectiveOffer;
  alternatives: AmazonCreatorsItem[];
  dark?: boolean;
  compact?: boolean;
}) {
  if (!offer.live) return null;

  if (offer.isOutOfStock) {
    return (
      <div className={compact ? "mt-2 space-y-1.5" : "mt-3 space-y-2"}>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/60 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-700 dark:text-amber-300">
          <span className={dark ? "text-amber-300" : "text-amber-800"}>
            ⚠️ Temporalmente sin stock
          </span>
        </span>
        {alternatives.length > 0 && (
          <div
            className={`rounded-xl border p-2.5 text-left ${
              dark
                ? "border-amber-400/30 bg-white/5 text-slate-200"
                : "border-amber-300/70 bg-amber-50/70 text-slate-800"
            }`}
          >
            <p
              className={`text-[10px] font-extrabold uppercase tracking-wider mb-1.5 ${
                dark ? "text-amber-300" : "text-amber-900"
              }`}
            >
              Alternativas en stock en Amazon.es:
            </p>
            <div className="space-y-1.5">
              {alternatives.map((alt) => (
                <a
                  key={alt.asin}
                  href={
                    alt.detail_page_url ||
                    `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`
                  }
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[11px] transition ${
                    dark
                      ? "bg-white/10 hover:bg-white/15 text-white"
                      : "bg-white hover:bg-amber-100/60 text-slate-900 border border-amber-200/70"
                  }`}
                >
                  <span className="truncate font-semibold">
                    {alt.title || alt.asin}
                  </span>
                  <span className="shrink-0 font-extrabold text-emerald-600">
                    {alt.price_display ? `${alt.price_display} ↗` : "Ver ↗"}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!offer.priceDisplay) return null;

  return (
    <div
      className={`${
        compact ? "mt-2" : "mt-3"
      } flex flex-wrap items-center gap-x-2 gap-y-1`}
    >
      <span
        className={`${
          compact ? "text-base" : "text-xl"
        } font-black tracking-tight ${dark ? "text-white" : "text-slate-950"}`}
      >
        {offer.priceDisplay}
      </span>
      {offer.listPriceDisplay && offer.listPriceDisplay !== offer.priceDisplay && (
        <span
          className={`text-xs line-through ${
            dark ? "text-slate-400" : "text-slate-400"
          }`}
        >
          {offer.listPriceDisplay}
        </span>
      )}
      {offer.savingsPercentage !== null && offer.savingsPercentage > 0 && (
        <span className="inline-flex items-center rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
          -{offer.savingsPercentage}%
        </span>
      )}
      {offer.inStock && (
        <span
          className={`inline-flex items-center text-[11px] font-bold ${
            dark ? "text-emerald-300" : "text-emerald-700"
          }`}
        >
          ✓ En stock
        </span>
      )}
    </div>
  );
}

function VariationSelector({
  variations,
  selectedAsin,
  onSelect,
  dark = false,
}: {
  variations: AmazonCreatorsVariation[];
  selectedAsin: string | null;
  onSelect: (asin: string) => void;
  dark?: boolean;
}) {
  if (variations.length <= 1) return null;

  return (
    <div className="mt-3">
      <p
        className={`text-[10px] font-extrabold uppercase tracking-wider mb-1.5 ${
          dark ? "text-amber-300" : "text-slate-500"
        }`}
      >
        Variantes disponibles en Amazon.es:
      </p>
      <div className="flex flex-wrap gap-1.5">
        {variations.slice(0, 6).map((v) => {
          const isSelected = selectedAsin === v.asin;
          return (
            <button
              key={v.asin}
              type="button"
              onClick={() => onSelect(v.asin)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition cursor-pointer ${
                isSelected
                  ? "bg-amber-400 text-slate-950 border-amber-400 shadow-2xs"
                  : dark
                  ? "bg-white/10 text-slate-200 border-white/15 hover:bg-white/20"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400"
              }`}
              title={v.title || v.label}
            >
              <span>{v.label}</span>
              {v.price_display ? (
                <span className="ml-1 opacity-80">· {v.price_display}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle = "Equipamiento Profesional Recomendado en Amazon",
  sectionSubtitle = "Herramientas verificadas por barberos con envío internacional y garantía oficial.",
  products,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonCreatorsBundleResponse | null>(null);
  const [variations, setVariations] = useState<AmazonCreatorsVariation[]>([]);
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(
    null
  );
  const [extraSearches, setExtraSearches] = useState<
    Record<string, AmazonCreatorsItem[]>
  >({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const primaryProduct = products[0];
  const secondaryProduct = products[1];
  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;

  const productSignature = useMemo(
    () =>
      products
        .map((p) => `${p.id}|${p.asinES || ""}|${p.queryES}`)
        .join(";;"),
    [products]
  );

  // Fetch Amazon Creators API ES bundle when region === "ES"
  useEffect(() => {
    if (region !== "ES") {
      return;
    }

    let cancelled = false;
    const asins = products
      .map((p) => p.asinES)
      .filter((a): a is string => Boolean(a));
    const searchQueries = products
      .filter((p) => !p.asinES && Boolean(p.queryES))
      .map((p) => p.queryES);

    fetchAmazonCreatorsBundle({
      country: "ES",
      partnerTag: AMAZON_TAG_ES,
      asins,
      searchQueries,
      variationAsin: primaryProduct.asinES || undefined,
    }).then((res) => {
      if (cancelled) return;
      setBundle(res);

      if (res.variations.length > 1) {
        setVariations(res.variations);
        setSelectedVariationAsin(res.variations[0].asin);
      } else {
        const primaryLive = resolveLiveItemForProduct(primaryProduct, res);
        if (primaryLive?.asin && variant !== "sidebar") {
          fetchAmazonCreatorsVariations(primaryLive.asin, AMAZON_TAG_ES).then(
            (vRes) => {
              if (cancelled) return;
              if (vRes.variations.length > 1) {
                setVariations(vRes.variations);
                setSelectedVariationAsin(vRes.variations[0].asin);
              }
            }
          );
        }
      }

      // If any resolved item is out of stock and has no search alternatives yet, fetch them via SearchItems
      for (const p of products) {
        const live = resolveLiveItemForProduct(p, res);
        if (live?.is_out_of_stock && p.queryES) {
          const existingAlts = getInStockAlternativesForProduct(
            p,
            res,
            {},
            live.asin
          );
          if (existingAlts.length === 0) {
            fetchAmazonCreatorsSearch(p.queryES, 4, AMAZON_TAG_ES).then(
              (sRes) => {
                if (cancelled || !sRes.results.length) return;
                setExtraSearches((prev) => ({
                  ...prev,
                  [p.queryES]: sRes.results,
                }));
              }
            );
          }
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, productSignature, primaryProduct, products, variant]);

  const getEffectiveOffer = (
    product: AmazonProductRecommendation,
    applySelectedVariation = false
  ): EffectiveOffer => {
    const fallbackUrl = buildAmazonUrl(product, region);
    if (region !== "ES") {
      return {
        imageUrl: null,
        priceDisplay: null,
        listPriceDisplay: null,
        savingsPercentage: null,
        inStock: false,
        isOutOfStock: false,
        url: fallbackUrl,
        fetchedAt: null,
        live: false,
        asin: null,
      };
    }

    const liveItem = resolveLiveItemForProduct(product, bundle);
    const chosenVar =
      applySelectedVariation && selectedVariationAsin
        ? variations.find((v) => v.asin === selectedVariationAsin) || null
        : null;

    if (chosenVar) {
      return {
        imageUrl:
          chosenVar.image_url ||
          liveItem?.image_large_url ||
          liveItem?.image_medium_url ||
          null,
        priceDisplay: chosenVar.price_display || null,
        listPriceDisplay: chosenVar.list_price_display || null,
        savingsPercentage: chosenVar.savings_percentage ?? null,
        inStock: chosenVar.in_stock,
        isOutOfStock: chosenVar.is_out_of_stock,
        url: chosenVar.detail_page_url || fallbackUrl,
        fetchedAt: liveItem?.fetched_at || null,
        live: true,
        asin: chosenVar.asin,
      };
    }

    if (!liveItem) {
      return {
        imageUrl: null,
        priceDisplay: null,
        listPriceDisplay: null,
        savingsPercentage: null,
        inStock: false,
        isOutOfStock: false,
        url: fallbackUrl,
        fetchedAt: null,
        live: false,
        asin: null,
      };
    }

    return {
      imageUrl: liveItem.image_large_url || liveItem.image_medium_url || null,
      priceDisplay: liveItem.price_display || null,
      listPriceDisplay: liveItem.list_price_display || null,
      savingsPercentage: liveItem.savings_percentage ?? null,
      inStock: liveItem.in_stock,
      isOutOfStock: liveItem.is_out_of_stock,
      url: liveItem.detail_page_url || fallbackUrl,
      fetchedAt: liveItem.fetched_at || null,
      live: true,
      asin: liveItem.asin,
    };
  };

  const latestUpdatedAt = useMemo(() => {
    if (region !== "ES" || !bundle?.live) return null;
    for (const p of products) {
      const live = resolveLiveItemForProduct(p, bundle);
      if (live?.fetched_at && (live.price_display || live.is_out_of_stock)) {
        return formatCreatorsUpdatedAt(live.fetched_at);
      }
    }
    return null;
  }, [region, bundle, products]);

  const renderComparisonTable = (
    list: AmazonProductRecommendation[],
    darkFooter = true
  ) => (
    <div className="mt-5">
      <div className="overflow-x-auto rounded-2xl border border-white/15 bg-white text-slate-900 shadow-md">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-slate-900 text-white text-[11px] uppercase tracking-wider">
              <th className="py-3 px-4 font-extrabold">Herramienta</th>
              <th className="py-3 px-4 font-extrabold">Ventajas clave</th>
              <th className="py-3 px-4 font-extrabold whitespace-nowrap">
                Precio / Oferta
              </th>
              <th className="py-3 px-4 font-extrabold whitespace-nowrap">
                Disponibilidad
              </th>
              <th className="py-3 px-4 font-extrabold text-right whitespace-nowrap">
                Enlace oficial
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-xs">
            {list.map((prod, idx) => {
              const offer = getEffectiveOffer(prod, idx === 0);
              const alts =
                region === "ES" && offer.isOutOfStock
                  ? getInStockAlternativesForProduct(
                      prod,
                      bundle,
                      extraSearches,
                      offer.asin
                    )
                  : [];
              return (
                <tr
                  key={prod.id}
                  className={idx === 0 ? "bg-amber-50/40" : "bg-white"}
                >
                  <td className="py-3.5 px-4 align-top">
                    <div className="flex items-start gap-3">
                      <ProductImage
                        src={offer.imageUrl}
                        alt={prod.title}
                        categoryType={prod.categoryType}
                        size="sm"
                      />
                      <div className="min-w-0 max-w-[220px]">
                        <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900 mb-1">
                          {prod.badge}
                        </span>
                        <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                          {prod.brand}
                        </span>
                        <p className="font-extrabold text-slate-900 leading-snug">
                          {prod.title}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 align-top max-w-[260px]">
                    {prod.specHighlight && (
                      <p className="text-[11px] font-bold text-emerald-800 mb-1">
                        ⚙️ {prod.specHighlight}
                      </p>
                    )}
                    <ul className="space-y-1 text-[11px] text-slate-600">
                      {prod.features.slice(0, 2).map((f) => (
                        <li key={f} className="flex items-start gap-1">
                          <span className="text-amber-600 font-black">✓</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    {region === "ES" && offer.live && offer.priceDisplay && !offer.isOutOfStock ? (
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-black text-slate-950">
                            {offer.priceDisplay}
                          </span>
                          {offer.savingsPercentage !== null &&
                            offer.savingsPercentage > 0 && (
                              <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                -{offer.savingsPercentage}%
                              </span>
                            )}
                        </div>
                        {offer.listPriceDisplay &&
                          offer.listPriceDisplay !== offer.priceDisplay && (
                            <span className="block text-[11px] text-slate-400 line-through">
                              {offer.listPriceDisplay}
                            </span>
                          )}
                      </div>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-500">
                        Consultar en {storeName}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    {region === "ES" && offer.live ? (
                      offer.isOutOfStock ? (
                        <div>
                          <span className="inline-block rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                            Temporalmente sin stock
                          </span>
                          {alts[0] && (
                            <a
                              href={
                                alts[0].detail_page_url ||
                                `https://www.amazon.es/dp/${alts[0].asin}?tag=${AMAZON_TAG_ES}`
                              }
                              target="_blank"
                              rel="nofollow sponsored noopener noreferrer"
                              className="mt-1 block text-[10px] font-bold text-emerald-700 underline"
                            >
                              Ver alternativa en stock ↗
                            </a>
                          )}
                        </div>
                      ) : offer.inStock ? (
                        <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                          ✓ En stock
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500">
                          Ver en {storeName}
                        </span>
                      )
                    ) : (
                      <span className="text-[11px] font-semibold text-emerald-700">
                        Disponible en {storeName}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                    <a
                      href={offer.url}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className={`inline-flex items-center justify-center gap-1 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                        idx === 0
                          ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400"
                          : "bg-slate-900 text-white hover:bg-slate-800"
                      }`}
                    >
                      <span>Ver en {storeName}</span>
                      <span>↗</span>
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {latestUpdatedAt && (
        <p
          className={`mt-3 text-center text-[10px] ${
            darkFooter ? "text-slate-400" : "text-slate-500"
          }`}
        >
          * Precio y disponibilidad en Amazon.es actualizados el {latestUpdatedAt}{" "}
          (hora de España). Pueden variar en el momento de la compra.
        </p>
      )}
    </div>
  );

  // 1. VERDICT VARIANT (Top product review card)
  if (variant === "verdict") {
    const primaryOffer = getEffectiveOffer(primaryProduct, true);
    const primaryAlts =
      region === "ES" && primaryOffer.isOutOfStock
        ? getInStockAlternativesForProduct(
            primaryProduct,
            bundle,
            extraSearches,
            primaryOffer.asin
          )
        : [];

    return (
      <section
        aria-label="Veredicto rápido de la herramienta en Amazon"
        className="my-8 rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 text-white shadow-lg"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950">
              {primaryProduct.badge}
            </span>
            {primaryProduct.specHighlight && (
              <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-bold text-emerald-300">
                ⚙️ {primaryProduct.specHighlight}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />
            <StoreToggle region={region} setRegion={setRegion} dark />
          </div>
        </div>

        {viewMode === "table" ? (
          renderComparisonTable(products, true)
        ) : (
          <>
            <div className="mt-5 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 flex-1 min-w-0">
                <div className="flex items-start gap-4">
                  <ProductImage
                    src={primaryOffer.imageUrl}
                    alt={primaryProduct.title}
                    categoryType={primaryProduct.categoryType}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                      {primaryProduct.brand} · Veredicto Oficial GuíaDeBarberías.com
                    </span>
                    <h2 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                      {primaryProduct.title}
                    </h2>
                    <LivePriceAndStockBlock
                      offer={primaryOffer}
                      alternatives={primaryAlts}
                      dark
                    />
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {primaryProduct.subtitle}
                </p>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200">
                  {primaryProduct.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <span className="text-amber-400 font-black">✓</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                {region === "ES" && variations.length > 1 && (
                  <VariationSelector
                    variations={variations}
                    selectedAsin={selectedVariationAsin}
                    onSelect={setSelectedVariationAsin}
                    dark
                  />
                )}
              </div>

              <div className="md:w-64 shrink-0 space-y-2.5 text-center">
                <a
                  href={primaryOffer.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-3.5 text-sm font-extrabold text-slate-950 shadow-md transition hover:from-amber-300 hover:to-amber-400"
                >
                  <span>{primaryProduct.ctaLabel}</span>
                  <span>↗</span>
                </a>
                <p className="text-[10px] text-emerald-300 font-semibold">
                  {region === "ES" && primaryOffer.live && primaryOffer.isOutOfStock
                    ? "⚠️ Temporalmente sin stock en Amazon.es"
                    : `✓ Disponible en ${storeName}`}
                </p>
              </div>
            </div>

            {latestUpdatedAt && (
              <p className="mt-4 pt-3 border-t border-white/10 text-[10px] text-slate-400 text-center">
                * Precio y disponibilidad actualizados el {latestUpdatedAt} (hora
                de España) en Amazon.es ({activeTag}). Pueden variar en el momento
                de la compra.
              </p>
            )}
          </>
        )}
      </section>
    );
  }

  // 2. VS VARIANT (Head-to-Head Product A vs Product B comparison box)
  if (variant === "vs") {
    const contenders: AmazonProductRecommendation[] = [
      primaryProduct,
      secondaryProduct,
    ];

    return (
      <section
        aria-label="Comparativa rápida Producto vs Producto en Amazon"
        className="my-8 rounded-2xl border-2 border-amber-400/90 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 text-white shadow-lg"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-400/40 px-3 py-1 text-xs font-extrabold text-amber-300">
            ⚔️ Comparativa Directa de Barbería · Precios y Stock en {storeName}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />
            <StoreToggle region={region} setRegion={setRegion} dark />
          </div>
        </div>

        {viewMode === "table" ? (
          renderComparisonTable(contenders, true)
        ) : (
          <>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {contenders.map((prod, idx) => {
                const offer = getEffectiveOffer(prod, idx === 0);
                const alts =
                  region === "ES" && offer.isOutOfStock
                    ? getInStockAlternativesForProduct(
                        prod,
                        bundle,
                        extraSearches,
                        offer.asin
                      )
                    : [];
                return (
                  <div
                    key={prod.id}
                    className={`rounded-2xl p-5 flex flex-col justify-between ${
                      idx === 0
                        ? "bg-white text-slate-900 border-2 border-amber-400 shadow-md"
                        : "bg-slate-900/90 text-white border border-white/15"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                            idx === 0
                              ? "bg-amber-400 text-slate-950"
                              : "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                          }`}
                        >
                          {idx === 0
                            ? `🥇 Opción #1 · ${prod.badge}`
                            : `🥈 Contendiente #2 · ${prod.badge}`}
                        </span>
                      </div>
                      <div className="mt-3 flex items-start gap-3">
                        <ProductImage
                          src={offer.imageUrl}
                          alt={prod.title}
                          categoryType={prod.categoryType}
                          size="md"
                        />
                        <div className="min-w-0">
                          <span
                            className={`text-[10px] font-extrabold uppercase tracking-wider ${
                              idx === 0 ? "text-emerald-700" : "text-amber-300"
                            }`}
                          >
                            {prod.brand}
                          </span>
                          <h3 className="text-base font-extrabold leading-snug">
                            {prod.title}
                          </h3>
                        </div>
                      </div>

                      <LivePriceAndStockBlock
                        offer={offer}
                        alternatives={alts}
                        dark={idx !== 0}
                        compact
                      />

                      <p
                        className={`mt-2 text-xs leading-relaxed ${
                          idx === 0 ? "text-slate-600" : "text-slate-300"
                        }`}
                      >
                        {prod.subtitle}
                      </p>
                      <ul
                        className={`mt-3 space-y-1.5 border-t pt-3 text-xs ${
                          idx === 0
                            ? "border-slate-200 text-slate-700"
                            : "border-white/10 text-slate-200"
                        }`}
                      >
                        {prod.features.map((f) => (
                          <li key={f} className="flex items-start gap-1.5">
                            <span className="text-amber-500 font-black">✓</span>
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                      {idx === 0 && region === "ES" && variations.length > 1 && (
                        <VariationSelector
                          variations={variations}
                          selectedAsin={selectedVariationAsin}
                          onSelect={setSelectedVariationAsin}
                          dark={false}
                        />
                      )}
                    </div>

                    <div className="mt-4 pt-3">
                      <a
                        href={offer.url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-extrabold transition ${
                          idx === 0
                            ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400"
                            : "bg-amber-400 text-slate-950 hover:bg-amber-300"
                        }`}
                      >
                        <span>
                          Ver {prod.brand} en {storeName}
                        </span>
                        <span>→</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
            {latestUpdatedAt && (
              <p className="mt-4 text-center text-[10px] text-slate-400">
                * Precios y stock en Amazon.es actualizados el {latestUpdatedAt}{" "}
                (hora de España). Pueden variar en el momento de la compra.
              </p>
            )}
          </>
        )}
      </section>
    );
  }

  // 3. INLINE VARIANT (Appears mid-article for high mobile CTR)
  if (variant === "inline") {
    const primaryOffer = getEffectiveOffer(primaryProduct, true);
    const primaryAlts =
      region === "ES" && primaryOffer.isOutOfStock
        ? getInStockAlternativesForProduct(
            primaryProduct,
            bundle,
            extraSearches,
            primaryOffer.asin
          )
        : [];

    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-9 rounded-2xl border-2 border-amber-400/80 bg-gradient-to-br from-[#fffdf9] via-[#fdf8ee] to-[#f8efe0] p-5 sm:p-6 shadow-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-950 border border-amber-400/50">
            {primaryProduct.badge}
          </span>
          <StoreToggle region={region} setRegion={setRegion} />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 flex-1 min-w-0">
            <ProductImage
              src={primaryOffer.imageUrl}
              alt={primaryProduct.title}
              categoryType={primaryProduct.categoryType}
              size="md"
            />
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                {primaryProduct.brand}
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                {primaryProduct.title}
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {primaryProduct.subtitle}
              </p>
              <LivePriceAndStockBlock
                offer={primaryOffer}
                alternatives={primaryAlts}
                compact
              />
              {region === "ES" && variations.length > 1 && (
                <VariationSelector
                  variations={variations}
                  selectedAsin={selectedVariationAsin}
                  onSelect={setSelectedVariationAsin}
                />
              )}
            </div>
          </div>

          <div className="sm:shrink-0">
            <a
              href={primaryOffer.url}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-sm transition hover:from-amber-400 hover:to-amber-500 hover:shadow-md"
            >
              <span>{primaryProduct.ctaLabel}</span>
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                />
              </svg>
            </a>
          </div>
        </div>
        {latestUpdatedAt && (
          <p className="mt-3 text-[10px] text-slate-500">
            * Precio y stock en Amazon.es actualizados el {latestUpdatedAt} (hora
            de España).
          </p>
        )}
      </aside>
    );
  }

  // 4. SIDEBAR VARIANT (Sticky right column on desktop)
  if (variant === "sidebar") {
    return (
      <div className="rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-[#fffdf8] to-[#f9f1e2] p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
            🛒 Top Barbería · {storeName}
          </span>
          <div className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-white/80 px-2 py-0.5 rounded-full border border-slate-200">
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer ${
                region === "US" ? "text-amber-700 font-extrabold underline" : ""
              }`}
            >
              🇺🇸 US
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`cursor-pointer ${
                region === "ES" ? "text-amber-700 font-extrabold underline" : ""
              }`}
            >
              🇪🇸 ES
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {products.map((prod) => {
            const offer = getEffectiveOffer(prod, false);
            return (
              <div
                key={prod.id}
                className="rounded-xl bg-white p-3.5 border border-slate-200 shadow-2xs"
              >
                <div className="flex items-start gap-2.5">
                  <ProductImage
                    src={offer.imageUrl}
                    alt={prod.title}
                    categoryType={prod.categoryType}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                      {prod.brand}
                    </span>
                    <h3 className="text-xs font-extrabold text-slate-900 leading-snug">
                      {prod.title}
                    </h3>
                  </div>
                </div>
                {region === "ES" && offer.live && (
                  <LivePriceAndStockBlock
                    offer={offer}
                    alternatives={[]}
                    compact
                  />
                )}
                <a
                  href={offer.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-400"
                >
                  <span>Ver en {storeName}</span>
                  <span>→</span>
                </a>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[10px] text-slate-500 leading-tight text-center">
          Enlaces de afiliado oficial de Amazon ({activeTag}).
          {latestUpdatedAt ? ` Actualizado ${latestUpdatedAt} (ES).` : ""}
        </p>
      </div>
    );
  }

  // 5. SHOWCASE VARIANT (Full 3-product comparison grid at bottom of article or hub)
  return (
    <section
      aria-label="Selección de herramientas de barbería recomendadas en Amazon"
      className="my-12 rounded-3xl border-2 border-amber-400/80 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 sm:p-8 text-white shadow-xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300">
            🛒 Selección Oficial GuíaDeBarberías.com · Disponible en {storeName}
          </span>
          <h2 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-white">
            {sectionTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            {sectionSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />
          <StoreToggle region={region} setRegion={setRegion} dark />
        </div>
      </div>

      {viewMode === "table" ? (
        renderComparisonTable(products, true)
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {products.map((product, index) => {
            const isFeatured = index === 0;
            const offer = getEffectiveOffer(product, isFeatured);
            const alts =
              region === "ES" && offer.isOutOfStock
                ? getInStockAlternativesForProduct(
                    product,
                    bundle,
                    extraSearches,
                    offer.asin
                  )
                : [];

            return (
              <div
                key={product.id}
                className={`flex flex-col justify-between rounded-2xl p-5 transition ${
                  isFeatured
                    ? "bg-gradient-to-b from-amber-50 to-white text-slate-900 border-2 border-amber-400 shadow-lg"
                    : "bg-white/95 text-slate-900 border border-slate-200"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        isFeatured
                          ? "bg-amber-500 text-slate-950"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {product.badge}
                    </span>
                  </div>

                  <div className="mt-3 flex items-start gap-3">
                    <ProductImage
                      src={offer.imageUrl}
                      alt={product.title}
                      categoryType={product.categoryType}
                      size="md"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                        {product.brand}
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                        {product.title}
                      </h3>
                    </div>
                  </div>

                  <LivePriceAndStockBlock
                    offer={offer}
                    alternatives={alts}
                    compact
                  />

                  <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                    {product.subtitle}
                  </p>

                  <ul className="mt-3.5 space-y-1.5 border-t border-slate-200/80 pt-3 text-xs text-slate-700">
                    {product.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-1.5">
                        <span className="text-amber-600 font-extrabold">✓</span>
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {isFeatured && region === "ES" && variations.length > 1 && (
                    <VariationSelector
                      variations={variations}
                      selectedAsin={selectedVariationAsin}
                      onSelect={setSelectedVariationAsin}
                    />
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80">
                  <a
                    href={offer.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-extrabold transition shadow-xs ${
                      isFeatured
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 hover:from-amber-400 hover:to-amber-500"
                        : "bg-slate-900 text-white hover:bg-slate-800"
                    }`}
                  >
                    <span>{product.ctaLabel}</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-5 text-center text-[11px] text-slate-400">
        * En calidad de Afiliado de Amazon, GuíaDeBarberías.com obtiene ingresos
        por las compras adscritas que cumplen los requisitos aplicables sin costo
        adicional para ti. Tienda activa: {storeName} ({activeTag}).
        {latestUpdatedAt
          ? ` Precios y stock en Amazon.es actualizados el ${latestUpdatedAt} (hora de España).`
          : ""}
      </p>
    </section>
  );
}
