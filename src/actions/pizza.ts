"use server";

import { requireAuth, safeRevalidatePaths } from "@/lib/auth-guard";
import {
  buildRecipeInputFromPizzaDough,
  calculatePizzaDough,
  type PizzaDoughInput,
} from "@/lib/pizza-dough";
import { store } from "@/lib/store";
import type { PizzaDoughPreset, RecipeRecord } from "@/lib/types";
import { generateId } from "@/lib/utils";

export async function saveCustomPizzaPresetAction(
  input: Omit<PizzaDoughPreset, "isBuiltIn" | "id"> & { id?: string }
): Promise<{ success: boolean; presets?: PizzaDoughPreset[]; preset?: PizzaDoughPreset; error?: string }> {
  try {
    await requireAuth();
    const name = input.name?.trim() || "";
    if (name.length < 2) {
      return { success: false, error: "Preset name must be at least 2 characters." };
    }

    const settings = await store.getHouseholdSettings();
    const existing = [...(settings.pizzaPresets || [])];

    const presetId = input.id && input.id.trim() ? input.id.trim() : generateId();
    const nextPreset: PizzaDoughPreset = {
      id: presetId,
      name,
      description: input.description?.trim() || undefined,
      doughBalls: Math.max(1, Math.round(input.doughBalls)),
      ballWeightG: Math.max(50, input.ballWeightG),
      hydrationPct: input.hydrationPct,
      saltPct: input.saltPct,
      oilPct: input.oilPct,
      yeastType: input.yeastType,
      yeastMode: input.yeastMode,
      manualYeastPct: input.manualYeastPct,
      rtHours: input.rtHours,
      rtTempC: input.rtTempC,
      ctHours: input.ctHours,
      ctTempC: input.ctTempC,
      residuePct: input.residuePct,
      isBuiltIn: false,
    };

    const existingIdx = existing.findIndex(
      (p) => p.id === presetId || p.name.toLowerCase() === name.toLowerCase()
    );
    if (existingIdx >= 0) {
      nextPreset.id = existing[existingIdx].id;
      existing[existingIdx] = nextPreset;
    } else {
      existing.push(nextPreset);
    }

    await store.updateHouseholdSettings({ pizzaPresets: existing });
    safeRevalidatePaths(["/pizza-dough", "/settings"]);
    return { success: true, presets: existing, preset: nextPreset };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save pizza preset.",
    };
  }
}

export async function deleteCustomPizzaPresetAction(
  id: string
): Promise<{ success: boolean; presets?: PizzaDoughPreset[]; error?: string }> {
  try {
    await requireAuth();
    const settings = await store.getHouseholdSettings();
    const filtered = (settings.pizzaPresets || []).filter((p) => p.id !== id);
    await store.updateHouseholdSettings({ pizzaPresets: filtered });
    safeRevalidatePaths(["/pizza-dough", "/settings"]);
    return { success: true, presets: filtered };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete pizza preset.",
    };
  }
}

export async function savePizzaDoughAsRecipeAction(input: {
  title?: string;
  doughInput: PizzaDoughInput;
}): Promise<{ success: boolean; recipe?: RecipeRecord; error?: string }> {
  try {
    const user = await requireAuth();
    const result = calculatePizzaDough(input.doughInput);
    const recipeInput = buildRecipeInputFromPizzaDough({
      title:
        input.title?.trim() ||
        `Neapolitan Pizza Dough (${result.doughBalls} × ${result.ballWeightG}g)`,
      doughInput: input.doughInput,
      result,
    });
    const recipe = await store.createRecipe({
      ...recipeInput,
      createdByUserId: user.id,
    });
    safeRevalidatePaths(["/", "/recipes", `/recipes/${recipe.id}`, "/pizza-dough"]);
    return { success: true, recipe };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save dough to Recipe Book.",
    };
  }
}
