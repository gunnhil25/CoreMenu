"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  ChefHat,
  Copy,
  Flame,
  Info,
  Minus,
  Pizza,
  Plus,
  RotateCcw,
  Save,
  Scale,
  Thermometer,
  Trash2,
} from "lucide-react";
import {
  deleteCustomPizzaPresetAction,
  saveCustomPizzaPresetAction,
  savePizzaDoughAsRecipeAction,
} from "@/actions/pizza";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BUILT_IN_PIZZA_PRESETS,
  calculatePizzaDough,
  formatYeastWeight,
  YEAST_TYPE_META,
  YEAST_TYPES,
  type PizzaDoughInput,
} from "@/lib/pizza-dough";
import type { PizzaDoughPreset, PizzaYeastType, YeastCalculationMode } from "@/lib/types";
import { cn } from "@/lib/utils";

const LOCAL_PRESETS_KEY = "coremenu-pizza-presets-v1";

const SELECT_CLS =
  "w-full h-9 rounded-lg border border-input bg-background text-foreground px-3 text-xs font-medium shadow-sm focus:outline-none focus:ring-1 focus:ring-ring";

function toDoughInput(preset: PizzaDoughPreset): PizzaDoughInput {
  return {
    doughBalls: preset.doughBalls,
    ballWeightG: preset.ballWeightG,
    hydrationPct: preset.hydrationPct,
    saltPct: preset.saltPct,
    oilPct: preset.oilPct,
    yeastType: preset.yeastType,
    yeastMode: preset.yeastMode,
    manualYeastPct: preset.manualYeastPct,
    rtHours: preset.rtHours,
    rtTempC: preset.rtTempC,
    ctHours: preset.ctHours,
    ctTempC: preset.ctTempC,
    residuePct: preset.residuePct,
  };
}

