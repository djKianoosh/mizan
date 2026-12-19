import { NextRequest, NextResponse } from 'next/server';
import { AMBIGUITY_TIERS, SCALE_META } from '@/lib/curriculum';
import {
  extractApiErrorMessage,
  generateMentorJson,
  SCENARIO_RESPONSE_SCHEMA,
} from '@/lib/gemini';
import { AmbiguityTier, ScaleType, Scenario } from '@/lib/types';

interface ScenarioRequestBody {
  studyNumber?: number;
  scale?: ScaleType;
  ambiguityTier?: AmbiguityTier;
  recentTitles?: string[];
  recentSettings?: string[];
  triadSummary?: string;
}

const VALID_SCALES = new Set<ScaleType>([
  'intimate',
  'interpersonal',
  'organizational',
  'speculative',
]);

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ScenarioRequestBody;
    const studyNumber = Math.max(1, Number(body.studyNumber) || 2);
    const scale: ScaleType = VALID_SCALES.has(body.scale as ScaleType)
      ? (body.scale as ScaleType)
      : 'intimate';
    const rawTier = Number(body.ambiguityTier) || 1;
    const ambiguityTier = Math.max(1, Math.min(5, Math.round(rawTier))) as AmbiguityTier;

    const recentTitles = Array.isArray(body.recentTitles)
      ? body.recentTitles.slice(-8)
      : [];
    const recentSettings = Array.isArray(body.recentSettings)
      ? body.recentSettings.slice(-8)
      : [];

    const tierInfo = AMBIGUITY_TIERS[ambiguityTier];
    const scaleInfo = SCALE_META[scale];

    const prompt = [
      `Generate ONE new ambiguous training scenario for Study #${studyNumber}.`,
      `Target Scale: ${scaleInfo.label} (${scaleInfo.description})`,
      `Target Ambiguity Load: Tier ${tierInfo.numeral} — ${tierInfo.name} (${tierInfo.description})`,
      body.triadSummary ? `Learner Calibration Context: ${body.triadSummary}` : '',
      recentTitles.length > 0
        ? `Previously Covered Titles (DO NOT repeat these setups, professions, or themes): ${recentTitles.join('; ')}`
        : '',
      recentSettings.length > 0
        ? `Previously Covered Settings (vary geography, era, texture, and domain): ${recentSettings.join('; ')}`
        : '',
      '',
      'REQUIREMENTS:',
      '- Narrative must be 3 to 6 vivid, concise sentences with tactile detail and open edges.',
      '- Include real tension, uncertainty, or mixed signals appropriate to the Ambiguity Tier—never trivial, never melodramatic.',
      '- Multiple genuine positive angles must be discoverable (practical, relational, strategic, or inward), yet NEVER name or hint at them in the scenario.',
      '- For "speculative" scale, draw from historical turning points, folklore, maritime/craft guild eras, or restrained literary speculative fiction—grounded and plausible, never goofy sci-fi.',
      '- Close with one clean, unhurried invitation sentence asking the learner to name at least one genuine positive aspect and briefly explain why it holds up.',
    ]
      .filter(Boolean)
      .join('\n');

    const rawText = await generateMentorJson(prompt, SCENARIO_RESPONSE_SCHEMA);
    if (!rawText) {
      return NextResponse.json(
        { error: 'Unable to compose the next scenario. Please try again.' },
        { status: 502 }
      );
    }

    let parsed: {
      title?: string;
      setting?: string;
      narrative?: string;
      invitation?: string;
    };
    try {
      parsed = JSON.parse(rawText) as {
        title?: string;
        setting?: string;
        narrative?: string;
        invitation?: string;
      };
    } catch {
      return NextResponse.json(
        {
          error:
            'The mentor returned an unreadable response. Please try submitting again.',
        },
        { status: 502 }
      );
    }

    if (!parsed.narrative?.trim() || !parsed.title?.trim()) {
      return NextResponse.json(
        { error: 'The generated scenario was incomplete. Please try again.' },
        { status: 502 }
      );
    }

    const scenario: Scenario = {
      id: `study-${String(studyNumber).padStart(2, '0')}-${Date.now()}`,
      studyNumber,
      title: parsed.title.trim(),
      scale,
      ambiguityTier,
      setting: parsed.setting?.trim() || scaleInfo.label,
      narrative: parsed.narrative.trim(),
      invitation:
        parsed.invitation?.trim() ||
        'Name one genuine positive aspect or opening you notice here, and briefly explain why it holds up.',
    };

    return NextResponse.json({ scenario });
  } catch (err) {
    const { status, message } = extractApiErrorMessage(err);
    return NextResponse.json({ error: message }, { status });
  }
}
