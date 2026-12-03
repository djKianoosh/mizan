import { AmbiguityTier, MasteryDegree, ScaleType, Scenario } from './types';

export const MENTOR_WELCOME =
  'Clear sight inside uncertain ground is a capacity built through patient, unhurried effort—never through forced optimism or borrowed answers. We will work through brief, ambiguous scenes together; your part is to look closely at what is actually there and name one grounded possibility that holds up under scrutiny.';

export const OPENING_SCENARIO: Scenario = {
  id: 'study-01-harbor-ledger',
  studyNumber: 1,
  title: 'The Unfinished Handover',
  scale: 'interpersonal',
  ambiguityTier: 1,
  setting: 'A quiet architectural studio, late Friday afternoon',
  narrative:
    'Your senior colleague, who has led the firm’s civic restoration work for nine years, announces with two weeks’ notice that she is relocating abroad. She leaves behind three half-drawn municipal bids, an unorganized cabinet of hand-annotated site photos, and a brief note asking you to chair Monday’s client review in her stead. Two junior drafters look visibly rattled as she packs her desk, while the managing partner simply says the studio will "find its rhythm by next week" and closes his door. The client on Monday is known for asking sharp questions about structural history you have not yet had time to memorize.',
  invitation:
    'Look closely at what stands in the room as it actually is. Name at least one genuine positive aspect or constructive opening here, and explain briefly why it holds up.',
};

export const SCALE_META: Record<
  ScaleType,
  { label: string; shortLabel: string; description: string }
> = {
  intimate: {
    label: 'Intimate',
    shortLabel: 'Intimate',
    description: 'Solitude, craft, inner hesitation, and quiet personal thresholds.',
  },
  interpersonal: {
    label: 'Interpersonal',
    shortLabel: 'Interpersonal',
    description: 'Unspoken tension, loyalty, rivalry, and turning points between people.',
  },
  organizational: {
    label: 'Organizational',
    shortLabel: 'Organizational',
    description: 'Institutions, governance, resource limits, and collective alignment.',
  },
  speculative: {
    label: 'Speculative & Historical',
    shortLabel: 'Speculative',
    description: 'Historical crossroads, folklore, and imagined worlds under pressure.',
  },
};

export const ALL_SCALES: ScaleType[] = [
  'intimate',
  'interpersonal',
  'organizational',
  'speculative',
];

export const AMBIGUITY_TIERS: Record<
  AmbiguityTier,
  { numeral: string; name: string; description: string }
> = {
  1: {
    numeral: 'I',
    name: 'Clear Ground',
    description: 'Visible handholds amid disruption; steady footing for warming up the eye.',
  },
  2: {
    numeral: 'II',
    name: 'Mixed Current',
    description: 'Competing incentives and partial information requiring careful distinction.',
  },
  3: {
    numeral: 'III',
    name: 'Crosswind',
    description: 'Real friction or loss where value exists only through deliberate reframing.',
  },
  4: {
    numeral: 'IV',
    name: 'Deep Fog',
    description: 'Constrained agency, high stakes, and subtle leverage hidden beneath noise.',
  },
  5: {
    numeral: 'V',
    name: 'Still Center',
    description: 'Paradoxical or stark thresholds demanding composure, restraint, and precision.',
  },
};

export const MASTERY_DEGREES: MasteryDegree[] = [
  {
    id: 'novice-observer',
    rank: 1,
    title: 'Novice Observer',
    epithet: 'First attention',
    description: 'Learning to pause before reacting and separate real facts from habit.',
    minStudies: 0,
    minRefined: 0,
    minAverageScore: 0,
    minScalesCovered: 0,
  },
  {
    id: 'steady-eye',
    rank: 2,
    title: 'Steady Eye',
    epithet: 'Grounded noticing',
    description: 'Consistently spots concrete possibilities without resorting to clichés.',
    minStudies: 3,
    minRefined: 1,
    minAverageScore: 3.2,
    minScalesCovered: 2,
  },
  {
    id: 'quiet-lever',
    rank: 3,
    title: 'Quiet Lever',
    epithet: 'Sensing momentum',
    description: 'Finds modest, durable leverage inside interpersonal and institutional friction.',
    minStudies: 6,
    minRefined: 2,
    minAverageScore: 3.7,
    minScalesCovered: 3,
  },
  {
    id: 'unmoved-center',
    rank: 4,
    title: 'Unmoved Center',
    epithet: 'Stillness in motion',
    description: 'Holds clear-eyed composure across all four scales, even in high ambiguity.',
    minStudies: 10,
    minRefined: 4,
    minAverageScore: 4.1,
    minScalesCovered: 4,
  },
  {
    id: 'clear-mirror',
    rank: 5,
    title: 'Clear Mirror',
    epithet: 'Effortless discernment',
    description: 'Perceives what is latent, what is unforced, and what endures without illusion.',
    minStudies: 15,
    minRefined: 6,
    minAverageScore: 4.4,
    minScalesCovered: 4,
  },
];

export const PHILOSOPHY_PILLARS = [
  {
    title: 'Persian Mysticism',
    tradition: 'Rumi, Hafez, Attar',
    summary:
      'Attending to the subtle hinge inside apparent constriction—seeing how a closed gate can redirect the traveler toward an truer road without romanticizing hardship.',
  },
  {
    title: 'Taoism & Wu Wei',
    tradition: 'Effortless alignment',
    summary:
      'Noticing where force is unnecessary, what has not yet hardened, and how yielding or uncarved simplicity opens space that urgency destroys.',
  },
  {
    title: 'Detachment & Unity in Variety',
    tradition: 'Bahá’í principles',
    summary:
      'Meeting tests as quiet refinement rather than spectacle—releasing ego-attachment so contrasting temperaments and constraints can be woven into coherence.',
  },
  {
    title: 'Martial Balance',
    tradition: 'Kung fu philosophy',
    summary:
      'Rooting before moving, sensing where momentum already travels, and redirecting an opponent’s or situation’s weight rather than colliding head-on.',
  },
];