export function PizzaDoughView({
  initialCustomPresets,
}: {
  initialCustomPresets: PizzaDoughPreset[];
}) {
  const [isPending, startTransition] = useTransition();
  const [customPresets, setCustomPresets] = useState<PizzaDoughPreset[]>(initialCustomPresets);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("avpn-dop");

  const defaultPreset = BUILT_IN_PIZZA_PRESETS[0];
  const [doughBalls, setDoughBalls] = useState<string>(String(defaultPreset.doughBalls));
  const [ballWeightG, setBallWeightG] = useState<string>(String(defaultPreset.ballWeightG));
  const [hydrationPct, setHydrationPct] = useState<string>(String(defaultPreset.hydrationPct));
  const [saltPct, setSaltPct] = useState<string>(String(defaultPreset.saltPct));
  const [oilPct, setOilPct] = useState<string>(String(defaultPreset.oilPct));
  const [yeastType, setYeastType] = useState<PizzaYeastType>(defaultPreset.yeastType);
  const [yeastMode, setYeastMode] = useState<YeastCalculationMode>(defaultPreset.yeastMode);
  const [manualYeastPct, setManualYeastPct] = useState<string>(
    String(defaultPreset.manualYeastPct)
  );
  const [rtHours, setRtHours] = useState<string>(String(defaultPreset.rtHours));
  const [rtTempC, setRtTempC] = useState<string>(String(defaultPreset.rtTempC));
  const [ctHours, setCtHours] = useState<string>(String(defaultPreset.ctHours));
  const [ctTempC, setCtTempC] = useState<string>(String(defaultPreset.ctTempC));
  const [residuePct, setResiduePct] = useState<string>(String(defaultPreset.residuePct));

  const [yeastUnitMode, setYeastUnitMode] = useState<"auto" | "g" | "mg">("auto");
  const [presetNameInput, setPresetNameInput] = useState("");
  const [recipeTitleInput, setRecipeTitleInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
    recipeId?: string;
  } | null>(null);

  useEffect(() => {
    try {
      if (initialCustomPresets.length > 0) {
        window.localStorage.setItem(LOCAL_PRESETS_KEY, JSON.stringify(initialCustomPresets));
      } else {
        const cached = window.localStorage.getItem(LOCAL_PRESETS_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as PizzaDoughPreset[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCustomPresets(parsed);
          }
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [initialCustomPresets]);

  const allPresets = useMemo(
    () => [...BUILT_IN_PIZZA_PRESETS, ...customPresets],
    [customPresets]
  );

  const applyPreset = (preset: PizzaDoughPreset) => {
    const inp = toDoughInput(preset);
    setSelectedPresetId(preset.id);
    setDoughBalls(String(inp.doughBalls));
    setBallWeightG(String(inp.ballWeightG));
    setHydrationPct(String(inp.hydrationPct));
    setSaltPct(String(inp.saltPct));
    setOilPct(String(inp.oilPct));
    setYeastType(inp.yeastType);
    setYeastMode(inp.yeastMode);
    setManualYeastPct(String(inp.manualYeastPct));
    setRtHours(String(inp.rtHours));
    setRtTempC(String(inp.rtTempC));
    setCtHours(String(inp.ctHours));
    setCtTempC(String(inp.ctTempC));
    setResiduePct(String(inp.residuePct ?? 0));
    setFeedback(null);
  };

  const doughInput: PizzaDoughInput = useMemo(
    () => ({
      doughBalls: parseInt(doughBalls, 10) || 1,
      ballWeightG: parseFloat(ballWeightG) || 200,
      hydrationPct: parseFloat(hydrationPct) || 60,
      saltPct: Number.isFinite(parseFloat(saltPct)) ? parseFloat(saltPct) : 0,
      oilPct: Number.isFinite(parseFloat(oilPct)) ? parseFloat(oilPct) : 0,
      yeastType,
      yeastMode,
      manualYeastPct: Number.isFinite(parseFloat(manualYeastPct))
        ? parseFloat(manualYeastPct)
        : 0.1,
      rtHours: Number.isFinite(parseFloat(rtHours)) ? parseFloat(rtHours) : 0,
      rtTempC: Number.isFinite(parseFloat(rtTempC)) ? parseFloat(rtTempC) : 21,
      ctHours: Number.isFinite(parseFloat(ctHours)) ? parseFloat(ctHours) : 0,
      ctTempC: Number.isFinite(parseFloat(ctTempC)) ? parseFloat(ctTempC) : 4,
      residuePct: Number.isFinite(parseFloat(residuePct)) ? parseFloat(residuePct) : 0,
    }),
    [
      doughBalls,
      ballWeightG,
      hydrationPct,
      saltPct,
      oilPct,
      yeastType,
      yeastMode,
      manualYeastPct,
      rtHours,
      rtTempC,
      ctHours,
      ctTempC,
      residuePct,
    ]
  );

  const result = useMemo(() => calculatePizzaDough(doughInput), [doughInput]);
  const yeastMeta = YEAST_TYPE_META[result.yeastType];
  const activePreset = allPresets.find((p) => p.id === selectedPresetId);

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const trimmed = presetNameInput.trim();
    if (trimmed.length < 2) {
      setFeedback({ type: "error", text: "Enter a preset name (at least 2 characters)." });
      return;
    }

    startTransition(async () => {
      const res = await saveCustomPizzaPresetAction({
        name: trimmed,
        ...doughInput,
        residuePct: doughInput.residuePct ?? 0,
      });
      if (res.success && res.presets) {
        setCustomPresets(res.presets);
        if (res.preset) setSelectedPresetId(res.preset.id);
        setPresetNameInput("");
        try {
          window.localStorage.setItem(LOCAL_PRESETS_KEY, JSON.stringify(res.presets));
        } catch {
          // ignore
        }
        setFeedback({ type: "success", text: `Saved custom preset "${trimmed}".` });
      } else {
        setFeedback({ type: "error", text: res.error || "Failed to save preset." });
      }
    });
  };

  const handleDeletePreset = (id: string, name: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteCustomPizzaPresetAction(id);
      if (res.success && res.presets) {
        setCustomPresets(res.presets);
        if (selectedPresetId === id) {
          applyPreset(BUILT_IN_PIZZA_PRESETS[0]);
        }
        try {
          window.localStorage.setItem(LOCAL_PRESETS_KEY, JSON.stringify(res.presets));
        } catch {
          // ignore
        }
        setFeedback({ type: "success", text: `Deleted preset "${name}".` });
      } else {
        setFeedback({ type: "error", text: res.error || "Failed to delete preset." });
      }
    });
  };

  const handleSaveAsRecipe = () => {
    setFeedback(null);
    startTransition(async () => {
      const res = await savePizzaDoughAsRecipeAction({
        title: recipeTitleInput.trim() || undefined,
        doughInput,
      });
      if (res.success && res.recipe) {
        setRecipeTitleInput("");
        setFeedback({
          type: "success",
          text: `Saved "${res.recipe.title}" to your Recipe Book!`,
          recipeId: res.recipe.id,
        });
      } else {
        setFeedback({ type: "error", text: res.error || "Failed to save recipe." });
      }
    });
  };

  const handleCopyFormula = async () => {
    const lines = [
      `Neapolitan Pizza Dough (${result.doughBalls} × ${result.ballWeightG} g = ${result.targetDoughG} g)`,
      `Style: ${activePreset?.name || "Custom"} | Hydration: ${result.hydrationPct}% | Salt: ${result.saltPct}% | Oil: ${result.oilPct}%`,
      `Flour: ${result.flourG} g`,
      `Water: ${result.waterG} g`,
      `Salt: ${result.saltG} g`,
      `${yeastMeta.fullName} (${yeastMeta.code}): ${formatYeastWeight(result.yeastG, "auto")}`,
      ...(result.oilG > 0 ? [`Olive Oil: ${result.oilG} g`] : []),
      ...(result.isSourdough
        ? [
            `(Includes starter: ${result.starterFlourG} g flour + ${result.starterWaterG} g water; Total flour ${result.totalFlourG} g / water ${result.totalWaterG} g)`,
          ]
        : []),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setFeedback({ type: "error", text: "Clipboard unavailable in this browser context." });
    }
  };

  const stepBalls = (delta: number) => {
    const next = Math.min(100, Math.max(1, (parseInt(doughBalls, 10) || 1) + delta));
    setDoughBalls(String(next));
  };

  const stepBallWeight = (delta: number) => {
    const next = Math.min(1000, Math.max(50, (parseFloat(ballWeightG) || 200) + delta));
    setBallWeightG(String(next));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <Pizza className="h-7 w-7 text-primary shrink-0" />
            Neapolitan Pizza Dough Calculator
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Official AVPN DOP Naples &amp; custom baker&apos;s percentage calculator with CY / ADY / IDY / SSD / LSD yeast scaling
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => applyPreset(BUILT_IN_PIZZA_PRESETS[0])}
          className="gap-1.5 self-start sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset to AVPN DOP
        </Button>
      </div>

      {feedback && (
        <div
          className={cn(
            "p-3.5 rounded-lg border text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2",
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
              : "bg-destructive/10 border-destructive/30 text-destructive"
          )}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
          <div className="flex items-center gap-2">
            {feedback.recipeId && (
              <Button size="sm" variant="outline" asChild className="h-7 text-xs">
                <Link href={`/recipes/${feedback.recipeId}`}>Open Recipe</Link>
              </Button>
            )}
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs opacity-70 hover:opacity-100 px-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Recipe / Preset Selection Card */}
      <Card className="border-border/60">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <ChefHat className="h-4 w-4 text-primary" />
              Recipe &amp; Style Selection
            </CardTitle>
            <CardDescription className="text-xs">
              Switch between Official Naples DOP, your custom presets, or tweak any parameter live below.
            </CardDescription>
          </div>
          {result.avpnCompliance.isCompliant ? (
            <Badge variant="success" className="gap-1 shrink-0" data-testid="pizza-avpn-badge">
              <CheckCircle2 className="h-3.5 w-3.5" />
              AVPN DOP Compliant
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1 shrink-0" data-testid="pizza-avpn-badge">
              <Info className="h-3.5 w-3.5" />
              Custom / Non-DOP
            </Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-6 space-y-1.5">
              <Label htmlFor="pizza-preset-select">Active Dough Recipe</Label>
              <select
                id="pizza-preset-select"
                value={selectedPresetId}
                onChange={(e) => {
                  const found = allPresets.find((p) => p.id === e.target.value);
                  if (found) applyPreset(found);
                }}
                className={SELECT_CLS}
              >
                <optgroup label="Built-In Recipes">
                  {BUILT_IN_PIZZA_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </optgroup>
                {customPresets.length > 0 && (
                  <optgroup label="My Saved Custom Presets">
                    {customPresets.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            <form
              onSubmit={handleSavePreset}
              className="md:col-span-6 flex items-end gap-2"
            >
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="pizza-preset-name">Save Current Settings as Preset</Label>
                <Input
                  id="pizza-preset-name"
                  placeholder="e.g. Pixel Friday Night Dough"
                  value={presetNameInput}
                  onChange={(e) => setPresetNameInput(e.target.value)}
                />
              </div>
              <Button type="submit" size="sm" disabled={isPending} className="h-9 shrink-0 gap-1.5">
                <Save className="h-3.5 w-3.5" />
                Save Preset
              </Button>
            </form>
          </div>

          <div className="flex flex-wrap gap-2">
            {allPresets.map((preset) => {
              const isSelected = preset.id === selectedPresetId;
              return (
                <div key={preset.id} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium border transition-colors",
                      preset.isBuiltIn ? "rounded-lg" : "rounded-l-lg",
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    {preset.id === "avpn-dop"
                      ? "Official DOP (Naples)"
                      : preset.id === "custom-neapolitan"
                      ? "My Custom Neapolitan"
                      : preset.id === "cold-ferment-24h"
                      ? "24h Cold Ferment"
                      : preset.id === "canotto-68"
                      ? "Canotto (68%)"
                      : preset.id === "sourdough-neapolitan"
                      ? "Sourdough"
                      : preset.name}
                  </button>
                  {!preset.isBuiltIn && (
                    <button
                      type="button"
                      aria-label={`Delete preset ${preset.name}`}
                      onClick={() => handleDeletePreset(preset.id, preset.name)}
                      className="px-2 py-1.5 text-xs border border-l-0 rounded-r-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {!result.avpnCompliance.isCompliant && (
            <div className="text-[11px] text-muted-foreground bg-muted/40 border rounded-lg px-3.5 py-2.5">
              <span className="font-semibold text-foreground">Non-DOP differences: </span>
              {result.avpnCompliance.reasons.join(" • ")}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main 2-Column Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-6 space-y-4">
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Scale className="h-4 w-4 text-primary" />
                Batch Size &amp; Baker&apos;s Percentages
              </CardTitle>
              <CardDescription className="text-xs">
                Adjust dough balls, ball weight, water hydration, salt, and olive oil.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="pizza-balls">Dough Balls</Label>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Decrease dough balls"
                      onClick={() => stepBalls(-1)}
                      className="h-9 w-9 shrink-0"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Input
                      id="pizza-balls"
                      type="number"
                      min="1"
                      max="100"
                      step="1"
                      value={doughBalls}
                      onChange={(e) => setDoughBalls(e.target.value)}
                      className="text-center font-mono font-semibold"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Increase dough balls"
                      onClick={() => stepBalls(1)}
                      className="h-9 w-9 shrink-0"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pizza-ball-weight">Ball Weight (g)</Label>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Decrease ball weight"
                      onClick={() => stepBallWeight(-10)}
                      className="h-9 w-9 shrink-0"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Input
                      id="pizza-ball-weight"
                      type="number"
                      min="50"
                      max="1000"
                      step="5"
                      value={ballWeightG}
                      onChange={(e) => setBallWeightG(e.target.value)}
                      className="text-center font-mono font-semibold"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Increase ball weight"
                      onClick={() => stepBallWeight(10)}
                      className="h-9 w-9 shrink-0"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <Label htmlFor="pizza-hydration">Water / Hydration (%)</Label>
                  <span className="text-xs font-mono font-semibold text-primary">
                    {result.hydrationPct}%
                  </span>
                </div>
                <div className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-8">
                    <input
                      aria-label="Hydration slider"
                      type="range"
                      min="50"
                      max="85"
                      step="0.5"
                      value={Math.min(85, Math.max(50, parseFloat(hydrationPct) || 60))}
                      onChange={(e) => setHydrationPct(e.target.value)}
                      className="w-full accent-primary cursor-pointer"
                    />
                  </div>
                  <div className="col-span-4">
                    <Input
                      id="pizza-hydration"
                      type="number"
                      min="45"
                      max="95"
                      step="0.5"
                      value={hydrationPct}
                      onChange={(e) => setHydrationPct(e.target.value)}
                      className="font-mono text-right"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="pizza-salt">Salt (%)</Label>
                  <Input
                    id="pizza-salt"
                    type="number"
                    min="0"
                    max="6"
                    step="0.1"
                    value={saltPct}
                    onChange={(e) => setSaltPct(e.target.value)}
                    className="font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pizza-oil">Olive Oil (%)</Label>
                  <Input
                    id="pizza-oil"
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    value={oilPct}
                    onChange={(e) => setOilPct(e.target.value)}
                    className="font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pizza-residue-pct">Bowl Residue (%)</Label>
                  <Input
                    id="pizza-residue-pct"
                    type="number"
                    min="0"
                    max="15"
                    step="0.5"
                    value={residuePct}
                    onChange={(e) => setResiduePct(e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Thermometer className="h-4 w-4 text-sky-500" />
                Yeast Type &amp; Fermentation Schedule
              </CardTitle>
              <CardDescription className="text-xs">
                Choose CY, ADY, IDY, SSD, or LSD and calculate yeast from time/temperature or manual %.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Yeast Type</Label>
                <div className="grid grid-cols-5 gap-1.5">
                  {YEAST_TYPES.map((code) => {
                    const active = yeastType === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        data-testid={`yeast-btn-${code}`}
                        onClick={() => setYeastType(code)}
                        className={cn(
                          "py-2 px-2 rounded-lg border text-xs font-mono font-bold transition-colors",
                          active
                            ? "bg-primary text-primary-foreground border-primary shadow-sm"
                            : "bg-background hover:bg-muted text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {code}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground">
                  <strong className="text-foreground">{yeastMeta.fullName}:</strong>{" "}
                  {yeastMeta.description}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t">
                <Label>Leavening Calculation Mode</Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setYeastMode("fermentation")}
                    className={cn(
                      "px-3 py-2 rounded-lg border text-xs font-medium transition-colors",
                      yeastMode === "fermentation"
                        ? "bg-primary/15 border-primary text-primary font-semibold"
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Fermentation Time &amp; Temp
                  </button>
                  <button
                    type="button"
                    onClick={() => setYeastMode("manual_pct")}
                    className={cn(
                      "px-3 py-2 rounded-lg border text-xs font-medium transition-colors",
                      yeastMode === "manual_pct"
                        ? "bg-primary/15 border-primary text-primary font-semibold"
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Manual Yeast %
                  </button>
                </div>
              </div>

              {yeastMode === "fermentation" ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="pizza-rt-hours">Room Temp (Hours)</Label>
                      <Input
                        id="pizza-rt-hours"
                        type="number"
                        min="0"
                        max="72"
                        step="0.5"
                        value={rtHours}
                        onChange={(e) => setRtHours(e.target.value)}
                        className="font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pizza-rt-temp">Room Temp (°C)</Label>
                      <Input
                        id="pizza-rt-temp"
                        type="number"
                        min="10"
                        max="38"
                        step="1"
                        value={rtTempC}
                        onChange={(e) => setRtTempC(e.target.value)}
                        className="font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="pizza-ct-hours">Cold / Fridge (Hours)</Label>
                      <Input
                        id="pizza-ct-hours"
                        type="number"
                        min="0"
                        max="168"
                        step="1"
                        value={ctHours}
                        onChange={(e) => setCtHours(e.target.value)}
                        className="font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pizza-ct-temp">Fridge Temp (°C)</Label>
                      <Input
                        id="pizza-ct-temp"
                        type="number"
                        min="1"
                        max="16"
                        step="1"
                        value={ctTempC}
                        onChange={(e) => setCtTempC(e.target.value)}
                        className="font-mono"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="pizza-manual-yeast-pct">
                    {yeastMeta.code} Baker&apos;s Percentage (% of total flour)
                  </Label>
                  <Input
                    id="pizza-manual-yeast-pct"
                    type="number"
                    min="0"
                    max="50"
                    step="0.01"
                    value={manualYeastPct}
                    onChange={(e) => setManualYeastPct(e.target.value)}
                    className="font-mono"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Scale Weights & Actions */}
        <div className="lg:col-span-6 space-y-4">
          <Card className="border-border/60">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Flame className="h-4 w-4 text-emerald-500" />
                  Ingredient Scale Weights
                </CardTitle>
                <CardDescription className="text-xs">
                  {result.doughBalls} balls × {result.ballWeightG} g • {result.totalHours}h total ferment
                </CardDescription>
              </div>

              {/* Yeast Unit Display Toggle */}
              <div className="inline-flex rounded-lg border bg-muted/40 p-0.5 self-start sm:self-auto">
                {(
                  [
                    { key: "auto", label: "Auto" },
                    { key: "g", label: "g" },
                    { key: "mg", label: "mg" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    data-testid={`yeast-unit-${opt.key}`}
                    onClick={() => setYeastUnitMode(opt.key)}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-colors",
                      yeastUnitMode === opt.key
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="divide-y divide-border/60">
                <div className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-semibold text-sm">
                      {result.isSourdough ? "Flour to Add (Tipo 00)" : "Tipo 00 Flour"}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {result.isSourdough
                        ? `Total flour ${result.totalFlourG.toLocaleString("en-AU")} g minus ${result.starterFlourG} g starter flour`
                        : "100% baker's baseline"}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div
                      className="text-lg sm:text-xl font-bold font-mono text-foreground"
                      data-testid="pizza-out-flour"
                    >
                      {result.flourG.toLocaleString("en-AU")} g
                    </div>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      100%
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-semibold text-sm">
                      {result.isSourdough ? "Water to Add" : "Water"}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {result.isSourdough
                        ? `Total water ${result.totalWaterG.toLocaleString("en-AU")} g minus ${result.starterWaterG} g starter water`
                        : "Cool or room-temp water"}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div
                      className="text-lg sm:text-xl font-bold font-mono text-sky-600 dark:text-sky-400"
                      data-testid="pizza-out-water"
                    >
                      {result.waterG.toLocaleString("en-AU")} g
                    </div>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {result.hydrationPct}%
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-semibold text-sm">Fine Sea Salt</div>
                    <div className="text-[11px] text-muted-foreground">
                      Dissolve in water before adding flour
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div
                      className="text-lg sm:text-xl font-bold font-mono text-foreground"
                      data-testid="pizza-out-salt"
                    >
                      {result.saltG.toFixed(2)} g
                    </div>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {result.saltPct}%
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-semibold text-sm">
                      {yeastMeta.fullName} ({yeastMeta.code})
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {result.isSourdough
                        ? `Starter (${result.starterFlourG} g flour + ${result.starterWaterG} g water)`
                        : `Equiv. ${result.compressedYeastPctEquivalent.toFixed(3)}% fresh CY`}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div
                      className="text-lg sm:text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400"
                      data-testid="pizza-out-yeast"
                    >
                      {formatYeastWeight(result.yeastG, yeastUnitMode)}
                    </div>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {result.effectiveYeastPct}%
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-semibold text-sm">Olive Oil (EVOO)</div>
                    <div className="text-[11px] text-muted-foreground">
                      {result.oilPct === 0
                        ? "0% required for strict Naples DOP"
                        : "Fold in after dough starts coming together"}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div
                      className="text-lg sm:text-xl font-bold font-mono text-foreground"
                      data-testid="pizza-out-oil"
                    >
                      {result.oilG.toFixed(2)} g
                    </div>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {result.oilPct}%
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Batch Total Highlight */}
              <div className="rounded-xl border border-primary/30 bg-primary/10 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Total Dough Batch
                  </span>
                  <span
                    className="text-lg font-bold font-mono text-primary"
                    data-testid="pizza-out-total"
                  >
                    {result.doughBalls} × {result.ballWeightG} g ={" "}
                    {result.targetDoughG.toLocaleString("en-AU")} g
                  </span>
                </div>
                {result.residuePct > 0 && (
                  <div className="text-[11px] font-mono text-muted-foreground flex justify-between">
                    <span>Scaled with +{result.residuePct}% bowl residue:</span>
                    <span>{result.scaledDoughG.toLocaleString("en-AU")} g</span>
                  </div>
                )}
                <div className="text-[11px] text-muted-foreground border-t border-primary/20 pt-2 flex flex-wrap justify-between gap-2">
                  <span>Recommended Flour:</span>
                  <span className="font-medium text-foreground" data-testid="pizza-flour-w">
                    {result.recommendedFlourW}
                  </span>
                </div>
              </div>

              {/* Per Ball Summary */}
              <div className="rounded-lg border bg-muted/30 p-3 text-xs flex flex-wrap items-center justify-between gap-2">
                <span className="text-muted-foreground font-medium">Per Pizza Ball:</span>
                <span className="font-mono">
                  {result.perBall.flourG}g flour • {result.perBall.waterG}g water •{" "}
                  {result.perBall.saltG}g salt
                  {result.perBall.oilG > 0 ? ` • ${result.perBall.oilG}g oil` : ""}
                </span>
              </div>

              {/* Copy & Save to Recipe Book */}
              <div className="space-y-3 pt-2 border-t">
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handleCopyFormula()}
                    className="gap-1.5"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        Copied Formula
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Formula
                      </>
                    )}
                  </Button>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    aria-label="Recipe Book title"
                    placeholder={`Title (default: Neapolitan Pizza Dough ${result.doughBalls}×${result.ballWeightG}g)`}
                    value={recipeTitleInput}
                    onChange={(e) => setRecipeTitleInput(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    size="sm"
                    disabled={isPending}
                    onClick={handleSaveAsRecipe}
                    className="gap-1.5 shrink-0 h-9"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    Save Batch to Recipe Book
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
