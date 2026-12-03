"use client";

import { useState } from "react";
import { computeTrendDelta, roundOneDecimal } from "@/lib/analytics/performance";
import { formatDob } from "@/lib/utils/date";

export type TrendChartPoint = {
  id: string;
  title: string;
  subjectKey: string;
  subjectName: string;
  examType: string;
  examDate: string;
  percentage: number;
  detailText: string;
};

export function AnalyticsTrendPanel({
  title,
  subtitle,
  points,
  availableSubjects,
  availableExamTypes,
  hideSubjectFilter = false,
}: {
  title: string;
  subtitle?: string;
  points: TrendChartPoint[];
  availableSubjects: { key: string; name: string }[];
  availableExamTypes: string[];
  hideSubjectFilter?: boolean;
}) {
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const filtered = points.filter((p) => {
    if (!hideSubjectFilter && subjectFilter !== "all" && p.subjectKey !== subjectFilter) {
      return false;
    }
    if (typeFilter !== "all" && p.examType !== typeFilter) {
      return false;
    }
    if (dateFrom && p.examDate < dateFrom) return false;
    if (dateTo && p.examDate > dateTo) return false;
    return true;
  });

  const hasActiveFilter =
    (!hideSubjectFilter && subjectFilter !== "all") ||
    typeFilter !== "all" ||
    dateFrom !== "" ||
    dateTo !== "";

  const trend = computeTrendDelta(filtered.map((p) => p.percentage));
  const filteredAvg =
    filtered.length > 0
      ? roundOneDecimal(
          filtered.reduce((acc, p) => acc + p.percentage, 0) / filtered.length
        )
      : null;

  const activePoint =
    selectedIndex !== null && filtered[selectedIndex]
      ? filtered[selectedIndex]
      : filtered.length > 0
        ? filtered[filtered.length - 1]
        : null;

  const trendBadge =
    trend.direction === "improving"
      ? {
          text: `Improving (+${trend.delta}%)`,
          className: "bg-emerald-100 text-emerald-800 border border-emerald-200",
        }
      : trend.direction === "declining"
        ? {
            text: `Declining (${trend.delta}%)`,
            className: "bg-[#FDF2F3] text-[#A90011] border border-[#F2C6CB]",
          }
        : trend.direction === "steady"
          ? {
              text: `Steady (${trend.delta !== null && trend.delta >= 0 ? `+${trend.delta}` : trend.delta}%)`,
              className: "bg-zinc-100 text-zinc-700 border border-zinc-200",
            }
          : {
              text: "Need 2+ exams for trend",
              className: "bg-zinc-100 text-zinc-600 border border-zinc-200",
            };

  // SVG chart geometry
  const width = 600;
  const height = 220;
  const padLeft = 42;
  const padRight = 22;
  const padTop = 20;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const coords = filtered.map((point, idx) => {
    const x =
      filtered.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (filtered.length - 1)) * plotW;
    const clampedPct = Math.max(0, Math.min(100, point.percentage));
    const y = padTop + plotH - (clampedPct / 100) * plotH;
    return { x, y, point, idx };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x} ${c.y}`)
    .join(" ");

  const areaPath =
    coords.length >= 2
      ? `${linePath} L ${coords[coords.length - 1].x} ${padTop + plotH} L ${coords[0].x} ${padTop + plotH} Z`
      : "";

  return (
    <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <h2 className="text-base font-semibold text-zinc-950">{title}</h2>
          {subtitle ? (
            <p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p>
          ) : null}
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${trendBadge.className}`}
        >
          {trendBadge.text}
        </span>
      </div>

      {/* Filters (Mobile-first grid) */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {!hideSubjectFilter ? (
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              Subject
            </label>
            <select
              value={subjectFilter}
              onChange={(e) => {
                setSubjectFilter(e.target.value);
                setSelectedIndex(null);
              }}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-[#A90011] focus:outline-none sm:text-sm"
            >
              <option value="all">All Subjects</option>
              {availableSubjects.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Exam Type
          </label>
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setSelectedIndex(null);
            }}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-[#A90011] focus:outline-none sm:text-sm"
          >
            <option value="all">All Types</option>
            {availableExamTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            From Date
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setSelectedIndex(null);
            }}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-[#A90011] focus:outline-none sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            To Date
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setSelectedIndex(null);
            }}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-[#A90011] focus:outline-none sm:text-sm"
          />
        </div>
      </div>

      {hasActiveFilter ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
          <span>
            Showing {filtered.length} exam{filtered.length === 1 ? "" : "s"}
            {filteredAvg !== null ? ` · Filtered Avg: ${filteredAvg}%` : ""}
          </span>
          <button
            type="button"
            onClick={() => {
              setSubjectFilter("all");
              setTypeFilter("all");
              setDateFrom("");
              setDateTo("");
              setSelectedIndex(null);
            }}
            className="min-h-[36px] rounded-lg border border-zinc-300 px-3 py-1 font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            Reset Filters
          </button>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center text-sm text-zinc-500">
          No published examinations match the selected filters.
        </div>
      ) : (
        <>
          <div className="w-full overflow-hidden rounded-xl border border-zinc-100 bg-[#FFFCFC] p-2">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label={title}
              className="h-auto w-full select-none"
            >
              <defs>
                <linearGradient id="gkmTrendArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A90011" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#A90011" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 25, 50, 75, 100].map((tick) => {
                const y = padTop + plotH - (tick / 100) * plotH;
                return (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={padLeft + plotW}
                      y2={y}
                      stroke="#E4E4E7"
                      strokeDasharray={tick === 0 ? undefined : "4 4"}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#71717A"
                    >
                      {tick}%
                    </text>
                  </g>
                );
              })}

              {areaPath ? (
                <path d={areaPath} fill="url(#gkmTrendArea)" />
              ) : null}

              {coords.length >= 2 ? (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#A90011"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}

              {coords.map(({ x, y, point, idx }) => {
                const isSelected = activePoint?.id === point.id;
                const shortLabel =
                  point.title.length > 10
                    ? `${point.title.slice(0, 9)}…`
                    : point.title;

                return (
                  <g
                    key={point.id}
                    onClick={() => setSelectedIndex(idx)}
                    className="cursor-pointer"
                  >
                    <circle cx={x} cy={y} r="16" fill="transparent" />
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 7 : 5}
                      fill={isSelected ? "#A90011" : "#FFFFFF"}
                      stroke="#A90011"
                      strokeWidth="3"
                    />
                    <text
                      x={x}
                      y={y - 11}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#18181B"
                    >
                      {point.percentage}%
                    </text>
                    {(coords.length <= 6 ||
                      idx === 0 ||
                      idx === coords.length - 1 ||
                      isSelected) && (
                      <text
                        x={x}
                        y={padTop + plotH + 18}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#52525B"
                      >
                        {shortLabel}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Mobile tap-friendly selected point readout */}
          {activePoint ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F2C6CB] bg-[#FDF2F3] px-3.5 py-2.5 text-xs">
              <div>
                <p className="font-bold text-zinc-950">
                  {activePoint.title} ({activePoint.subjectName})
                </p>
                <p className="text-zinc-600">
                  {formatDob(activePoint.examDate)} · {activePoint.examType} ·{" "}
                  {activePoint.detailText}
                </p>
              </div>
              <span className="rounded-lg bg-white px-2.5 py-1 text-sm font-bold text-[#A90011]">
                {activePoint.percentage}%
              </span>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
