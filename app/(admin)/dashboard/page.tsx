"use client";

import Badge from "@/components/ui/badge";
import Card from "@/components/ui/card";
import DateInput from "@/components/ui/date-input";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/state";
import {
  formatDate,
  formatLongDate,
  formatNaira,
  formatNairaShort,
  formatShortDate,
} from "@/lib/format";
import {
  GetLowStock,
  GetSalesByDay,
  GetSummary,
  GetTopProducts,
} from "@/lib/services/dashboard";
import {
  lowStockProps,
  salesDayProps,
  summaryProps,
  topProductProps,
} from "@/types/dashboardTypes";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const ranges = [
  "Today",
  "Last 7 days",
  "Last 30 days",
  "This month",
  "Custom range",
];

type chartTooltipProps = {
  active?: boolean;
  payload?: { payload: salesDayProps }[];
};

function ChartTooltip({ active, payload }: chartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const day = payload[0].payload;

  return (
    <div className="bg-ink text-white rounded-lg px-3 py-2 shadow-lg">
      <p className="text-xs text-stone-300">{formatLongDate(day.date)}</p>
      <p className="text-sm font-semibold mt-0.5">
        {formatNaira(day.revenueMinor)}
      </p>
      <p className="text-xs text-stone-300 mt-0.5">{day.orderCount} orders</p>
    </div>
  );
}

function toDay(date: Date) {
  return date.toLocaleDateString("en-CA");
}

function getRange(range: string) {
  const today = new Date();
  const from = new Date();

  if (range === "Last 7 days") from.setDate(today.getDate() - 6);
  if (range === "Last 30 days") from.setDate(today.getDate() - 29);
  if (range === "This month") from.setDate(1);

  return [toDay(from), toDay(today)];
}

function percentOf(part: number, whole: number) {
  if (whole === 0) return 0;
  return Math.round((part / whole) * 100);
}

function findBiggest(numbers: number[]) {
  let biggest = 0;
  for (const n of numbers) {
    if (n > biggest) biggest = n;
  }

  return biggest;
}

