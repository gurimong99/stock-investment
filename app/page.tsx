"use client";

import { useEffect, useMemo, useState } from "react";

type MarketItem = {
  symbol: string;
  name: string;
  group: "exchange" | "us" | "kr" | "metal" | "energy";
  price: number;
  change: number;
  changePercent: number;
  currency?: string;
  marketState?: string;
  history?: number[];
};

type MarketResponse = {
  updatedAt: string;
  source: string;
  items: MarketItem[];
};

const fallbackData: MarketResponse = {
  updatedAt: "",
  source: "sample",
  items: [
    {
      symbol: "USDKRW=X",
      name: "달러/원",
      group: "exchange",
      price: 1368.42,
      change: 3.18,
      changePercent: 0.23,
      currency: "KRW",
      marketState: "실시간",
      history: [1363.4, 1364.1, 1364.8, 1365.2, 1366.1, 1367.8, 1368.42],
    },
    {
      symbol: "JPYKRW=X",
      name: "엔/원",
      group: "exchange",
      price: 9.21,
      change: -0.03,
      changePercent: -0.31,
      currency: "KRW",
      marketState: "실시간",
      history: [9.28, 9.26, 9.24, 9.25, 9.23, 9.22, 9.21],
    },
    {
      symbol: "^GSPC",
      name: "S&P 500",
      group: "us",
      price: 6421.25,
      change: 28.8,
      changePercent: 0.45,
      currency: "USD",
      marketState: "장중",
      history: [6385.2, 6394.4, 6401.1, 6397.8, 6412.6, 6418.9, 6421.25],
    },
    {
      symbol: "^IXIC",
      name: "NASDAQ",
      group: "us",
      price: 21780.51,
      change: -42.12,
      changePercent: -0.19,
      currency: "USD",
      marketState: "장중",
      history: [21844.2, 21821.8, 21790.4, 21802.6, 21768.2, 21772.5, 21780.51],
    },
    {
      symbol: "^DJI",
      name: "DOW",
      group: "us",
      price: 46332.9,
      change: 112.4,
      changePercent: 0.24,
      currency: "USD",
      marketState: "장중",
      history: [46190.2, 46218.8, 46244.1, 46220.5, 46288.4, 46310.7, 46332.9],
    },
    {
      symbol: "^KS11",
      name: "KOSPI",
      group: "kr",
      price: 3412.77,
      change: 18.52,
      changePercent: 0.55,
      currency: "KRW",
      marketState: "장중",
      history: [3388.2, 3396.4, 3402.1, 3405.7, 3408.6, 3411.2, 3412.77],
    },
    {
      symbol: "^KQ11",
      name: "KOSDAQ",
      group: "kr",
      price: 892.13,
      change: -4.62,
      changePercent: -0.52,
      currency: "KRW",
      marketState: "장중",
      history: [898.1, 896.4, 895.2, 893.8, 894.5, 892.7, 892.13],
    },
    {
      symbol: "GC=F",
      name: "금 선물",
      group: "metal",
      price: 3352.4,
      change: 14.8,
      changePercent: 0.44,
      currency: "USD",
      marketState: "장중",
      history: [3328.2, 3333.6, 3338.1, 3340.8, 3347.3, 3349.1, 3352.4],
    },
    {
      symbol: "SI=F",
      name: "은 선물",
      group: "metal",
      price: 32.18,
      change: -0.12,
      changePercent: -0.37,
      currency: "USD",
      marketState: "장중",
      history: [32.45, 32.4, 32.31, 32.36, 32.28, 32.22, 32.18],
    },
    {
      symbol: "CL=F",
      name: "WTI 원유",
      group: "energy",
      price: 72.64,
      change: 0.86,
      changePercent: 1.2,
      currency: "USD",
      marketState: "장중",
      history: [71.62, 71.84, 72.1, 71.96, 72.3, 72.48, 72.64],
    },
    {
      symbol: "BZ=F",
      name: "Brent 원유",
      group: "energy",
      price: 76.91,
      change: 0.72,
      changePercent: 0.94,
      currency: "USD",
      marketState: "장중",
      history: [76.12, 76.24, 76.4, 76.36, 76.62, 76.74, 76.91],
    },
    {
      symbol: "NG=F",
      name: "천연가스",
      group: "energy",
      price: 3.42,
      change: -0.04,
      changePercent: -1.16,
      currency: "USD",
      marketState: "장중",
      history: [3.5, 3.48, 3.46, 3.47, 3.44, 3.43, 3.42],
    },
  ],
};

