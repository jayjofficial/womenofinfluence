"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";

export interface CurrencyConfig {
  code: string;
  symbol: string;
  label: string;
  flag: string;
}

export const SUPPORTED_CURRENCIES: Record<string, CurrencyConfig> = {
  GHS: { code: "GHS", symbol: "GH₵", label: "GHS (GH₵)", flag: "🇬🇭" },
  USD: { code: "USD", symbol: "$", label: "USD ($)", flag: "🇺🇸" },
  GBP: { code: "GBP", symbol: "£", label: "GBP (£)", flag: "🇬🇧" },
  EUR: { code: "EUR", symbol: "€", label: "EUR (€)", flag: "🇪🇺" },
  CAD: { code: "CAD", symbol: "CA$", label: "CAD (CA$)", flag: "🇨🇦" },
  AUD: { code: "AUD", symbol: "A$", label: "AUD (A$)", flag: "🇦🇺" },

  // African Currencies
  NGN: { code: "NGN", symbol: "₦", label: "NGN (₦)", flag: "🇳🇬" },
  KES: { code: "KES", symbol: "KSh", label: "KES (KSh)", flag: "🇰🇪" },
  ZAR: { code: "ZAR", symbol: "R", label: "ZAR (R)", flag: "🇿🇦" },
  EGP: { code: "EGP", symbol: "E£", label: "EGP (E£)", flag: "🇪🇬" },
  MAD: { code: "MAD", symbol: "DH", label: "MAD (DH)", flag: "🇲🇦" },
  DZD: { code: "DZD", symbol: "DA", label: "DZD (DA)", flag: "🇩🇿" },
  TND: { code: "TND", symbol: "DT", label: "TND (DT)", flag: "🇹🇳" },
  BWP: { code: "BWP", symbol: "P", label: "BWP (P)", flag: "🇧🇼" },
  RWF: { code: "RWF", symbol: "FRw", label: "RWF (FRw)", flag: "🇷🇼" },
  UGX: { code: "UGX", symbol: "USh", label: "UGX (USh)", flag: "🇺🇬" },
  ZMW: { code: "ZMW", symbol: "ZK", label: "ZMW (ZK)", flag: "🇿🇲" },
  MZN: { code: "MZN", symbol: "MT", label: "MZN (MT)", flag: "🇲🇿" },
  ETB: { code: "ETB", symbol: "Br", label: "ETB (Br)", flag: "🇪🇹" },
  MUR: { code: "MUR", symbol: "₨", label: "MUR (₨)", flag: "🇲🇺" },
  TZS: { code: "TZS", symbol: "TSh", label: "TZS (TSh)", flag: "🇹🇿" },
  XOF: { code: "XOF", symbol: "CFA", label: "XOF (CFA)", flag: "🇨🇮" },
  XAF: { code: "XAF", symbol: "FCFA", label: "XAF (FCFA)", flag: "🇨🇲" },
  ZWG: { code: "ZWG", symbol: "ZiG", label: "ZWG (ZiG)", flag: "🇿🇼" },
};

const AFRICAN_CURRENCIES = new Set([
  "GHS", "NGN", "KES", "ZAR", "EGP", "MAD", "DZD", "TND", "BWP", "RWF",
  "UGX", "ZMW", "MZN", "ETB", "MUR", "TZS", "XOF", "XAF", "ZWG", "SLE",
  "LRD", "GMD", "MWK", "NAD", "AOA", "CDF", "SDG", "SSP", "SOS", "LYD",
  "MRU", "CVE", "SCR", "BIF", "DJF", "ERN", "GNF", "KMF", "LSL", "MGA",
  "STN", "SZL",
]);

const ZERO_DECIMAL_CURRENCIES = new Set([
  "GHS", "NGN", "KES", "UGX", "RWF", "TZS", "XOF", "XAF", "BIF", "CLP",
  "DJF", "GNF", "IDR", "JPY", "KMF", "KRW", "MGA", "PYG", "VND", "VUV",
  "XPF", "SLE", "LRD", "MWK", "CDF", "SOS",
]);