export default function DashboardPage() {
  const [range, setRange] = useState("Last 30 days");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [summary, setSummary] = useState<summaryProps | null>(null);
  const [sales, setSales] = useState<salesDayProps[]>([]);
  const [topProducts, setTopProducts] = useState<topProductProps[]>([]);
  const [lowStock, setLowStock] = useState<lowStockProps | null>(null);

  const [error, setError] = useState(false);

  let from = customFrom;
  let to = customTo;
  if (range !== "Custom range") {
    [from, to] = getRange(range);
  }

  useEffect(() => {
    async function load() {
      try {
        const [summaryData, salesData, topData, lowData] = await Promise.all([
          GetSummary(from, to),
          GetSalesByDay(from, to),
          GetTopProducts(from, to),
          GetLowStock(),
        ]);
        setSummary(summaryData);
        setSales(salesData);
        setTopProducts(topData);
        setLowStock(lowData);
        setError(false);
      } catch {
        setError(true);
      }
    }
    load();
  }, [from, to]);

  const rangeRow = (
    <div className="flex items-center justify-between gap-4">
      <p className="text-sm text-ink-secondary">
        {summary
          ? `${formatDate(summary.from)} - ${formatDate(summary.to)}`
          : ""}
      </p>
      <div className="flex items-end gap-3">
        {range === "Custom range" ? (
          <>
            <div className="w-40">
              <DateInput
                label="From"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
              />
            </div>
            <div className="w-40">
              <DateInput
                label="To"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
              />
            </div>
          </>
        ) : null}
        <div className="flex gap-1 bg-surface border border-line rounded-lg p-1">
          {ranges.map((item) => (
            <button
              key={item}
              onClick={() => setRange(item)}
              className={`h-8 px-3 rounded-md text-sm whitespace-nowrap cursor-pointer ${range === item ? "bg-ink text-white" : "text-ink-secondary hover:text-ink"}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  if (error) {
    return (
      <div className="flex flex-col gap-6">
        {rangeRow}

        <Card>
          <ErrorState
            message="We couldn't load the dashboard."
            onReentry={() => window.location.reload()}
          />
        </Card>
      </div>
    );
  }

  if (!summary || !lowStock) {
    return (
      <div className="flex flex-col gap-6">
        {rangeRow}
        <div className="grid grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-7 w-40 mt-3" />
            </Card>
          ))}
        </div>
        <Card className="p-5">
          <Skeleton className="h-64 w-full" />
        </Card>
      </div>
    );
  }

  const titles = [
    { label: "Revenue", value: formatNaira(summary.revenueMinor) },
    { label: "Orders", value: String(summary.orderCount) },
    {
      label: "Average order value",
      value: formatNaira(summary.averageOrderValueMinor),
    },
  ];

  const bestProduct = findBiggest(
    topProducts.map((product) => product.revenueMinor),
  );

  const web = summary.byChannel.web;
  const pos = summary.byChannel.pos;
  const channelTotal = web.revenueMinor + pos.revenueMinor;
  const webPercent = percentOf(web.revenueMinor, channelTotal);
  const posPercent = percentOf(pos.revenueMinor, channelTotal);

  return (
    <div className="flex flex-col gap-6">
      {rangeRow}

      <div className="grid grid-cols-3 gap-5">
        {titles.map((tile) => (
          <Card key={tile.label} className="p-5">
            <p className="text-sm text-ink-secondary">{tile.label}</p>
            <p className="text-2xl font-semibold text-ink mt-2 tabular-nums">
              {tile.value}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-5">
        <Card className="p-5 col-span-2">
          <div className="flex justify-between mb-10">
            <p className="font-bold text-lg text-ink">Sales over time</p>
            <p className="text-sm text-ink-muted">Revenue per day</p>
          </div>
          {summary.revenueMinor === 0 ? (
            <EmptyState
              title="No sales"
              message="Nothing sold in this range."
            />
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sales}>
                  <CartesianGrid vertical={false} stroke="#f0efed" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) => formatShortDate(String(date))}
                    interval={Math.floor(sales.length / 5)}
                    axisLine={false}
                    tickLine={false}
                    fontSize={12}
                    stroke="#78716c"
                  />
                  <YAxis
                    tickFormatter={(kobo) => formatNairaShort(Number(kobo))}
                    axisLine={false}
                    tickLine={false}
                    fontSize={12}
                    stroke="#78716c"
                  />

                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{ stroke: "#a8a29e", strokeDasharray: "3 3" }}
                  />
                  <Area
                    type="linear"
                    dataKey="revenueMinor"
                    stroke="#0f766e"
                    fill="#0f766e"
                    fillOpacity={0.06}
                    strokeWidth={2}
                    activeDot={{ r: 4 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <p className="font-medium text-ink mb-4">Channel split</p>

          <div className="flex h-2 rounded-full overflow-hidden gap-0.5 bg-stone-100">
            <div className="bg-accent" style={{ width: `${webPercent}%` }} />
            <div className="bg-stone-400" style={{ width: `${posPercent}%` }} />
          </div>

          <div className="flex flex-col divide-y divide-line mt-4">
            {[
              {
                label: "Web",
                percent: webPercent,
                totals: web,
                color: "bg-accent",
              },
              {
                label: "POS",
                percent: posPercent,
                totals: pos,
                color: "bg-stone-400",
              },
            ].map((channel) => (
              <div key={channel.label} className="flex justify-between py-4">
                <div className="flex items-start gap-2">
                  <span
                    className={`size-2.5 rounded-sm mt-1.5 ${channel.color}`}
                  />
                  <span className="text-sm text-ink">{channel.label}</span>
                  <span className="text-sm text-ink-muted">
                    {channel.percent}%
                  </span>
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold text-ink tabular-nums">
                    {formatNaira(channel.totals.revenueMinor)}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {channel.totals.orderCount} orders
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card className="p-5">
          <p className="font-medium text-ink mb-4">Top products</p>
          {topProducts.length === 0 ? (
            <EmptyState
              title="No sales"
              message="No products sold in this range."
            />
          ) : (
            <>
              <div className="grid grid-cols-[1fr_80px_120px] text-xs text-ink-muted pb-2">
                <span>Product</span>
                <span className="text-right">Qty sold</span>
                <span className="text-right">Revenue</span>
              </div>
              {topProducts.map((product) => (
                <div
                  key={product.productId}
                  className="grid grid-cols-[1fr_80px_120px] items-center py-3"
                >
                  <div className="pr-6">
                    <p className="text-sm text-ink">{product.productName}</p>
                    <div className="h-1 rounded-full bg-stone-100 mt-2">
                      <div
                        className="h-1 rounded-full bg-accent"
                        style={{
                          width: `${percentOf(product.revenueMinor, bestProduct)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-ink text-right tabular-nums">
                    {product.quantity}
                  </span>
                  <span className="text-sm font-medium text-ink text-right tabular-nums">
                    {formatNaira(product.revenueMinor)}
                  </span>
                </div>
              ))}
            </>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex justify-between mb-4">
            <p className="font-medium text-ink">
              Low stock ({lowStock.threshold} or fewer)
            </p>
            <Link
              href="/stock"
              className="text-sm text-accent hover:text-accent-hover hover:underline"
            >
              View stock
            </Link>
          </div>
          {lowStock.items.length === 0 ? (
            <EmptyState title="All good" message="Nothing is running low." />
          ) : (
            <div className="flex flex-col">
              {lowStock.items.slice(0, 5).map((item) => (
                <div
                  key={item.variantId}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <p className="text-sm text-ink">
                      {item.productName}{" "}
                      <span className="text-ink-secondary">
                        · {item.variantName}
                      </span>
                    </p>
                    <p className="text-xs text-ink-muted font-mono">
                      {item.sku}
                    </p>
                  </div>
                  {item.stockQuantity === 0 ? (
                    <Badge variant="danger">Out of stock</Badge>
                  ) : (
                    <Badge variant="warning">{item.stockQuantity} left</Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
