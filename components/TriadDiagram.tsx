'use client';

import React from 'react';
import { TriadScores } from '@/lib/types';

interface TriadDiagramProps {
  scores: TriadScores;
  compact?: boolean;
  caption?: string;
}

function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number
): [number, number] {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
}

export default function TriadDiagram({
  scores,
  compact = false,
  caption,
}: TriadDiagramProps) {
  const size = compact ? 210 : 264;
  const cx = size / 2;
  const cy = compact ? 110 : 138;
  const maxRadius = compact ? 66 : 86;

  const hasData =
    scores.groundedness > 0 || scores.depth > 0 || scores.alignment > 0;

  // Angles: Groundedness (0 deg, top), Alignment (120 deg, bottom-right), Depth (240 deg, bottom-left)
  const axes = [
    { key: 'groundedness' as const, label: 'Groundedness', angle: 0 },
    { key: 'alignment' as const, label: 'Alignment', angle: 120 },
    { key: 'depth' as const, label: 'Depth', angle: 240 },
  ];

  const ringLevels = [0.33, 0.66, 1];

  const ringPolygons = ringLevels.map((level) =>
    axes
      .map((a) => polarToCartesian(cx, cy, maxRadius * level, a.angle).join(','))
      .join(' ')
  );

  const dataPoints = axes.map((a) => {
    const val = hasData ? Math.max(0.2, scores[a.key] / 5) : 0.14;
    return polarToCartesian(cx, cy, maxRadius * val, a.angle);
  });

  const dataPolygon = dataPoints.map((p) => p.join(',')).join(' ');

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={compact ? 174 : 228}
        viewBox={`0 0 ${size} ${compact ? 174 : 228}`}
        role="img"
        aria-label={
          hasData
            ? `Perception triad: Groundedness ${scores.groundedness.toFixed(1)} of 5, Depth ${scores.depth.toFixed(1)} of 5, Alignment ${scores.alignment.toFixed(1)} of 5`
            : 'Perception triad awaiting first completed study'
        }
        className="overflow-visible"
      >
        {ringPolygons.map((pts, idx) => (
          <polygon
            key={idx}
            points={pts}
            fill={idx === 2 ? 'var(--canvas)' : 'none'}
            stroke="var(--line)"
            strokeWidth={idx === 2 ? 1 : 0.75}
            strokeDasharray={idx === 1 ? '2 3' : undefined}
          />
        ))}

        {axes.map((axis) => {
          const [x, y] = polarToCartesian(cx, cy, maxRadius, axis.angle);
          return (
            <line
              key={axis.key}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="var(--line)"
              strokeWidth={0.75}
            />
          );
        })}

        <polygon
          points={dataPolygon}
          fill={hasData ? 'var(--accent)' : 'var(--ink-subtle)'}
          fillOpacity={hasData ? 0.16 : 0.1}
          stroke={hasData ? 'var(--accent)' : 'var(--ink-subtle)'}
          strokeWidth={1.5}
          className="transition-all duration-300"
        />

        {dataPoints.map(([x, y], i) => (
          <circle
            key={axes[i].key}
            cx={x}
            cy={y}
            r={hasData ? 3.25 : 2}
            fill={hasData ? 'var(--accent)' : 'var(--ink-subtle)'}
            className="transition-all duration-300"
          />
        ))}

        <circle cx={cx} cy={cy} r={1.5} fill="var(--ink-subtle)" />

        <text
          x={cx}
          y={cy - maxRadius - 10}
          textAnchor="middle"
          fill="var(--ink-secondary)"
          className="text-[11px] font-medium"
        >
          Groundedness
        </text>
        <text
          x={cx - maxRadius * 0.88 - 6}
          y={cy + maxRadius * 0.56 + 12}
          textAnchor="middle"
          fill="var(--ink-secondary)"
          className="text-[11px] font-medium"
        >
          Depth
        </text>
        <text
          x={cx + maxRadius * 0.88 + 6}
          y={cy + maxRadius * 0.56 + 12}
          textAnchor="middle"
          fill="var(--ink-secondary)"
          className="text-[11px] font-medium"
        >
          Alignment
        </text>
      </svg>

      <dl className="w-full grid grid-cols-3 gap-2 pt-3 border-t border-line-subtle text-center">
        <div>
          <dt className="text-[11px] text-ink-muted">Grounded</dt>
          <dd className="font-mono tabular-nums text-sm font-medium text-ink mt-0.5">
            {hasData ? scores.groundedness.toFixed(1) : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-ink-muted">Depth</dt>
          <dd className="font-mono tabular-nums text-sm font-medium text-ink mt-0.5">
            {hasData ? scores.depth.toFixed(1) : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-ink-muted">Alignment</dt>
          <dd className="font-mono tabular-nums text-sm font-medium text-ink mt-0.5">
            {hasData ? scores.alignment.toFixed(1) : '—'}
          </dd>
        </div>
      </dl>

      {caption && (
        <p className="text-xs text-ink-muted text-center mt-2.5 leading-relaxed">
          {caption}
        </p>
      )}
    </div>
  );
}