export const isAfricanCurrency = (currencyCode: string): boolean => {
  return AFRICAN_CURRENCIES.has(currencyCode.toUpperCase());
};

export const hasCurrencyDecimals = (currencyCode: string): boolean => {
  return !ZERO_DECIMAL_CURRENCIES.has(currencyCode.toUpperCase());
};

// Complete ISO 3166-1 alpha-2 country code -> ISO 4217 currency code mapping
const COUNTRY_TO_CURRENCY: Record<string, string> = {
  // Africa
  GH: "GHS", NG: "NGN", KE: "KES", ZA: "ZAR", EG: "EGP", MA: "MAD", DZ: "DZD",
  TN: "TND", BW: "BWP", RW: "RWF", UG: "UGX", ZM: "ZMW", MZ: "MZN", ET: "ETB",
  MU: "MUR", TZ: "TZS", ZW: "ZWG", SL: "SLE", LR: "LRD", GM: "GMD", MW: "MWK",
  NA: "NAD", AO: "AOA", CD: "CDF", SD: "SDG", SS: "SSP", SO: "SOS", LY: "LYD",
  MR: "MRU", CV: "CVE", SC: "SCR", BI: "BIF", DJ: "DJF", ER: "ERN", GN: "GNF",
  KM: "KMF", LS: "LSL", MG: "MGA", ST: "STN", SZ: "SZL",
  // West African CFA (XOF)
  BJ: "XOF", BF: "XOF", CI: "XOF", GW: "XOF", ML: "XOF", NE: "XOF", SN: "XOF", TG: "XOF",
  // Central African CFA (XAF)
  CM: "XAF", CF: "XAF", TD: "XAF", CG: "XAF", GQ: "XAF", GA: "XAF",
  // Americas
  US: "USD", CA: "CAD", MX: "MXN", BR: "BRL", AR: "ARS", CL: "CLP", CO: "COP",
  PE: "PEN", JM: "JMD", TT: "TTD", BB: "BBD", BS: "BSD", GY: "GYD", DO: "DOP",
  CR: "CRC", PA: "USD", EC: "USD", SV: "USD", PR: "USD", UY: "UYU", PY: "PYG",
  BO: "BOB", GT: "GTQ", HN: "HNL", NI: "NIO", HT: "HTG", BZ: "BZD", SR: "SRD",
  // Europe (Eurozone + non-Euro)
  GB: "GBP", CH: "CHF", NO: "NOK", SE: "SEK", DK: "DKK", PL: "PLN", CZ: "CZK",
  HU: "HUF", RO: "RON", BG: "BGN", IS: "ISK", UA: "UAH", TR: "TRY", RS: "RSD",
  AL: "ALL", BA: "BAM", MK: "MKD", MD: "MDL", GE: "GEL", AM: "AMD", AZ: "AZN",
  AT: "EUR", BE: "EUR", CY: "EUR", EE: "EUR", FI: "EUR", FR: "EUR", DE: "EUR",
  GR: "EUR", HR: "EUR", IE: "EUR", IT: "EUR", LT: "EUR", LU: "EUR", LV: "EUR",
  MT: "EUR", NL: "EUR", PT: "EUR", SI: "EUR", SK: "EUR", ES: "EUR", AD: "EUR",
  MC: "EUR", SM: "EUR", VA: "EUR", ME: "EUR", XK: "EUR",
  // Middle East & Asia
  AE: "AED", SA: "SAR", QA: "QAR", KW: "KWD", BH: "BHD", OM: "OMR", JO: "JOD",
  IL: "ILS", LB: "LBP", IQ: "IQD", IN: "INR", PK: "PKR", BD: "BDT", LK: "LKR",
  NP: "NPR", CN: "CNY", JP: "JPY", KR: "KRW", HK: "HKD", TW: "TWD", SG: "SGD",
  MY: "MYR", TH: "THB", ID: "IDR", PH: "PHP", VN: "VND", KH: "KHR", MM: "MMK",
  KZ: "KZT", UZ: "UZS",
  // Oceania
  AU: "AUD", NZ: "NZD", FJ: "FJD", PG: "PGK",
};

