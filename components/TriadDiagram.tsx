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
  const size = compact ? 200 : 256;
  const cx = size / 2;
  const cy = compact ? 110 : 138;
  const maxRadius = compact ? 68 : 88;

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
    const val = hasData ? Math.max(0.2, scores[a.key] / 5) : 0.12;
    return polarToCartesian(cx, cy, maxRadius * val, a.angle);
  });

  const dataPolygon = dataPoints.map((p) => p.join(',')).join(' ');

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={compact ? 174 : 230}
        viewBox={`0 0 ${size} ${compact ? 174 : 230}`}
        role="img"
        aria-label={
          hasData
            ? `Perception triad: Groundedness ${scores.groundedness.toFixed(1)} of 5, Depth ${scores.depth.toFixed(1)} of 5, Alignment ${scores.alignment.toFixed(1)} of 5`
            : 'Perception triad awaiting first completed study'
        }
        className="overflow-visible"
      >
        {/* Reference concentric triangles */}
        {ringPolygons.map((pts, idx) => (
          <polygon
            key={idx}
            points={pts}
            fill={idx === 2 ? '#F7F8F7' : 'none'}
            stroke="#D6DBD6"
            strokeWidth={idx === 2 ? 1 : 0.75}
            strokeDasharray={idx === 1 ? '2 3' : undefined}
          />
        ))}

        {/* Axis rays */}
        {axes.map((axis) => {
          const [x, y] = polarToCartesian(cx, cy, maxRadius, axis.angle);
          return (
            <line
              key={axis.key}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="#D6DBD6"
              strokeWidth={0.75}
            />
          );
        })}

        {/* Active data polygon */}
        <polygon
          points={dataPolygon}
          fill={hasData ? 'rgba(27, 77, 62, 0.14)' : 'rgba(82, 90, 87, 0.08)'}
          stroke={hasData ? '#1B4D3E' : '#8A9490'}
          strokeWidth={1.5}
          className="transition-all duration-300"
        />

        {/* Vertex dots */}
        {dataPoints.map(([x, y], i) => (
          <circle
            key={axes[i].key}
            cx={x}
            cy={y}
            r={hasData ? 3.25 : 2}
            fill={hasData ? '#1B4D3E' : '#8A9490'}
            className="transition-all duration-300"
          />
        ))}

        {/* Center plumb point */}
        <circle cx={cx} cy={cy} r={1.5} fill="#8A9490" />

        {/* Axis Labels */}
        <text
          x={cx}
          y={cy - maxRadius - 10}
          textAnchor="middle"
          className="fill-[#373E3B] text-[11px] font-medium"
        >
          Groundedness
        </text>
        <text
          x={cx - maxRadius * 0.88 - 6}
          y={cy + maxRadius * 0.56 + 12}
          textAnchor="middle"
          className="fill-[#373E3B] text-[11px] font-medium"
        >
          Depth
        </text>
        <text
          x={cx + maxRadius * 0.88 + 6}
          y={cy + maxRadius * 0.56 + 12}
          textAnchor="middle"
          className="fill-[#373E3B] text-[11px] font-medium"
        >
          Alignment
        </text>
      </svg>

      {/* Numeric tabular figures */}
      <dl className="w-full grid grid-cols-3 gap-2 pt-3 border-t border-[#E6EAE6] text-center">
        <div>
          <dt className="text-[11px] text-[#525A57]">Grounded</dt>
          <dd className="font-mono tabular-nums text-sm font-medium text-[#171A19] mt-0.5">
            {hasData ? scores.groundedness.toFixed(1) : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#525A57]">Depth</dt>
          <dd className="font-mono tabular-nums text-sm font-medium text-[#171A19] mt-0.5">
            {hasData ? scores.depth.toFixed(1) : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#525A57]">Alignment</dt>
          <dd className="font-mono tabular-nums text-sm font-medium text-[#171A19] mt-0.5">
            {hasData ? scores.alignment.toFixed(1) : '—'}
          </dd>
        </div>
      </dl>

      {caption && (
        <p className="text-xs text-[#525A57] text-center mt-2.5 leading-relaxed">
          {caption}
        </p>
      )}
    </div>
  );
}