const groups = [
  { key: "exchange", title: "실시간 환율", subtitle: "주요 통화 원화 기준" },
  { key: "us", title: "미국 지수", subtitle: "S&P 500, NASDAQ, DOW" },
  { key: "kr", title: "한국 지수", subtitle: "KOSPI, KOSDAQ" },
  { key: "metal", title: "금값·귀금속", subtitle: "금, 은 선물 가격" },
  { key: "energy", title: "에너지 가격", subtitle: "원유, Brent, 천연가스" },
] as const;

const numberFormatter = new Intl.NumberFormat("ko-KR", {
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

const groupStyles = {
  exchange: {
    icon: "currency",
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    chart: "#059669",
    fill: "#d1fae5",
  },
  us: {
    icon: "bars",
    tone: "bg-indigo-50 text-indigo-700 ring-indigo-100",
    chart: "#4f46e5",
    fill: "#e0e7ff",
  },
  kr: {
    icon: "pulse",
    tone: "bg-sky-50 text-sky-700 ring-sky-100",
    chart: "#0284c7",
    fill: "#e0f2fe",
  },
  metal: {
    icon: "gem",
    tone: "bg-amber-50 text-amber-700 ring-amber-100",
    chart: "#d97706",
    fill: "#fef3c7",
  },
  energy: {
    icon: "flame",
    tone: "bg-orange-50 text-orange-700 ring-orange-100",
    chart: "#ea580c",
    fill: "#ffedd5",
  },
} satisfies Record<
  MarketItem["group"],
  { icon: "currency" | "bars" | "pulse" | "gem" | "flame"; tone: string; chart: string; fill: string }
>;

function formatTime(value: string) {
  if (!value) {
    return "확인 중";
  }

  return new Intl.DateTimeFormat("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(value));
}

function AssetIcon({ type }: { type: (typeof groupStyles)[MarketItem["group"]]["icon"] }) {
  const common = {
    className: "h-6 w-6",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (type === "currency") {
    return (
      <svg {...common}>
        <path d="M7 7h10" />
        <path d="M7 12h10" />
        <path d="M9 3v18" />
        <path d="M15 3v18" />
      </svg>
    );
  }

  if (type === "bars") {
    return (
      <svg {...common}>
        <path d="M4 19V9" />
        <path d="M10 19V5" />
        <path d="M16 19v-7" />
        <path d="M22 19H2" />
      </svg>
    );
  }

  if (type === "pulse") {
    return (
      <svg {...common}>
        <path d="M3 12h4l2-5 4 10 2-5h6" />
      </svg>
    );
  }

  if (type === "gem") {
    return (
      <svg {...common}>
        <path d="M6 3h12l4 6-10 12L2 9l4-6Z" />
        <path d="m2 9 20 0" />
        <path d="m8 9 4 12 4-12" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path d="M12 22c4 0 7-3 7-7 0-3-1.5-5-4.5-8.5-.5 2-1.5 3.5-3 4.5 0-3-1.5-5.5-4-8C7 8 5 11 5 15c0 4 3 7 7 7Z" />
    </svg>
  );
}

function Sparkline({
  values,
  color,
  fill,
}: {
  values: number[];
  color: string;
  fill: string;
}) {
  const width = 240;
  const height = 72;
  const padding = 6;
  const safeValues = values.length > 1 ? values : [0, 0];
  const min = Math.min(...safeValues);
  const max = Math.max(...safeValues);
  const range = max - min || 1;
  const points = safeValues.map((value, index) => {
    const x = padding + (index / (safeValues.length - 1)) * (width - padding * 2);
    const y = height - padding - ((value - min) / range) * (height - padding * 2);
    return { x, y };
  });
  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ");
  const areaPath = `${linePath} L ${width - padding} ${height - padding} L ${padding} ${height - padding} Z`;

  return (
    <svg
      aria-label="가격 흐름"
      className="mt-5 h-20 w-full overflow-visible"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
    >
      <path d={areaPath} fill={fill} opacity="0.75" />
      <path d={linePath} fill="none" stroke={color} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <circle cx={points.at(-1)?.x} cy={points.at(-1)?.y} r="3.5" fill={color} />
    </svg>
  );
}

function MarketCard({ item }: { item: MarketItem }) {
  const isPositive = item.change >= 0;
  const style = groupStyles[item.group];
  const history = item.history ?? [item.price - item.change, item.price];

  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg ring-1 ${style.tone}`}>
            <AssetIcon type={style.icon} />
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-500">{item.symbol}</p>
            <h3 className="mt-1 text-xl font-semibold text-zinc-950">
              {item.name}
            </h3>
          </div>
        </div>
        <span className="rounded-md bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-600">
          {item.marketState ?? "확인중"}
        </span>
      </div>

      <div className="mt-6 flex items-end justify-between gap-3">
        <div>
          <p className="text-3xl font-bold tabular-nums text-zinc-950">
            {numberFormatter.format(item.price)}
          </p>
          <p className="mt-1 text-sm font-medium text-zinc-500">
            {item.currency ?? "POINT"}
          </p>
        </div>
        <div
          className={`text-right font-semibold tabular-nums ${
            isPositive ? "text-rose-600" : "text-blue-600"
          }`}
        >
          <p>
            {isPositive ? "+" : ""}
            {numberFormatter.format(item.change)}
          </p>
          <p className="text-sm">
            {isPositive ? "+" : ""}
            {item.changePercent.toFixed(2)}%
          </p>
        </div>
      </div>

      <Sparkline values={history} color={style.chart} fill={style.fill} />
    </article>
  );
}

export default function Home() {
  const [data, setData] = useState<MarketResponse>(fallbackData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadMarkets() {
      try {
        const response = await fetch("/api/markets", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("market request failed");
        }

        const nextData = (await response.json()) as MarketResponse;
        if (isMounted) {
          setData(nextData);
          setError("");
        }
      } catch {
        if (isMounted) {
          setData((current) => ({
            ...current,
            updatedAt: new Date().toISOString(),
            source: "sample",
          }));
          setError("실시간 데이터를 불러오지 못해 샘플 시세를 표시 중입니다.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadMarkets();
    const timer = window.setInterval(loadMarkets, 2000);

    return () => {
      isMounted = false;
      window.clearInterval(timer);
    };
  }, []);

  const leadItems = useMemo(() => data.items.slice(0, 3), [data.items]);

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-zinc-950">
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-semibold text-emerald-700">
                MARKET OVERVIEW
              </p>
              <h1 className="mt-3 text-4xl font-bold tracking-normal text-zinc-950 sm:text-5xl">
                글로벌 시장 한눈에 보기
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600">
                환율, 미국·한국 주요 지수, 금값과 에너지 가격을 한 화면에서
                빠르게 확인하는 투자 체크 페이지입니다.
              </p>
            </div>

            <div className="grid min-w-72 grid-cols-2 gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3">
              <div>
                <p className="text-xs font-medium text-zinc-500">업데이트</p>
                <p className="mt-1 font-semibold tabular-nums">
                  {formatTime(data.updatedAt)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-zinc-500">상태</p>
                <p className="mt-1 font-semibold">
                  {isLoading
                    ? "연결 중"
                    : data.source === "live"
                      ? "실시간"
                      : "샘플"}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {leadItems.map((item) => (
              <div
                key={item.symbol}
                className="rounded-lg bg-zinc-950 p-5 text-white shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className={`grid h-10 w-10 place-items-center rounded-lg ring-1 ${groupStyles[item.group].tone}`}>
                    <AssetIcon type={groupStyles[item.group].icon} />
                  </div>
                  <p className="text-sm font-medium text-zinc-400">{item.name}</p>
                </div>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <p className="text-3xl font-bold tabular-nums">
                    {numberFormatter.format(item.price)}
                  </p>
                  <p
                    className={`font-semibold tabular-nums ${
                      item.change >= 0 ? "text-rose-300" : "text-sky-300"
                    }`}
                  >
                    {item.change >= 0 ? "+" : ""}
                    {item.changePercent.toFixed(2)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-8 sm:px-8 lg:px-10">
        {error ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            {error}
          </div>
        ) : null}

        {groups.map((group) => {
          const items = data.items.filter((item) => item.group === group.key);

          return (
            <div key={group.key}>
              <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-2xl font-bold text-zinc-950">
                    {group.title}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-zinc-500">
                    {group.subtitle}
                  </p>
                </div>
                <p className="text-sm font-medium text-zinc-500">
                  2초마다 자동 갱신
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <MarketCard key={item.symbol} item={item} />
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
