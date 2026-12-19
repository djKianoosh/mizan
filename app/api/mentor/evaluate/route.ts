import { NextRequest, NextResponse } from 'next/server';
import {
  EVALUATION_RESPONSE_SCHEMA,
  extractApiErrorMessage,
  generateMentorJson,
} from '@/lib/gemini';
import { normalizeScores, validateObservationInput } from '@/lib/progression';
import {
  DialogueEntry,
  EvaluationPayload,
  ReplyClassification,
  Scenario,
} from '@/lib/types';

interface EvaluateRequestBody {
  scenario?: Scenario;
  dialogue?: DialogueEntry[];
  userText?: string;
  isHintRequest?: boolean;
  studiesCompleted?: number;
}

const VALID_CLASSIFICATIONS = new Set<ReplyClassification>([
  'grounded',
  'developing',
  'cynical_or_flat',
  'stuck_or_asking_answer',
]);

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as EvaluateRequestBody;
    const scenario = body.scenario;

    if (!scenario || !scenario.narrative || !scenario.title) {
      return NextResponse.json(
        { error: 'A valid active scenario is required.' },
        { status: 400 }
      );
    }

    const isHintRequest = Boolean(body.isHintRequest);
    const userText = (body.userText ?? '').trim();

    if (!isHintRequest) {
      const validation = validateObservationInput(userText);
      if (!validation.valid) {
        return NextResponse.json(
          { error: validation.error ?? 'Invalid observation.' },
          { status: 400 }
        );
      }
    }

    const priorDialogue = Array.isArray(body.dialogue)
      ? body.dialogue.slice(-20)
      : [];
    const clip = (val: unknown, max = 2500) =>
      typeof val === 'string' ? val.slice(0, max) : '';
    const transcript = priorDialogue
      .map((entry) => {
        if (entry.role === 'user') {
          return `LEARNER (${entry.kind}): ${clip(entry.text)}`;
        }
        const inquiry = entry.inquiry ? ` ${clip(entry.inquiry)}` : '';
        return `MENTOR: ${clip(entry.text)}${inquiry}`;
      })
      .join('\n');

    const prompt = [
      `ACTIVE SCENARIO (Study ${scenario.studyNumber}, Scale: ${scenario.scale}, Ambiguity Tier: ${scenario.ambiguityTier}/5):`,
      `Title: ${scenario.title}`,
      `Setting: ${scenario.setting}`,
      `Narrative: ${scenario.narrative}`,
      '',
      transcript ? `EXCHANGE SO FAR ON THIS SCENARIO:\n${transcript}\n` : '',
      isHintRequest
        ? `LEARNER ACTION: The learner requested a gentle direction because they feel stuck on this scenario.
Remember: NEVER give the positive aspect or answer. Lower friction slightly by pointing to ONE direction of inquiry (e.g., who holds quiet leverage, what is not yet settled, what stillness reveals beside urgency) and ask them to attempt one concrete angle. Set classification to "stuck_or_asking_answer", readyToAdvance to false, and neutral baseline scores (2.5 across axes).`
        : `LEARNER SUBMISSION: "${userText}"

Evaluate silently against Groundedness (1-5), Depth (1-5), and Alignment (1-5).
- If the learner gave a genuine grounded positive angle (even a modest one), set readyToAdvance to true (classification "grounded" or "developing"), name the exact strength in 1-2 sentences without sycophancy, and offer 1 focused deepening question or subtle angle.
- If the learner asked for the answer, said "I don't know / nothing good here", or gave a purely cynical/flat or empty cliché reply without spotting real grounded value, set readyToAdvance to false (classification "cynical_or_flat" or "stuck_or_asking_answer"), do NOT scold and do NOT surrender the answer; gently redirect their attention to a concrete direction of inquiry and invite one attempt.
- Keep reflection to 1-2 crisp sentences and inquiry to 1 focused sentence.`,
    ].join('\n');

    const rawText = await generateMentorJson(prompt, EVALUATION_RESPONSE_SCHEMA);
    if (!rawText) {
      return NextResponse.json(
        { error: 'The mentor returned an empty response. Please try again.' },
        { status: 502 }
      );
    }

    let parsed: Partial<EvaluationPayload>;
    try {
      parsed = JSON.parse(rawText) as Partial<EvaluationPayload>;
    } catch {
      return NextResponse.json(
        {
          error:
            'The mentor returned an unreadable response. Please try submitting again.',
        },
        { status: 502 }
      );
    }
    const classification: ReplyClassification = VALID_CLASSIFICATIONS.has(
      parsed.classification as ReplyClassification
    )
      ? (parsed.classification as ReplyClassification)
      : isHintRequest
        ? 'stuck_or_asking_answer'
        : 'developing';

    const payload: EvaluationPayload = {
      classification,
      reflection:
        parsed.reflection?.trim() ||
        'Pause with the concrete details already present in the scene.',
      inquiry:
        parsed.inquiry?.trim() ||
        'What element in this room remains undecided, and how might a calm observer work with it?',
      traditionLens: parsed.traditionLens?.trim() || 'Practical Craft',
      scores: normalizeScores(parsed.scores ?? {}),
      criterionNotes: {
        groundedness:
          parsed.criterionNotes?.groundedness?.trim() ||
          'Anchored in observable details.',
        depth:
          parsed.criterionNotes?.depth?.trim() ||
          'Moves beyond surface reactions.',
        alignment:
          parsed.criterionNotes?.alignment?.trim() ||
          'Balanced posture without denial.',
      },
      readyToAdvance: isHintRequest ? false : Boolean(parsed.readyToAdvance),
    };

    return NextResponse.json(payload);
  } catch (err) {
    const { status, message } = extractApiErrorMessage(err);
    return NextResponse.json({ error: message }, { status });
  }
}
