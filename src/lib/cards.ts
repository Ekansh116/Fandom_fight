import { supabase } from "@/lib/db";

export type GameSettings = {
  max_card_level: number;
  deck_size: number;
  level_gold_base: number;
  level_gold_growth: number;
  level_xp_base: number;
  level_xp_growth: number;
  damage_coefficient: number;
  defense_coefficient: number;
  crit_multiplier: number;
  speed_variance: number;
  win_gold: number;
  win_xp: number;
  win_battle_points: number;
  loss_gold: number;
  loss_xp: number;
  bonus_chance: number;
  bonus_gold: number;
  rank_points_win: number;
  rank_points_loss: number;
  matchmaking_power_window: number;
};

export type RarityConfig = {
  id: string;
  name: string;
  slug: string;
  order_index: number;
  glow_color: string;
  stat_multiplier: number;
  evolve_copies_required: number | null;
  evolve_gold_cost: number;
  evolve_xp_cost: number;
  next_rarity_id: string | null;
};

export type CardStats = {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  crit: number;
  abilityPower: number;
  power: number;
};

export type BaseCard = {
  base_hp: number;
  base_attack: number;
  base_defense: number;
  base_speed: number;
  crit_chance: number;
  ability_power: number;
  stat_growth: number;
  power: number;
};

/** Mirrors public.card_effective_stats() in the database. */
export function scaleStat(base: number, level: number, growth: number, multiplier: number) {
  return Math.max(1, Math.round(base * (1 + (growth / 100) * (Math.max(level, 1) - 1)) * (multiplier || 1)));
}

export function effectiveStats(card: BaseCard, level: number, multiplier: number): CardStats {
  const g = card.stat_growth ?? 6;
  return {
    hp: scaleStat(card.base_hp, level, g, multiplier),
    attack: scaleStat(card.base_attack, level, g, multiplier),
    defense: scaleStat(card.base_defense, level, g, multiplier),
    speed: scaleStat(card.base_speed, level, g, multiplier),
    crit: Math.min(75, Math.round((card.crit_chance ?? 5) * (multiplier || 1) * 10) / 10),
    abilityPower: scaleStat(card.ability_power, level, g, multiplier),
    power: scaleStat(card.power, level, g, multiplier),
  };
}

export function upgradeCost(level: number, s: Pick<GameSettings, "level_gold_base" | "level_gold_growth" | "level_xp_base" | "level_xp_growth">) {
  return {
    gold: Math.round(s.level_gold_base * Math.pow(s.level_gold_growth, level - 1)),
    xp: Math.round(s.level_xp_base * Math.pow(s.level_xp_growth, level - 1)),
  };
}

export const ELEMENTS = ["fire", "water", "earth", "air", "light", "dark", "neutral"] as const;
export type Element = (typeof ELEMENTS)[number];

export const ELEMENT_META: Record<string, { icon: string; color: string }> = {
  fire: { icon: "🔥", color: "#f97316" },
  water: { icon: "💧", color: "#38bdf8" },
  earth: { icon: "🌿", color: "#4ade80" },
  air: { icon: "🌪", color: "#c4b5fd" },
  light: { icon: "✨", color: "#fde047" },
  dark: { icon: "🌑", color: "#a78bfa" },
  neutral: { icon: "◆", color: "#9ca3af" },
};

export function elementMeta(e?: string | null) {
  return ELEMENT_META[(e ?? "neutral").toLowerCase()] ?? ELEMENT_META.neutral;
}

export async function fetchGameSettings(): Promise<GameSettings> {
  const { data } = await supabase.from("game_settings").select("*").limit(1).maybeSingle();
  return (data as unknown as GameSettings) ?? {
    max_card_level: 50,
    deck_size: 3,
    level_gold_base: 100,
    level_gold_growth: 1.15,
    level_xp_base: 50,
    level_xp_growth: 1.2,
    damage_coefficient: 1,
    defense_coefficient: 0.5,
    crit_multiplier: 1.75,
    speed_variance: 0.1,
    win_gold: 120,
    win_xp: 80,
    win_battle_points: 10,
    loss_gold: 40,
    loss_xp: 25,
    bonus_chance: 0.1,
    bonus_gold: 250,
    rank_points_win: 25,
    rank_points_loss: 15,
    matchmaking_power_window: 0.25,
  };
}

export async function fetchRarities(): Promise<RarityConfig[]> {
  const { data } = await supabase
    .from("rarities")
    .select("id,name,slug,order_index,glow_color,stat_multiplier,evolve_copies_required,evolve_gold_cost,evolve_xp_cost,next_rarity_id")
    .order("order_index");
  return (data as unknown as RarityConfig[]) ?? [];
}

export async function upgradeCard(userItemId: string) {
  const { data, error } = await supabase.rpc("upgrade_card", { _user_item_id: userItemId });
  if (error) throw error;
  return data as unknown as { level: number; gold_spent: number; xp_spent: number };
}

export async function evolveCard(userItemId: string) {
  const { data, error } = await supabase.rpc("evolve_card", { _user_item_id: userItemId });
  if (error) throw error;
  return data as unknown as { rarity_id: string; rarity_name: string; rarity_slug: string; copies_left: number };
}
