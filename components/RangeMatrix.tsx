'use client';

import React from 'react';
import { ALL_SCALES, AMBIGUITY_TIERS, SCALE_META } from '@/lib/curriculum';
import { AmbiguityTier, RangeCell, ScaleType } from '@/lib/types';

interface RangeMatrixProps {
  cells: RangeCell[];
  activeScale?: ScaleType;
  activeTier?: AmbiguityTier;
  compact?: boolean;
  onSelectCell?: (cell: RangeCell) => void;
  onPracticeScale?: (scale: ScaleType) => void;
}

const TIERS: AmbiguityTier[] = [1, 2, 3, 4, 5];

export default function RangeMatrix({
  cells,
  activeScale,
  activeTier,
  compact = false,
  onSelectCell,
  onPracticeScale,
}: RangeMatrixProps) {
  const cellMap = new Map<string, RangeCell>();
  for (const c of cells) {
    cellMap.set(`${c.scale}-${c.tier}`, c);
  }

  return (
    <div className="w-full">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line">
              <th className="py-2 pr-3 text-xs font-medium text-ink-muted">
                Scale
              </th>
              {TIERS.map((tier) => (
                <th
                  key={tier}
                  className="py-2 px-1.5 text-center font-mono text-[11px] font-medium text-ink-muted"
                  title={`Tier ${AMBIGUITY_TIERS[tier].numeral}: ${AMBIGUITY_TIERS[tier].name}`}
                >
                  {AMBIGUITY_TIERS[tier].numeral}
                </th>
              ))}
              {!compact && onPracticeScale && (
                <th className="py-2 pl-3 text-right text-xs font-medium text-ink-muted">
                  Focus
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-line-subtle">
            {ALL_SCALES.map((scale) => (
              <tr key={scale}>
                <td
                  className={`py-2.5 pr-3 font-medium text-ink-secondary whitespace-nowrap ${
                    compact ? 'text-[12px]' : 'text-sm'
                  }`}
                >
                  {compact
                    ? SCALE_META[scale].shortLabel
                    : SCALE_META[scale].label}
                </td>
                {TIERS.map((tier) => {
                  const cell = cellMap.get(`${scale}-${tier}`) ?? {
                    scale,
                    tier,
                    count: 0,
                    refinedCount: 0,
                    studyIds: [],
                  };
                  const isCurrent =
                    activeScale === scale && activeTier === tier;
                  const hasCompleted = cell.count > 0;
                  const hasRefined = cell.refinedCount > 0;

                  const content = (
                    <span
                      className={`inline-flex items-center justify-center rounded-md font-mono tabular-nums transition-colors ${
                        compact ? 'w-6 h-6 text-[11px]' : 'w-9 h-9 text-xs'
                      } ${
                        hasRefined
                          ? 'bg-accent-solid text-accent-fg ring-1 ring-ochre ring-offset-1 ring-offset-surface'
                          : hasCompleted
                            ? 'bg-accent-solid/85 text-accent-fg'
                            : isCurrent
                              ? 'border border-accent bg-accent-soft text-accent font-medium'
                              : 'border border-line-subtle bg-canvas text-ink-subtle'
                      }`}
                    >
                      {hasCompleted ? cell.count : isCurrent ? '·' : ''}
                    </span>
                  );

                  return (
                    <td key={tier} className="py-2 px-1 text-center">
                      {onSelectCell && hasCompleted ? (
                        <button
                          type="button"
                          onClick={() => onSelectCell(cell)}
                          aria-label={`Inspect ${cell.count} completed ${SCALE_META[scale].label} studies at Tier ${AMBIGUITY_TIERS[tier].numeral}`}
                          className="inline-flex items-center justify-center rounded-md"
                        >
                          {content}
                        </button>
                      ) : (
                        <span
                          aria-label={`${SCALE_META[scale].label} Tier ${AMBIGUITY_TIERS[tier].numeral}: ${cell.count} completed${hasRefined ? `, ${cell.refinedCount} refined` : ''}`}
                        >
                          {content}
                        </span>
                      )}
                    </td>
                  );
                })}
                {!compact && onPracticeScale && (
                  <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onPracticeScale(scale)}
                      className="text-xs font-medium text-accent hover:text-accent-hover underline underline-offset-4 decoration-accent-border hover:decoration-accent transition-colors rounded-sm"
                    >
                      Practice
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block w-2.5 h-2.5 rounded-[2px] border border-accent bg-accent-soft"
          />
          Active slot
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block w-2.5 h-2.5 rounded-[2px] bg-accent-solid/85"
          />
          Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block w-2.5 h-2.5 rounded-[2px] bg-accent-solid ring-1 ring-ochre ring-offset-1 ring-offset-surface"
          />
          Refined
        </span>
      </div>
    </div>
  );
}
