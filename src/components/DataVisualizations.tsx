import React, { useState } from 'react';
import { ChevronDown, FileText, MapPin } from 'lucide-react';
import type {
  AfricaSubregion,
  ArticleChartBlock,
  ArticleDocumentRecord,
  ArticleTimelineEvent,
} from '../types/editorial';
import { useApp } from '../context/AppContext';

export function EditorialChart({ block }: { block: ArticleChartBlock }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const maxVal = Math.max(
    1,
    ...block.data.flatMap((d) => [d.value, d.secondaryValue || 0])
  );

  return (
    <section className="my-8 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E9E6DF] dark:border-[#212936] pb-3">
        <div>
          <h4 className="font-serif-editorial text-lg font-semibold text-[#171D27] dark:text-[#F2EFE9]">
            {block.title}
          </h4>
          <p className="mt-0.5 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
            {block.subtitle} · Unit: <span className="font-mono-tabular">{block.unit}</span>
          </p>
        </div>
        {block.isIllustrative && (
          <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#365B7D] dark:text-[#6B9BC3]">
            Illustrative Dataset
          </span>
        )}
      </div>

      {/* Bar Chart */}
      {block.chartType === 'bar' && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-[#D65031] dark:bg-[#E56848]" />
              {block.primaryLabel}
            </span>
            {block.secondaryLabel && (
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 bg-[#365B7D] dark:bg-[#6B9BC3]" />
                {block.secondaryLabel}
              </span>
            )}
          </div>

          <div className="space-y-3">
            {block.data.map((d, idx) => {
              const w1 = Math.max(4, (d.value / maxVal) * 100);
              const w2 =
                d.secondaryValue !== undefined
                  ? Math.max(4, (d.secondaryValue / maxVal) * 100)
                  : null;
              const isFocused = activeIndex === idx;
              return (
                <div
                  key={d.label}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  className={`p-2 transition-colors ${
                    isFocused ? 'bg-[#F7F5F0] dark:bg-[#11161F]' : ''
                  }`}
                >
                  <div className="mb-1 flex items-baseline justify-between text-xs">
                    <span className="font-medium text-[#171D27] dark:text-[#F2EFE9]">
                      {d.label}
                    </span>
                    <span className="font-mono-tabular text-[#4A5260] dark:text-[#A6B0BF]">
                      {d.value}
                      {d.secondaryValue !== undefined ? ` / ${d.secondaryValue}` : ''}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-2.5 w-full bg-[#E9E6DF] dark:bg-[#212936]">
                      <div
                        className="h-full bg-[#D65031] dark:bg-[#E56848] transition-all duration-300"
                        style={{ width: `${w1}%` }}
                      />
                    </div>
                    {w2 !== null && (
                      <div className="h-2 w-full bg-[#E9E6DF] dark:bg-[#212936]">
                        <div
                          className="h-full bg-[#365B7D] dark:bg-[#6B9BC3] transition-all duration-300"
                          style={{ width: `${w2}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Line Chart */}
      {block.chartType === 'line' && (
        <div className="mt-5">
          <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
            <span className="inline-flex items-center gap-2">
              <span className="h-0.5 w-4 bg-[#D65031] dark:bg-[#E56848]" />
              {block.primaryLabel}
            </span>
            {block.secondaryLabel && (
              <span className="inline-flex items-center gap-2">
                <span className="h-0.5 w-4 bg-[#365B7D] dark:bg-[#6B9BC3]" />
                {block.secondaryLabel}
              </span>
            )}
          </div>
          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 560 220"
              className="h-52 w-full min-w-[420px]"
              role="img"
              aria-label={block.title}
            >
              {[0, 25, 50, 75, 100].map((tick) => {
                const y = 180 - (tick / 100) * 150;
                return (
                  <g key={tick}>
                    <line
                      x1="40"
                      y1={y}
                      x2="540"
                      y2={y}
                      stroke="currentColor"
                      className="text-[#E9E6DF] dark:text-[#2C3647]"
                      strokeWidth="1"
                    />
                    <text
                      x="32"
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#4A5260] dark:fill-[#A6B0BF] text-[10px] font-mono-tabular"
                    >
                      {Math.round((tick / 100) * maxVal)}
                    </text>
                  </g>
                );
              })}

              {/* Primary Polyline */}
              <polyline
                fill="none"
                stroke="#D65031"
                strokeWidth="2.5"
                points={block.data
                  .map((d, i) => {
                    const x = 60 + (i * 460) / Math.max(1, block.data.length - 1);
                    const y = 180 - (d.value / maxVal) * 150;
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />

              {/* Secondary Polyline */}
              {block.data.some((d) => d.secondaryValue !== undefined) && (
                <polyline
                  fill="none"
                  stroke="#365B7D"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  points={block.data
                    .map((d, i) => {
                      const x = 60 + (i * 460) / Math.max(1, block.data.length - 1);
                      const y = 180 - ((d.secondaryValue || 0) / maxVal) * 150;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              )}

              {/* Data Points + Labels */}
              {block.data.map((d, i) => {
                const x = 60 + (i * 460) / Math.max(1, block.data.length - 1);
                const y1 = 180 - (d.value / maxVal) * 150;
                const y2 =
                  d.secondaryValue !== undefined
                    ? 180 - (d.secondaryValue / maxVal) * 150
                    : null;
                return (
                  <g
                    key={d.label}
                    onMouseEnter={() => setActiveIndex(i)}
                    onMouseLeave={() => setActiveIndex(null)}
                    className="cursor-pointer"
                  >
                    <circle cx={x} cy={y1} r={activeIndex === i ? 5.5 : 4} fill="#D65031" />
                    {y2 !== null && (
                      <circle cx={x} cy={y2} r={activeIndex === i ? 5 : 3.5} fill="#365B7D" />
                    )}
                    <text
                      x={x}
                      y="204"
                      textAnchor="middle"
                      className="fill-[#4A5260] dark:fill-[#A6B0BF] text-[10px] font-mono-tabular"
                    >
                      {d.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          {activeIndex !== null && block.data[activeIndex] && (
            <div className="mt-2 border-t border-[#E9E6DF] dark:border-[#212936] pt-2 text-xs font-mono-tabular text-[#171D27] dark:text-[#F2EFE9]">
              {block.data[activeIndex].label}: {block.primaryLabel} {block.data[activeIndex].value}{' '}
              {block.unit}
              {block.data[activeIndex].secondaryValue !== undefined &&
                ` · ${block.secondaryLabel} ${block.data[activeIndex].secondaryValue} ${block.unit}`}
            </div>
          )}
        </div>
      )}

      {/* Donut Chart */}
      {block.chartType === 'donut' && (
        <div className="mt-5 grid items-center gap-6 sm:grid-cols-12">
          <div className="sm:col-span-5 flex justify-center">
            <svg viewBox="0 0 180 180" className="h-44 w-44" role="img" aria-label={block.title}>
              {(() => {
                const total = Math.max(
                  1,
                  block.data.reduce((sum, item) => sum + item.value, 0)
                );
                const colors = ['#D65031', '#365B7D', '#5C6F60', '#8B6F4E'];
                let cumulative = 0;
                const r = 64;
                const c = 2 * Math.PI * r;
                return block.data.map((d, idx) => {
                  const pct = d.value / total;
                  const dash = pct * c;
                  const offset = -cumulative * c;
                  cumulative += pct;
                  return (
                    <circle
                      key={d.label}
                      cx="90"
                      cy="90"
                      r={r}
                      fill="none"
                      stroke={colors[idx % colors.length]}
                      strokeWidth={activeIndex === idx ? 26 : 22}
                      strokeDasharray={`${dash} ${c - dash}`}
                      strokeDashoffset={offset}
                      transform="rotate(-90 90 90)"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onMouseLeave={() => setActiveIndex(null)}
                      className="cursor-pointer transition-all"
                    />
                  );
                });
              })()}
              <text
                x="90"
                y="87"
                textAnchor="middle"
                className="fill-[#171D27] dark:fill-[#F2EFE9] text-sm font-bold font-mono-tabular"
              >
                {activeIndex !== null ? `${block.data[activeIndex]?.value}%` : '100%'}
              </text>
              <text
                x="90"
                y="104"
                textAnchor="middle"
                className="fill-[#4A5260] dark:fill-[#A6B0BF] text-[10px]"
              >
                {activeIndex !== null ? block.data[activeIndex]?.label.split(' ')[0] : 'Total Mix'}
              </text>
            </svg>
          </div>
          <div className="sm:col-span-7 space-y-2.5">
            {block.data.map((d, idx) => {
              const colors = ['bg-[#D65031]', 'bg-[#365B7D]', 'bg-[#5C6F60]', 'bg-[#8B6F4E]'];
              return (
                <div
                  key={d.label}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  className="flex items-center justify-between border-b border-[#E9E6DF] dark:border-[#212936] pb-2 text-sm cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5 text-[#171D27] dark:text-[#F2EFE9]">
                    <span className={`h-2.5 w-2.5 ${colors[idx % colors.length]}`} />
                    {d.label}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#171D27] dark:text-[#F2EFE9]">
                    {d.value}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <p className="mt-4 text-xs leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
        {block.explanatoryNote}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E9E6DF] dark:border-[#212936] pt-2.5 text-[11px] font-mono-tabular text-[#4A5260] dark:text-[#A6B0BF]">
        <span>Source: {block.source}</span>
        <span>{block.dateLabel}</span>
      </div>
    </section>
  );
}

const REGION_NODES: {
  region: AfricaSubregion;
  x: number;
  y: number;
  hub: string;
  focus: string;
}[] = [
  {
    region: 'North Africa',
    x: 175,
    y: 52,
    hub: 'Cairo / Tangier',
    focus: 'Mediterranean green hydrogen corridors & port logistics',
  },
  {
    region: 'West Africa',
    x: 92,
    y: 122,
    hub: 'Lagos / Accra / Dakar',
    focus: 'Cross-border payment switches, fintech & industrial zones',
  },
  {
    region: 'Central Africa',
    x: 180,
    y: 152,
    hub: 'Kinshasa / Libreville',
    focus: 'Congo Basin forest carbon integrity & regional rail links',
  },
  {
    region: 'East Africa',
    x: 262,
    y: 142,
    hub: 'Kampala / Kigali / Dar',
    focus: 'Lake Victoria trade, EAC grid interconnectors & biotech',
  },
  {
    region: 'Kenya',
    x: 286,
    y: 132,
    hub: 'Nairobi / Mombasa / Turkana',
    focus: 'Geothermal & wind power, urban transit, horticultural ports',
  },
  {
    region: 'Southern Africa',
    x: 205,
    y: 232,
    hub: 'Johannesburg / Lusaka / Maputo',
    focus: 'Critical minerals processing, solar storage & rail corridors',
  },
];

export function AfricaCorridorMap({
  title,
  subtitle,
  source,
  selectedRegion,
  onSelectRegion,
}: {
  title: string;
  subtitle: string;
  source: string;
  selectedRegion?: AfricaSubregion;
  onSelectRegion?: (region: AfricaSubregion) => void;
}) {
  const { navigate } = useApp();
  const [internalRegion, setInternalRegion] = useState<AfricaSubregion>('Kenya');
  const activeRegion = selectedRegion || internalRegion;
  const activeInfo = REGION_NODES.find((r) => r.region === activeRegion) || REGION_NODES[4];

  const handlePick = (region: AfricaSubregion) => {
    setInternalRegion(region);
    if (onSelectRegion) onSelectRegion(region);
  };

  return (
    <section className="my-8 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E9E6DF] dark:border-[#212936] pb-3">
        <div>
          <h4 className="font-serif-editorial text-lg font-semibold text-[#171D27] dark:text-[#F2EFE9]">
            {title}
          </h4>
          <p className="mt-0.5 text-xs text-[#4A5260] dark:text-[#A6B0BF]">{subtitle}</p>
        </div>
        <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#365B7D] dark:text-[#6B9BC3]">
          Interactive Regional Map
        </span>
      </div>

      <div className="mt-5 grid items-center gap-6 md:grid-cols-12">
        <div className="md:col-span-6 flex justify-center bg-[#F7F5F0] dark:bg-[#11161F] p-4 border border-[#E9E6DF] dark:border-[#212936]">
          <svg
            viewBox="0 0 360 300"
            className="h-64 w-full max-w-[340px]"
            role="img"
            aria-label="Interactive regional map of Africa and Kenya"
          >
            {/* Stylized Continental Silhouette */}
            <path
              d="M95,40 L185,32 L245,52 L270,88 L308,118 L294,158 L266,188 L242,248 L195,274 L162,242 L152,188 L122,158 L62,146 L46,102 L68,62 Z"
              className="fill-[#E9E6DF] dark:fill-[#212936] stroke-[#DCD7CC] dark:stroke-[#2C3647]"
              strokeWidth="1.5"
            />
            {/* Corridor connector lines */}
            <line x1="92" y1="122" x2="180" y2="152" stroke="#426B91" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="180" y1="152" x2="262" y2="142" stroke="#426B91" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="262" y1="142" x2="286" y2="132" stroke="#D65031" strokeWidth="1.5" />
            <line x1="205" y1="232" x2="262" y2="142" stroke="#426B91" strokeWidth="1" strokeDasharray="3 3" />

            {REGION_NODES.map((node) => {
              const isSelected = node.region === activeRegion;
              return (
                <g
                  key={node.region}
                  onClick={() => handlePick(node.region)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected ? 11 : 7}
                    fill={isSelected ? '#D65031' : '#365B7D'}
                    opacity={isSelected ? 0.25 : 0.15}
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected ? 5.5 : 4}
                    fill={isSelected ? '#D65031' : '#365B7D'}
                  />
                  <text
                    x={node.x + 8}
                    y={node.y - 6}
                    className={`text-[9px] font-semibold ${
                      isSelected
                        ? 'fill-[#D65031] dark:fill-[#E56848]'
                        : 'fill-[#171D27] dark:fill-[#F2EFE9]'
                    }`}
                  >
                    {node.region}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="md:col-span-6 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {REGION_NODES.map((node) => (
              <button
                key={node.region}
                type="button"
                onClick={() => handlePick(node.region)}
                className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  activeRegion === node.region
                    ? 'border-[#D65031] bg-[#D65031] text-white'
                    : 'border-[#DCD7CC] dark:border-[#2C3647] text-[#4A5260] dark:text-[#A6B0BF] hover:text-[#171D27] dark:hover:text-[#F2EFE9]'
                }`}
              >
                {node.region}
              </button>
            ))}
          </div>

          <div className="border-t border-[#E9E6DF] dark:border-[#212936] pt-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D65031] dark:text-[#E56848]">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{activeInfo.region} Desk · {activeInfo.hub}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#171D27] dark:text-[#F2EFE9]">
              {activeInfo.focus}
            </p>
            <div className="mt-3">
              <button
                type="button"
                onClick={() =>
                  navigate({
                    view: 'category',
                    slug: activeInfo.region === 'Kenya' ? 'kenya' : 'africa',
                  })
                }
                className="text-xs font-semibold text-[#365B7D] dark:text-[#6B9BC3] hover:underline cursor-pointer"
              >
                Explore {activeInfo.region} coverage →
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-3 text-[11px] font-mono-tabular text-[#4A5260] dark:text-[#A6B0BF]">
        Source: {source}
      </p>
    </section>
  );
}

export function BeforeAfterComparison({
  title,
  leftLabel,
  rightLabel,
  leftDetail,
  rightDetail,
  leftMetric,
  rightMetric,
}: {
  title: string;
  leftLabel: string;
  rightLabel: string;
  leftDetail: string;
  rightDetail: string;
  leftMetric: string;
  rightMetric: string;
}) {
  const [slider, setSlider] = useState(50);

  return (
    <section className="my-8 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5 sm:p-6">
      <h4 className="font-serif-editorial text-lg font-semibold text-[#171D27] dark:text-[#F2EFE9]">
        {title}
      </h4>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div
          className="border border-[#E9E6DF] dark:border-[#212936] p-4 transition-opacity"
          style={{ opacity: slider >= 20 ? 1 : 0.45 }}
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-[#4A5260] dark:text-[#A6B0BF]">
            {leftLabel}
          </div>
          <div className="mt-1 font-mono-tabular text-xl font-bold text-[#D65031] dark:text-[#E56848]">
            {leftMetric}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
            {leftDetail}
          </p>
        </div>
        <div
          className="border border-[#E9E6DF] dark:border-[#212936] p-4 transition-opacity"
          style={{ opacity: slider <= 80 ? 1 : 0.45 }}
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-[#4A5260] dark:text-[#A6B0BF]">
            {rightLabel}
          </div>
          <div className="mt-1 font-mono-tabular text-xl font-bold text-[#365B7D] dark:text-[#6B9BC3]">
            {rightMetric}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
            {rightDetail}
          </p>
        </div>
      </div>
      <div className="mt-4">
        <label className="flex items-center justify-between text-xs text-[#4A5260] dark:text-[#A6B0BF] mb-1">
          <span>{leftLabel}</span>
          <span className="font-mono-tabular">Comparison Focus: {slider}%</span>
          <span>{rightLabel}</span>
        </label>
        <input
          type="range"
          min={0}
          max={100}
          value={slider}
          onChange={(e) => setSlider(Number(e.target.value))}
          className="w-full accent-[#D65031] cursor-pointer"
        />
      </div>
    </section>
  );
}

export function InteractiveTimeline({
  title,
  subtitle,
  events,
}: {
  title: string;
  subtitle: string;
  events: ArticleTimelineEvent[];
}) {
  const [selected, setSelected] = useState(0);
  const current = events[selected] || events[0];
  if (!current) return null;

  return (
    <section className="my-8 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5 sm:p-6">
      <h4 className="font-serif-editorial text-lg font-semibold text-[#171D27] dark:text-[#F2EFE9]">
        {title}
      </h4>
      <p className="mt-0.5 text-xs text-[#4A5260] dark:text-[#A6B0BF]">{subtitle}</p>

      <div className="mt-4 flex flex-wrap gap-2 border-b border-[#E9E6DF] dark:border-[#212936] pb-3">
        {events.map((ev, i) => (
          <button
            key={ev.year}
            type="button"
            onClick={() => setSelected(i)}
            className={`px-3 py-1.5 font-mono-tabular text-xs font-semibold border transition-colors cursor-pointer ${
              i === selected
                ? 'border-[#171D27] dark:border-[#F2EFE9] bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F]'
                : 'border-[#DCD7CC] dark:border-[#2C3647] text-[#4A5260] dark:text-[#A6B0BF]'
            }`}
          >
            {ev.year}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <div className="font-mono-tabular text-xs text-[#D65031] dark:text-[#E56848]">
          {current.year}
        </div>
        <h5 className="mt-1 font-serif-editorial text-base font-semibold text-[#171D27] dark:text-[#F2EFE9]">
          {current.title}
        </h5>
        <p className="mt-1.5 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
          {current.detail}
        </p>
      </div>
    </section>
  );
}

export function PrimaryDocumentViewer({ record }: { record: ArticleDocumentRecord }) {
  const [showNote, setShowNote] = useState(true);

  return (
    <section className="my-8 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCD7CC] dark:border-[#2C3647] pb-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#D65031] dark:text-[#E56848]" aria-hidden="true" />
          <h4 className="font-serif-editorial text-base font-semibold text-[#171D27] dark:text-[#F2EFE9]">
            {record.title}
          </h4>
        </div>
        <span className="font-mono-tabular text-[11px] text-[#4A5260] dark:text-[#A6B0BF]">
          Ref: {record.archiveRef} · {record.date}
        </span>
      </div>

      <p className="mt-3 text-xs text-[#4A5260] dark:text-[#A6B0BF]">{record.summary}</p>

      <blockquote className="mt-4 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-4 font-mono-tabular text-xs leading-relaxed text-[#171D27] dark:text-[#F2EFE9]">
        {record.excerpt}
      </blockquote>

      <div className="mt-3">
        <button
          type="button"
          onClick={() => setShowNote((p) => !p)}
          className="text-xs font-semibold text-[#365B7D] dark:text-[#6B9BC3] hover:underline cursor-pointer"
        >
          {showNote ? 'Hide Desk Annotation' : 'Show Desk Annotation'}
        </button>
        {showNote && (
          <p className="mt-2 text-xs leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
            {record.annotation}
          </p>
        )}
      </div>
    </section>
  );
}

export function FaqExplainerBlock({
  title,
  items,
}: {
  title: string;
  items: { question: string; answer: string }[];
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <section className="my-8 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5 sm:p-6">
      <h4 className="font-serif-editorial text-lg font-semibold text-[#171D27] dark:text-[#F2EFE9]">
        {title}
      </h4>
      <div className="mt-4 divide-y divide-[#E9E6DF] dark:divide-[#212936]">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.question} className="py-3">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#171D27] dark:text-[#F2EFE9] cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {isOpen && (
                <p className="mt-2 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
                  {item.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