// Fallback rates if exchange-rate API fails (1 GHS to X)
const FALLBACK_RATES: Record<string, number> = {
  GHS: 1.0,
  USD: 0.085,
  GBP: 0.063,
  EUR: 0.073,
  CAD: 0.118,
  AUD: 0.13,
  NZD: 0.142,
  CHF: 0.074,
  JPY: 13.0,
  CNY: 0.61,
  INR: 7.2,
  AED: 0.312,
  SAR: 0.319,
  SGD: 0.114,
  BRL: 0.49,
  MXN: 1.72,
  SEK: 0.9,
  NOK: 0.93,
  DKK: 0.59,
  PLN: 0.34,
  PHP: 4.9,
  KRW: 118.0,
  JMD: 13.3,
  TTD: 0.58,

  // African Currencies
  NGN: 116.0,
  KES: 11.0,
  ZAR: 1.37,
  EGP: 4.23,
  MAD: 0.79,
  DZD: 11.3,
  TND: 0.25,
  BWP: 1.15,
  RWF: 125.0,
  UGX: 318.0,
  ZMW: 1.6,
  MZN: 5.41,
  ETB: 13.6,
  MUR: 4.0,
  TZS: 225.0,
  XOF: 48.2,
  XAF: 48.2,
  ZWG: 2.26,
  SLE: 1.9,
  LRD: 16.5,
  GMD: 6.0,
  MWK: 147.0,
  NAD: 1.37,
};

