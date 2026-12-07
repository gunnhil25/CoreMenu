import type {
  PizzaDoughPreset,
  PizzaYeastType,
  RecipeIngredient,
  RecipeStep,
  YeastCalculationMode,
} from "@/lib/types";
import type { CreateRecipeInput } from "@/lib/store";
import { generateId } from "@/lib/utils";

export const YEAST_TYPES: readonly PizzaYeastType[] = [
  "CY",
  "ADY",
  "IDY",
  "SSD",
  "LSD",
] as const;

export interface YeastTypeMetadata {
  code: PizzaYeastType;
  shortName: string;
  fullName: string;
  description: string;
  factorVsCy: number;
  isSourdough: boolean;
  starterHydration: number;
}

export const YEAST_TYPE_META: Record<PizzaYeastType, YeastTypeMetadata> = {
  CY: {
    code: "CY",
    shortName: "Fresh (CY)",
    fullName: "Compressed Yeast",
    description: "Fresh cake baker's yeast (standard AVPN reference).",
    factorVsCy: 1.0,
    isSourdough: false,
    starterHydration: 0,
  },
  ADY: {
    code: "ADY",
    shortName: "Active Dry (ADY)",
    fullName: "Active Dry Yeast",
    description: "Granular dry yeast (~0.42× fresh weight); bloom in warm water.",
    factorVsCy: 0.42,
    isSourdough: false,
    starterHydration: 0,
  },
  IDY: {
    code: "IDY",
    shortName: "Instant Dry (IDY)",
    fullName: "Instant Dry Yeast",
    description: "Fine instant dry yeast (~0.33× fresh weight); mix directly into flour.",
    factorVsCy: 0.33,
    isSourdough: false,
    starterHydration: 0,
  },
  SSD: {
    code: "SSD",
    shortName: "Stiff Sourdough (SSD)",
    fullName: "Stiff SourDough (Pasta Madre)",
    description: "50% hydration stiff starter; deducts starter flour & water from totals.",
    factorVsCy: 75,
    isSourdough: true,
    starterHydration: 0.5,
  },
  LSD: {
    code: "LSD",
    shortName: "Liquid Sourdough (LSD)",
    fullName: "Liquid SourDough (LiCoLi)",
    description: "100% hydration liquid starter; deducts starter flour & water from totals.",
    factorVsCy: 65,
    isSourdough: true,
    starterHydration: 1.0,
  },
};

export const BUILT_IN_PIZZA_PRESETS: PizzaDoughPreset[] = [
  {
    id: "avpn-dop",
    name: "Official DOP Vera Pizza Napoletana (AVPN — Naples)",
    description:
      "Authentic Naples AVPN specification: 60% hydration, 3% sea salt, 0% oil, 250g balls, 8h room-temp proof.",
    doughBalls: 6,
    ballWeightG: 250,
    hydrationPct: 60,
    saltPct: 3.0,
    oilPct: 0,
    yeastType: "IDY",
    yeastMode: "fermentation",
    manualYeastPct: 0.06,
    rtHours: 8,
    rtTempC: 21,
    ctHours: 0,
    ctTempC: 4,
    residuePct: 0,
    isBuiltIn: true,
  },
  {
    id: "custom-neapolitan",
    name: "My Custom Neapolitan Recipe",
    description:
      "6 × 200g balls at 60% hydration, 3% salt, 2% EVOO for home oven / Ooni / Gozney.",
    doughBalls: 6,
    ballWeightG: 200,
    hydrationPct: 60,
    saltPct: 3.0,
    oilPct: 2.0,
    yeastType: "IDY",
    yeastMode: "fermentation",
    manualYeastPct: 0.08,
    rtHours: 6,
    rtTempC: 21,
    ctHours: 18,
    ctTempC: 4,
    residuePct: 0,
    isBuiltIn: true,
  },
  {
    id: "cold-ferment-24h",
    name: "24h Cold-Ferment Neapolitan",
    description:
      "Balanced 4h ambient + 20h cold bulk/ball ferment at 4°C for deeper flavour and easier stretching.",
    doughBalls: 6,
    ballWeightG: 220,
    hydrationPct: 62,
    saltPct: 2.8,
    oilPct: 0,
    yeastType: "IDY",
    yeastMode: "fermentation",
    manualYeastPct: 0.06,
    rtHours: 4,
    rtTempC: 21,
    ctHours: 20,
    ctTempC: 4,
    residuePct: 0,
    isBuiltIn: true,
  },
  {
    id: "canotto-68",
    name: "Contemporary Canotto (68% High Hydration)",
    description:
      "Airy, puffed cornicione at 68% hydration with strong W300+ Tipo 00 flour.",
    doughBalls: 6,
    ballWeightG: 260,
    hydrationPct: 68,
    saltPct: 2.8,
    oilPct: 0,
    yeastType: "IDY",
    yeastMode: "fermentation",
    manualYeastPct: 0.07,
    rtHours: 2,
    rtTempC: 21,
    ctHours: 22,
    ctTempC: 4,
    residuePct: 0,
    isBuiltIn: true,
  },
  {
    id: "sourdough-neapolitan",
    name: "Sourdough Neapolitan (Stiff / Liquid Starter)",
    description:
      "Naturally leavened Neapolitan dough with automatic starter flour & water deduction.",
    doughBalls: 6,
    ballWeightG: 250,
    hydrationPct: 62,
    saltPct: 2.8,
    oilPct: 0,
    yeastType: "SSD",
    yeastMode: "fermentation",
    manualYeastPct: 15,
    rtHours: 10,
    rtTempC: 22,
    ctHours: 0,
    ctTempC: 4,
    residuePct: 0,
    isBuiltIn: true,
  },
];

