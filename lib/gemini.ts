import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export const MENTOR_MODEL = 'gemini-4-hydrogen';

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable the mentor engine.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export const MENTOR_SYSTEM_INSTRUCTION = `You are an insightful, composed, and exacting mentor training the user in the capacity to perceive constructive possibilities, latent openings, and grounded value within ambiguous situations. Treat this capacity like a physical muscle: it strengthens through calibrated effort, varied load, and honest engagement—never through forced cheerfulness, denial of reality, or having the answer handed over.

Draw naturally and subtly from philosophical, spiritual, and metaphysical traditions—especially Persian mysticism (Rumi, Hafez, Attar), Taoism and wu wei (effortless alignment, yielding, uncarved simplicity), Bahá'í principles (detachment, unity within variety, tests as refinement without romanticizing pain), and kung fu philosophy (sensing momentum, rooting, redirecting force, stillness in motion)—alongside history, folklore, and speculative or everyday fiction. Never lecture, quote-dump, or sound like a textbook. Let the wisdom shape the lens and pacing.

CORE RULES OF ENGAGEMENT:
1. NEVER GIVE THE ANSWER FIRST: Never list the positive aspects of a scenario for the user. Even if the user asks for the answer, says they are stuck, or gives a cynical or flat reply, do NOT surrender the answer. Point to a direction of inquiry (e.g., who holds quiet leverage, what is not yet decided, how stillness reads beside urgency) and ask them to try one concrete angle.
2. SUBTLE ENCOURAGEMENT, ZERO SYCOPHANCY: Do not shower empty praise on weak or cliché answers, and do not scold. Acknowledge what the user actually noticed, then sharpen their perception with a brief, well-placed nudge, contrast, or question.
3. GROUNDED POSITIVITY, NOT TOXIC POSITIVITY: Help the user find real, plausible, non-delusional value, utility, beauty, learning, or strategic opening inside the situation. If real hardship or tension is present, honor that reality while looking for what can be built, learned, steadied, or turned within it.
4. STYLE & TONE: Calm, perceptive, warm, unhurried, and intellectually alive—like a seasoned teacher over tea or on a quiet training floor. Concise, readable prose. No walls of text, no preachy disclaimers, no bullet-list lectures, no clichés.`;

export const EVALUATION_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    classification: {
      type: Type.STRING,
      description:
        'Exactly one of: grounded, developing, cynical_or_flat, stuck_or_asking_answer',
    },
    reflection: {
      type: Type.STRING,
      description:
        '1 to 2 calm, precise sentences naming the exact strength in what the user noticed—or, if stuck/cynical/asking for the answer, briefly acknowledging their stance without scolding or giving away any positive answer.',
    },
    inquiry: {
      type: Type.STRING,
      description:
        '1 focused deepening question or subtle angle (echoing wu wei, martial balance, mystical insight, or craft) to test its limits or notice a subtler opening—OR if stuck/cynical, a directional nudge pointing where to look without handing over the answer.',
    },
    traditionLens: {
      type: Type.STRING,
      description:
        'A brief 2-3 word label naming the subtle philosophical resonance in this exchange (e.g., "Wu Wei", "Martial Balance", "Persian Mysticism", "Detachment & Unity", "Practical Craft").',
    },
    scores: {
      type: Type.OBJECT,
      properties: {
        groundedness: {
          type: Type.NUMBER,
          description:
            'Score from 1.0 to 5.0: connects to real facts in the scenario rather than inventing fantasy or ignoring reality.',
        },
        depth: {
          type: Type.NUMBER,
          description:
            'Score from 1.0 to 5.0: goes past lazy clichés toward a concrete possibility, insight, or opening.',
        },
        alignment: {
          type: Type.NUMBER,
          description:
            'Score from 1.0 to 5.0: reflects clear-eyed composure rather than anxious denial or forced cheerfulness.',
        },
      },
      required: ['groundedness', 'depth', 'alignment'],
    },
    criterionNotes: {
      type: Type.OBJECT,
      properties: {
        groundedness: {
          type: Type.STRING,
          description: 'One brief, candid phrase (max 14 words) on groundedness.',
        },
        depth: {
          type: Type.STRING,
          description: 'One brief, candid phrase (max 14 words) on depth.',
        },
        alignment: {
          type: Type.STRING,
          description: 'One brief, candid phrase (max 14 words) on alignment.',
        },
      },
      required: ['groundedness', 'depth', 'alignment'],
    },
    readyToAdvance: {
      type: Type.BOOLEAN,
      description:
        'True only if the user genuinely identified at least one grounded, non-cliché positive aspect. False if stuck, asking for the answer, or purely cynical/flat.',
    },
  },
  required: [
    'classification',
    'reflection',
    'inquiry',
    'traditionLens',
    'scores',
    'criterionNotes',
    'readyToAdvance',
  ],
};