function countryCodeToFlag(countryCode?: string): string {
  if (!countryCode || countryCode.length !== 2) return "🌍";
  try {
    const codePoints = countryCode
      .toUpperCase()
      .split("")
      .map((char) => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  } catch {
    return "🌍";
  }
}

function resolveCurrencySymbol(code: string, providedSymbol?: string): string {
  if (SUPPORTED_CURRENCIES[code]) {
    return SUPPORTED_CURRENCIES[code].symbol;
  }
  if (providedSymbol && providedSymbol.trim().length > 0) {
    return providedSymbol.trim();
  }
  try {
    const parts = new Intl.NumberFormat("en", {
      style: "currency",
      currency: code,
      currencyDisplay: "narrowSymbol",
    }).formatToParts(0);
    const sym = parts.find((p) => p.type === "currency")?.value;
    if (sym) return sym;
  } catch {
    // Fallback to currency code
  }
  return code;
}

function buildCurrencyConfig(
  code: string,
  countryCode?: string,
  providedSymbol?: string
): CurrencyConfig {
  const upper = code.toUpperCase();
  if (SUPPORTED_CURRENCIES[upper]) {
    return SUPPORTED_CURRENCIES[upper];
  }
  const symbol = resolveCurrencySymbol(upper, providedSymbol);
  return {
    code: upper,
    symbol,
    label: `${upper} (${symbol})`,
    flag: countryCodeToFlag(countryCode),
  };
}

interface GeoResult {
  countryCode?: string;
  currencyCode?: string;
  currencySymbol?: string;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 3500): Promise<unknown> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function detectGeoFromIP(): Promise<GeoResult | null> {
  // 1. ipwho.is (returns country_code + currency.code + currency.symbol, CORS enabled)
  const ipwho = (await fetchJsonWithTimeout("https://ipwho.is/", 3500)) as
    | {
        success?: boolean;
        country_code?: string;
        currency?: { code?: string; symbol?: string };
      }
    | null;
  if (ipwho?.success && (ipwho.currency?.code || ipwho.country_code)) {
    const cc = ipwho.country_code?.toUpperCase();
    const cur = ipwho.currency?.code?.toUpperCase() || (cc ? COUNTRY_TO_CURRENCY[cc] : undefined);
    if (cur) {
      return {
        countryCode: cc,
        currencyCode: cur,
        currencySymbol: ipwho.currency?.symbol,
      };
    }
  }

  // 2. ipapi.co (returns country_code + currency, CORS enabled)
  const ipapi = (await fetchJsonWithTimeout("https://ipapi.co/json/", 3500)) as
    | { country_code?: string; currency?: string; error?: boolean }
    | null;
  if (ipapi && !ipapi.error && (ipapi.currency || ipapi.country_code)) {
    const cc = ipapi.country_code?.toUpperCase();
    const cur = ipapi.currency?.toUpperCase() || (cc ? COUNTRY_TO_CURRENCY[cc] : undefined);
    if (cur) {
      return { countryCode: cc, currencyCode: cur };
    }
  }

  // 3. api.country.is (Cloudflare-backed country lookup, very fast & reliable)
  const countryIs = (await fetchJsonWithTimeout("https://api.country.is/", 3500)) as
    | { country?: string }
    | null;
  if (countryIs?.country) {
    const cc = countryIs.country.toUpperCase();
    const cur = COUNTRY_TO_CURRENCY[cc];
    if (cur) {
      return { countryCode: cc, currencyCode: cur };
    }
  }

  // 4. GeoJS fallback
  const geojs = (await fetchJsonWithTimeout("https://get.geojs.io/v1/ip/country.json", 3500)) as
    | { country?: string }
    | null;
  if (geojs?.country) {
    const cc = geojs.country.toUpperCase();
    const cur = COUNTRY_TO_CURRENCY[cc];
    if (cur) {
      return { countryCode: cc, currencyCode: cur };
    }
  }

  return null;
}

function detectCurrencyFromTimezone(): GeoResult {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz.includes("Accra")) return { countryCode: "GH", currencyCode: "GHS" };
    if (tz.includes("Lagos")) return { countryCode: "NG", currencyCode: "NGN" };
    if (tz.includes("Nairobi")) return { countryCode: "KE", currencyCode: "KES" };
    if (tz.includes("Johannesburg")) return { countryCode: "ZA", currencyCode: "ZAR" };
    if (tz.includes("Cairo")) return { countryCode: "EG", currencyCode: "EGP" };
    if (tz.includes("Kigali")) return { countryCode: "RW", currencyCode: "RWF" };
    if (tz.includes("Kampala")) return { countryCode: "UG", currencyCode: "UGX" };
    if (tz.includes("Dar_es_Salaam")) return { countryCode: "TZ", currencyCode: "TZS" };
    if (tz.includes("Lusaka")) return { countryCode: "ZM", currencyCode: "ZMW" };
    if (tz.includes("Abidjan") || tz.includes("Dakar")) return { countryCode: "CI", currencyCode: "XOF" };
    if (tz.includes("Douala")) return { countryCode: "CM", currencyCode: "XAF" };
    if (tz.includes("London")) return { countryCode: "GB", currencyCode: "GBP" };
    if (tz.includes("Zurich")) return { countryCode: "CH", currencyCode: "CHF" };
    if (tz.startsWith("Europe/")) return { currencyCode: "EUR" };
    if (tz.includes("Toronto") || tz.includes("Vancouver") || tz.includes("Montreal")) {
      return { countryCode: "CA", currencyCode: "CAD" };
    }
    if (tz.startsWith("Australia/")) return { countryCode: "AU", currencyCode: "AUD" };
    if (tz.includes("Auckland")) return { countryCode: "NZ", currencyCode: "NZD" };
    if (tz.includes("Kolkata") || tz.includes("Calcutta")) return { countryCode: "IN", currencyCode: "INR" };
    if (tz.includes("Dubai")) return { countryCode: "AE", currencyCode: "AED" };
    if (tz.includes("Riyadh")) return { countryCode: "SA", currencyCode: "SAR" };
    if (tz.includes("Tokyo")) return { countryCode: "JP", currencyCode: "JPY" };
    if (tz.includes("Singapore")) return { countryCode: "SG", currencyCode: "SGD" };
    if (tz.includes("Sao_Paulo")) return { countryCode: "BR", currencyCode: "BRL" };
    if (tz.startsWith("America/")) return { countryCode: "US", currencyCode: "USD" };
  } catch {
    // Ignore Intl errors
  }
  return { countryCode: "US", currencyCode: "USD" };
}