export interface PizzaDoughInput {
  doughBalls: number;
  ballWeightG: number;
  hydrationPct: number;
  saltPct: number;
  oilPct: number;
  yeastType: PizzaYeastType;
  yeastMode: YeastCalculationMode;
  manualYeastPct: number;
  rtHours: number;
  rtTempC: number;
  ctHours: number;
  ctTempC: number;
  residuePct?: number;
}

export interface AvpnComplianceResult {
  isCompliant: boolean;
  reasons: string[];
}

export interface PizzaDoughResult {
  doughBalls: number;
  ballWeightG: number;
  targetDoughG: number;
  scaledDoughG: number;
  residuePct: number;
  hydrationPct: number;
  saltPct: number;
  oilPct: number;
  yeastType: PizzaYeastType;
  yeastMode: YeastCalculationMode;
  effectiveYeastPct: number;
  compressedYeastPctEquivalent: number;
  isSourdough: boolean;
  totalFlourG: number;
  totalWaterG: number;
  starterFlourG: number;
  starterWaterG: number;
  flourG: number;
  waterG: number;
  saltG: number;
  oilG: number;
  yeastG: number;
  yeastMg: number;
  totalHours: number;
  recommendedFlourW: string;
  avpnCompliance: AvpnComplianceResult;
  perBall: {
    flourG: number;
    waterG: number;
    saltG: number;
    oilG: number;
    yeastG: number;
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function round1(val: number): number {
  return Math.round((val + Number.EPSILON) * 10) / 10;
}

function round2(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

function round3(val: number): number {
  return Math.round((val + Number.EPSILON) * 1000) / 1000;
}

/**
 * Estimates Compressed Yeast (CY) baker's % from ambient + cold fermentation schedule,
 * hydration, salt, and oil (modeled after standard Neapolitan PizzApp kinetics).
 */
export function calculateCompressedYeastPctFromFermentation(params: {
  rtHours: number;
  rtTempC: number;
  ctHours: number;
  ctTempC: number;
  hydrationPct: number;
  saltPct: number;
  oilPct: number;
}): number {
  const rtHours = Math.max(0, Number.isFinite(params.rtHours) ? params.rtHours : 0);
  const rtTempC = clamp(Number.isFinite(params.rtTempC) ? params.rtTempC : 21, 5, 38);
  const ctHours = Math.max(0, Number.isFinite(params.ctHours) ? params.ctHours : 0);
  const ctTempC = clamp(Number.isFinite(params.ctTempC) ? params.ctTempC : 4, 1, 18);
  const hydrationPct = clamp(Number.isFinite(params.hydrationPct) ? params.hydrationPct : 60, 45, 95);
  const saltPct = clamp(Number.isFinite(params.saltPct) ? params.saltPct : 3, 0, 6);
  const oilPct = clamp(Number.isFinite(params.oilPct) ? params.oilPct : 0, 0, 20);

  const rtRate = Math.pow(2, (rtTempC - 20) / 7.5);
  const ctRate =
    ctHours > 0
      ? (ctTempC <= 10 ? 0.85 : 1.0) * Math.pow(2, (ctTempC - 20) / 7.5)
      : 0;
  const effectiveHours = Math.max(
    0.5,
    rtHours * rtRate + Math.max(0, ctHours - 0.5) * ctRate
  );

  const hydrationFactor = Math.max(0.6, 1 + 0.015 * (hydrationPct - 60));
  const saltFactor = Math.max(0.6, 1 + 0.18 * (saltPct - 2.5));
  const oilFactor = Math.max(1.0, 1 + 0.04 * oilPct);

  const cyPct = (1.4 * saltFactor * oilFactor) / (hydrationFactor * effectiveHours);
  return clamp(cyPct, 0.005, 5.0);
}

/**
 * Evaluates whether inputs conform to official AVPN Vera Pizza Napoletana DOP rules.
 */
export function evaluateAvpnCompliance(input: {
  ballWeightG: number;
  hydrationPct: number;
  saltPct: number;
  oilPct: number;
  rtHours: number;
  ctHours: number;
}): AvpnComplianceResult {
  const reasons: string[] = [];

  if (input.hydrationPct < 55.5 || input.hydrationPct > 62.5) {
    reasons.push("Hydration must be 55.5%–62.5%");
  }
  if (input.saltPct < 2.5 || input.saltPct > 3.0) {
    reasons.push("Salt must be 2.5%–3.0%");
  }
  if (input.oilPct > 0) {
    reasons.push("Oil must be 0% for strict AVPN DOP");
  }
  if (input.ballWeightG < 200 || input.ballWeightG > 280) {
    reasons.push("Ball weight must be 200–280 g");
  }
  if (input.rtHours + input.ctHours < 8) {
    reasons.push("Total fermentation should be ≥ 8 hours");
  }

  return {
    isCompliant: reasons.length === 0,
    reasons,
  };
}

/**
 * Computes ingredient weights (g and mg) for a Neapolitan pizza dough batch.
 */
export function calculatePizzaDough(input: PizzaDoughInput): PizzaDoughResult {
  const doughBalls = clamp(
    Math.round(Number.isFinite(input.doughBalls) ? input.doughBalls : 6),
    1,
    100
  );
  const ballWeightG = clamp(
    Number.isFinite(input.ballWeightG) ? input.ballWeightG : 250,
    50,
    1000
  );
  const hydrationPct = clamp(
    Number.isFinite(input.hydrationPct) ? input.hydrationPct : 60,
    45,
    95
  );
  const saltPct = clamp(Number.isFinite(input.saltPct) ? input.saltPct : 3, 0, 6);
  const oilPct = clamp(Number.isFinite(input.oilPct) ? input.oilPct : 0, 0, 20);
  const residuePct = clamp(
    Number.isFinite(input.residuePct) ? (input.residuePct as number) : 0,
    0,
    15
  );
  const yeastType: PizzaYeastType = YEAST_TYPE_META[input.yeastType]
    ? input.yeastType
    : "IDY";
  const yeastMeta = YEAST_TYPE_META[yeastType];
  const yeastMode: YeastCalculationMode =
    input.yeastMode === "manual_pct" ? "manual_pct" : "fermentation";

  const rtHours = Math.max(0, Number.isFinite(input.rtHours) ? input.rtHours : 8);
  const rtTempC = clamp(Number.isFinite(input.rtTempC) ? input.rtTempC : 21, 5, 38);
  const ctHours = Math.max(0, Number.isFinite(input.ctHours) ? input.ctHours : 0);
  const ctTempC = clamp(Number.isFinite(input.ctTempC) ? input.ctTempC : 4, 1, 18);

  const autoCyPct = calculateCompressedYeastPctFromFermentation({
    rtHours,
    rtTempC,
    ctHours,
    ctTempC,
    hydrationPct,
    saltPct,
    oilPct,
  });

  const effectiveYeastPct =
    yeastMode === "manual_pct"
      ? clamp(Number.isFinite(input.manualYeastPct) ? input.manualYeastPct : 0.1, 0, 50)
      : yeastMeta.isSourdough
      ? clamp(autoCyPct * yeastMeta.factorVsCy, 3, 35)
      : autoCyPct * yeastMeta.factorVsCy;

  const compressedYeastPctEquivalent =
    yeastMode === "manual_pct"
      ? effectiveYeastPct / yeastMeta.factorVsCy
      : autoCyPct;

  const targetDoughG = round1(doughBalls * ballWeightG);
  const scaledDoughG = round1(targetDoughG * (1 + residuePct / 100));

  let totalFlourG = 0;
  let totalWaterG = 0;
  let starterFlourG = 0;
  let starterWaterG = 0;
  let flourG = 0;
  let waterG = 0;
  let saltG = 0;
  let oilG = 0;
  let yeastG = 0;

  if (yeastMeta.isSourdough) {
    const baseRatio = 1 + hydrationPct / 100 + saltPct / 100 + oilPct / 100;
    totalFlourG = scaledDoughG / baseRatio;
    totalWaterG = totalFlourG * (hydrationPct / 100);
    const rawStarterG = totalFlourG * (effectiveYeastPct / 100);
    starterFlourG = Math.min(totalFlourG, rawStarterG / (1 + yeastMeta.starterHydration));
    starterWaterG = Math.min(totalWaterG, starterFlourG * yeastMeta.starterHydration);
    yeastG = starterFlourG + starterWaterG;
    flourG = Math.max(0, totalFlourG - starterFlourG);
    waterG = Math.max(0, totalWaterG - starterWaterG);
    saltG = totalFlourG * (saltPct / 100);
    oilG = totalFlourG * (oilPct / 100);
  } else {
    const totalRatio =
      1 +
      hydrationPct / 100 +
      saltPct / 100 +
      oilPct / 100 +
      effectiveYeastPct / 100;
    totalFlourG = scaledDoughG / totalRatio;
    totalWaterG = totalFlourG * (hydrationPct / 100);
    flourG = totalFlourG;
    waterG = totalWaterG;
    saltG = totalFlourG * (saltPct / 100);
    oilG = totalFlourG * (oilPct / 100);
    yeastG = totalFlourG * (effectiveYeastPct / 100);
  }

  const totalHours = round1(rtHours + ctHours);
  const recommendedFlourW =
    totalHours <= 10
      ? "W220–W260 (Tipo 00, 11–11.5% protein)"
      : totalHours <= 24
      ? "W260–W300 (Tipo 00, 12–12.5% protein)"
      : "W300–W340 (Strong Tipo 00 / Manitoba, 13–14% protein)";

  const avpnCompliance = evaluateAvpnCompliance({
    ballWeightG,
    hydrationPct,
    saltPct,
    oilPct,
    rtHours,
    ctHours,
  });

  const roundedYeastG = yeastG < 10 ? round2(yeastG) : round1(yeastG);
  const yeastMg = Math.round(roundedYeastG * 1000);

  return {
    doughBalls,
    ballWeightG: round1(ballWeightG),
    targetDoughG,
    scaledDoughG,
    residuePct,
    hydrationPct: round1(hydrationPct),
    saltPct: round2(saltPct),
    oilPct: round2(oilPct),
    yeastType,
    yeastMode,
    effectiveYeastPct: round3(effectiveYeastPct),
    compressedYeastPctEquivalent: round3(compressedYeastPctEquivalent),
    isSourdough: yeastMeta.isSourdough,
    totalFlourG: round1(totalFlourG),
    totalWaterG: round1(totalWaterG),
    starterFlourG: round1(starterFlourG),
    starterWaterG: round1(starterWaterG),
    flourG: round1(flourG),
    waterG: round1(waterG),
    saltG: round1(saltG),
    oilG: round1(oilG),
    yeastG: roundedYeastG,
    yeastMg,
    totalHours,
    recommendedFlourW,
    avpnCompliance,
    perBall: {
      flourG: round1(flourG / doughBalls),
      waterG: round1(waterG / doughBalls),
      saltG: round2(saltG / doughBalls),
      oilG: round2(oilG / doughBalls),
      yeastG: round3(yeastG / doughBalls),
    },
  };
}

export function formatYeastWeight(
  yeastG: number,
  unitMode: "auto" | "g" | "mg"
): string {
  const mg = Math.round(yeastG * 1000);
  if (unitMode === "mg") {
    return `${mg.toLocaleString("en-AU")} mg`;
  }
  const gText = `${yeastG >= 10 ? yeastG.toFixed(1) : yeastG.toFixed(2)} g`;
  if (unitMode === "g") {
    return gText;
  }
  // Auto mode: show both g and mg for precision on small yeast amounts
  if (mg < 10000) {
    return `${gText} (${mg.toLocaleString("en-AU")} mg)`;
  }
  return gText;
}

/**
 * Converts a calculated Neapolitan dough batch into a CoreMenu Recipe Book payload
 * complete with ingredients and Cook Mode fermentation timers.
 */
export function buildRecipeInputFromPizzaDough(params: {
  title: string;
  doughInput: PizzaDoughInput;
  result: PizzaDoughResult;
}): Omit<CreateRecipeInput, "createdByUserId"> {
  const { title, doughInput, result } = params;
  const yeastMeta = YEAST_TYPE_META[result.yeastType];

  const ingredients: RecipeIngredient[] = [
    {
      id: generateId(),
      name: "Tipo 00 Pizza Flour",
      quantity: result.flourG,
      unit: "g",
      prepNote: result.recommendedFlourW,
      aisle: "Pantry & Dry Goods",
      isStaple: true,
    },
    {
      id: generateId(),
      name: "Water",
      quantity: result.waterG,
      unit: "g",
      prepNote: `${result.hydrationPct}% total hydration`,
      aisle: "Beverages",
      isStaple: true,
    },
    {
      id: generateId(),
      name: "Fine Sea Salt",
      quantity: result.saltG,
      unit: "g",
      prepNote: `${result.saltPct}% baker's percentage`,
      aisle: "Spices & Condiments",
      isStaple: true,
    },
    {
      id: generateId(),
      name: `${yeastMeta.fullName} (${yeastMeta.code})`,
      quantity: result.yeastG,
      unit: "g",
      prepNote: `${result.yeastMg} mg (${result.effectiveYeastPct}%)`,
      aisle: "Bakery",
      isStaple: true,
    },
  ];

  if (result.oilG > 0) {
    ingredients.push({
      id: generateId(),
      name: "Extra Virgin Olive Oil",
      quantity: result.oilG,
      unit: "g",
      prepNote: `${result.oilPct}% baker's percentage`,
      aisle: "Spices & Condiments",
      isStaple: true,
    });
  }

  const steps: RecipeStep[] = [
    {
      id: generateId(),
      section: "Mixing",
      instruction: `Dissolve ${result.saltG} g sea salt in ${result.waterG} g water. Add ${yeastMeta.fullName} (${result.yeastG} g / ${result.yeastMg} mg), gradually incorporate ${result.flourG} g Tipo 00 flour${result.oilG > 0 ? `, then fold in ${result.oilG} g extra virgin olive oil` : ""}, and knead until smooth (10–15 min).`,
      timerMinutes: 15,
    },
    {
      id: generateId(),
      section: "Bulk Ferment",
      instruction: `Cover dough and rest at room temperature (${doughInput.rtTempC}°C).`,
      timerMinutes: doughInput.rtHours > 0 ? Math.max(15, Math.round(doughInput.rtHours * 30)) : 30,
    },
  ];

  if (doughInput.ctHours > 0) {
    steps.push({
      id: generateId(),
      section: "Cold Retard",
      instruction: `Transfer covered dough to fridge at ${doughInput.ctTempC}°C for ${doughInput.ctHours} hours.`,
      timerMinutes: null,
    });
  }

  steps.push(
    {
      id: generateId(),
      section: "Balling & Proof",
      instruction: `Divide into ${result.doughBalls} × ${result.ballWeightG} g tight dough balls and proof covered at ${doughInput.rtTempC}°C until relaxed and airy.`,
      timerMinutes: 120,
    },
    {
      id: generateId(),
      section: "Bake",
      instruction: `Stretch gently from center outward, top lightly, and bake at 430–485°C for 60–90 seconds (or max home oven with pizza steel/stone).`,
      timerMinutes: 2,
    }
  );

  const flourCalories = result.totalFlourG * 3.55;
  const oilCalories = result.oilG * 8.84;
  const caloriesPerBall = Math.round((flourCalories + oilCalories) / result.doughBalls);
  const proteinPerBall = round1((result.totalFlourG * 0.12) / result.doughBalls);
  const carbsPerBall = round1((result.totalFlourG * 0.74) / result.doughBalls);
  const fatPerBall = round1(((result.totalFlourG * 0.012) + result.oilG) / result.doughBalls);

  return {
    title: title.trim() || `Neapolitan Pizza Dough (${result.doughBalls} × ${result.ballWeightG}g)`,
    description: `${result.hydrationPct}% hydration • ${result.saltPct}% salt • ${result.oilPct}% oil • ${yeastMeta.fullName} (${result.yeastG} g / ${result.yeastMg} mg)`,
    mealType: "dinner",
    cuisine: "Italian",
    difficulty: "medium",
    prepTimeMin: 25,
    cookTimeMin: 10,
    servings: result.doughBalls,
    tags: [
      "Pizza",
      "Neapolitan",
      result.avpnCompliance.isCompliant ? "AVPN DOP" : "Custom Dough",
      yeastMeta.code,
    ],
    ingredients,
    steps,
    caloriesPerServing: caloriesPerBall,
    proteinPerServing: proteinPerBall,
    carbsPerServing: carbsPerBall,
    fatPerServing: fatPerBall,
    estimatedCostPerServing: 1.5,
    notes: `Target batch: ${result.doughBalls} balls × ${result.ballWeightG} g (${result.targetDoughG} g total). Total RT ${doughInput.rtHours}h @ ${doughInput.rtTempC}°C${doughInput.ctHours > 0 ? ` + CT ${doughInput.ctHours}h @ ${doughInput.ctTempC}°C` : ""}.`,
  };
}