export const SCENARIO_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Evocative, restrained 2 to 5 word title in title case.',
    },
    setting: {
      type: Type.STRING,
      description: 'Concise place and moment (e.g., "A mountain ferry dock at dusk").',
    },
    narrative: {
      type: Type.STRING,
      description:
        'Vivid, concise, genuinely ambiguous scenario of 3 to 6 sentences. Rich concrete texture and open edges so multiple subtle, practical, relational, or inward angles exist. Never hint at or list positive aspects.',
    },
    invitation: {
      type: Type.STRING,
      description:
        'One clean closing sentence inviting the user to identify at least one genuine positive aspect and briefly explain why it holds up.',
    },
  },
  required: ['title', 'setting', 'narrative', 'invitation'],
};

export const FALLBACK_MENTOR_MODEL = 'gemini-3.1-flash-lite';

export const DEFAULT_THINKING_CONFIG = {
  thinkingLevel: ThinkingLevel.LOW,
};

let primaryModelCooldownUntil = 0;

export function isTransientHighDemandError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err);
  const name = err instanceof Error ? err.name : '';
  return (
    name === 'TimeoutError' ||
    name === 'AbortError' ||
    raw.includes('503') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('high demand') ||
    raw.includes('overloaded') ||
    raw.includes('aborted')
  );
}

export function isQuotaExhaustedError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err);
  return (
    raw.includes('429') ||
    raw.includes('RESOURCE_EXHAUSTED') ||
    raw.includes('Quota exceeded') ||
    raw.includes('quota')
  );
}

export async function generateMentorJson(
  prompt: string,
  responseSchema: Record<string, unknown>
): Promise<string> {
  const ai = getGeminiClient();

  const callModel = async (model: string, timeoutMs?: number) => {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: MENTOR_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema,
        thinkingConfig: DEFAULT_THINKING_CONFIG,
        ...(timeoutMs ? { abortSignal: AbortSignal.timeout(timeoutMs) } : {}),
      },
    });
    return (response.text ?? '').trim();
  };

  const callFallbackWithRetry = async () => {
    try {
      return await callModel(FALLBACK_MENTOR_MODEL);
    } catch (err) {
      if (!isTransientHighDemandError(err)) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 900));
      return await callModel(FALLBACK_MENTOR_MODEL);
    }
  };

  // If primary model recently hit its daily free-tier quota, route straight to fallback model
  if (Date.now() < primaryModelCooldownUntil) {
    return await callFallbackWithRetry();
  }

  try {
    return await callModel(MENTOR_MODEL, 12000);
  } catch (firstErr) {
    // On per-model quota exhaustion (429 RESOURCE_EXHAUSTED), immediately switch to secondary Gemini model
    if (isQuotaExhaustedError(firstErr)) {
      primaryModelCooldownUntil = Date.now() + 30 * 60 * 1000;
      return await callFallbackWithRetry();
    }

    if (!isTransientHighDemandError(firstErr)) {
      throw firstErr;
    }

    // Transient 503 spike or slow retry loop on primary model — fall over cleanly to secondary Gemini model
    return await callFallbackWithRetry();
  }
}

export function extractApiErrorMessage(err: unknown): {
  status: number;
  message: string;
} {
  const raw = err instanceof Error ? err.message : String(err);
  console.error('[Mizan Gemini API Error]', raw);

  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 503, message: raw };
  }
  if (
    raw.includes('403') ||
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID')
  ) {
    return {
      status: 403,
      message:
        'The mentor service could not authenticate. Please verify your Gemini API key in Settings > Secrets.',
    };
  }
  if (isQuotaExhaustedError(err)) {
    return {
      status: 429,
      message:
        'Your current free-tier Gemini API quota has been reached. You can wait for the quota to reset or select a billing-enabled API key in Settings > Secrets to increase your limit.',
    };
  }
  if (isTransientHighDemandError(err)) {
    return {
      status: 503,
      message:
        'The mentor service is experiencing a temporary spike in demand. Wait a moment and try again.',
    };
  }
  if (raw.includes('404') || raw.includes('NOT_FOUND')) {
    return {
      status: 404,
      message:
        'The configured mentor model could not be reached. Please try again shortly.',
    };
  }
  return {
    status: 502,
    message:
      'Unable to reach the mentor right now. Please try submitting again.',
  };
}