interface CurrencyContextType {
  currency: CurrencyConfig;
  availableCurrencies: CurrencyConfig[];
  detectedCountryCode: string | null;
  setCurrency: (code: string) => void;
  rates: Record<string, number>;
  convertPrice: (amountInGhs: number) => number;
  formatPrice: (amountInGhs: number) => string;
  isLoading: boolean;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
};

const SESSION_GEO_KEY = "wia_detected_geo";
const SESSION_MANUAL_KEY = "wia_manual_currency";
const RATES_CACHE_KEY = "currency_rates_all";
const RATES_TIME_KEY = "currency_rates_all_timestamp";
const RATES_TTL_MS = 12 * 60 * 60 * 1000;

export const CurrencyProvider = ({ children }: { children: React.ReactNode }) => {
  const [mounted, setMounted] = useState(false);
  const [currencyCode, setCurrencyCode] = useState<string>("GHS");
  const [detectedCountryCode, setDetectedCountryCode] = useState<string | null>(null);
  const [dynamicCurrencies, setDynamicCurrencies] = useState<Record<string, CurrencyConfig>>({});
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES);
  const [isGeoLoading, setIsGeoLoading] = useState<boolean>(true);
  const [isRatesLoading, setIsRatesLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;

    // Fetch live exchange rates for all world currencies against GHS
    const fetchRates = async () => {
      try {
        const cachedRates = localStorage.getItem(RATES_CACHE_KEY);
        const cachedTime = localStorage.getItem(RATES_TIME_KEY);
        if (cachedRates && cachedTime && Date.now() - Number(cachedTime) < RATES_TTL_MS) {
          const parsed = JSON.parse(cachedRates) as Record<string, number>;
          if (parsed && typeof parsed === "object" && parsed.GHS) {
            await Promise.resolve();
            if (!cancelled) {
              setRates({ ...FALLBACK_RATES, ...parsed });
              setIsRatesLoading(false);
            }
            return;
          }
        }
      } catch {
        // Ignore storage errors
      }

      try {
        const res = await fetch("https://open.er-api.com/v6/latest/GHS");
        if (res.ok) {
          const data = (await res.json()) as { rates?: Record<string, number> };
          if (data?.rates && typeof data.rates === "object") {
            const merged = { ...FALLBACK_RATES, ...data.rates };
            if (!cancelled) {
              setRates(merged);
            }
            try {
              localStorage.setItem(RATES_CACHE_KEY, JSON.stringify(merged));
              localStorage.setItem(RATES_TIME_KEY, String(Date.now()));
            } catch {
              // Ignore storage errors
            }
          }
        }
      } catch (e) {
        console.error("Failed to fetch exchange rates, using fallbacks:", e);
      } finally {
        if (!cancelled) {
          setIsRatesLoading(false);
        }
      }
    };

    // Detect visitor's country & currency from IP address
    const initGeo = async () => {
      try {
        await Promise.resolve();
        if (!cancelled) {
          setMounted(true);
        }

        // Restore any manual currency pick made in this browser session
        let manualCode: string | null = null;
        let cachedGeoRaw: string | null = null;
        try {
          manualCode = sessionStorage.getItem(SESSION_MANUAL_KEY);
          cachedGeoRaw = sessionStorage.getItem(SESSION_GEO_KEY);
        } catch {
          // Ignore storage errors
        }

        let geo: GeoResult | null = null;

        if (cachedGeoRaw) {
          try {
            geo = JSON.parse(cachedGeoRaw) as GeoResult;
          } catch {
            geo = null;
          }
        }

        if (!geo) {
          geo = (await detectGeoFromIP()) || detectCurrencyFromTimezone();
          try {
            sessionStorage.setItem(SESSION_GEO_KEY, JSON.stringify(geo));
          } catch {
            // Ignore storage errors
          }
        }

        if (cancelled) return;

        if (geo?.countryCode) {
          setDetectedCountryCode(geo.countryCode);
        }

        const detectedCode = geo?.currencyCode?.toUpperCase();
        if (detectedCode && !SUPPORTED_CURRENCIES[detectedCode]) {
          const cfg = buildCurrencyConfig(
            detectedCode,
            geo?.countryCode,
            geo?.currencySymbol
          );
          setDynamicCurrencies((prev) => ({ ...prev, [detectedCode]: cfg }));
        }

        if (manualCode) {
          const upperManual = manualCode.toUpperCase();
          if (!SUPPORTED_CURRENCIES[upperManual]) {
            const cfg = buildCurrencyConfig(upperManual);
            setDynamicCurrencies((prev) => ({ ...prev, [upperManual]: cfg }));
          }
          setCurrencyCode(upperManual);
        } else if (detectedCode) {
          setCurrencyCode(detectedCode);
        }
      } finally {
        if (!cancelled) {
          setIsGeoLoading(false);
        }
      }
    };

    void fetchRates();
    void initGeo();

    return () => {
      cancelled = true;
    };
  }, []);

  const allCurrencies = useMemo<Record<string, CurrencyConfig>>(
    () => ({ ...dynamicCurrencies, ...SUPPORTED_CURRENCIES }),
    [dynamicCurrencies]
  );

  const availableCurrencies = useMemo<CurrencyConfig[]>(() => {
    const dynamicList = Object.values(dynamicCurrencies).filter(
      (c) => !SUPPORTED_CURRENCIES[c.code]
    );
    return [...dynamicList, ...Object.values(SUPPORTED_CURRENCIES)];
  }, [dynamicCurrencies]);

  const setCurrency = (code: string) => {
    const upper = code.toUpperCase();
    if (!allCurrencies[upper]) {
      const cfg = buildCurrencyConfig(upper);
      setDynamicCurrencies((prev) => ({ ...prev, [upper]: cfg }));
    }
    setCurrencyCode(upper);
    try {
      sessionStorage.setItem(SESSION_MANUAL_KEY, upper);
    } catch {
      // Ignore storage errors
    }
  };

  // If a dynamically detected currency has no rate even after rates load, safely fall back to USD
  const effectiveCode = useMemo(() => {
    if (!mounted) return "GHS";
    if (rates[currencyCode] !== undefined) return currencyCode;
    if (isRatesLoading) return currencyCode;
    return "USD";
  }, [mounted, currencyCode, rates, isRatesLoading]);

  const activeCurrency = useMemo<CurrencyConfig>(() => {
    return allCurrencies[effectiveCode] || buildCurrencyConfig(effectiveCode, detectedCountryCode || undefined);
  }, [allCurrencies, effectiveCode, detectedCountryCode]);

  const convertPrice = (amountInGhs: number): number => {
    const rate = rates[effectiveCode] ?? FALLBACK_RATES[effectiveCode] ?? 1;
    return amountInGhs * rate;
  };

  const formatPrice = (amountInGhs: number): string => {
    const converted = convertPrice(amountInGhs);
    const hasDecimals = hasCurrencyDecimals(effectiveCode);
    const formattedVal = converted.toLocaleString("en-US", {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: hasDecimals ? 2 : 0,
    });
    return `${activeCurrency.symbol} ${formattedVal}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency: activeCurrency,
        availableCurrencies,
        detectedCountryCode,
        setCurrency,
        rates,
        convertPrice,
        formatPrice,
        isLoading: !mounted || isGeoLoading || isRatesLoading,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};
