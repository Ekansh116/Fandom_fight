import { supabase } from "@/lib/db";

export type Combatant = {
  pos: number;
  user_item_id: string;
  item_id: string;
  name: string;
  image: string | null;
  element: string | null;
  level: number;
  rarity: string;
  hp: number;
  max_hp: number;
  atk: number;
  def: number;
  spd: number;
  ap: number;
  crit: number;
  shield: number;
};

export type BattleLogEntry = {
  round: number;
  side: "c" | "o";
  attacker: number;
  target: number;
  attacker_name: string;
  target_name: string;
  damage: number;
  crit: boolean;
  ability: boolean;
  target_hp: number;
  target_max_hp: number;
  shield: number;
  ko: boolean;
};

export type BattleRewards = {
  gold: number;
  xp: number;
  battle_points: number;
  bonus: boolean;
  rank_points: number;
};

export type BattleResult = {
  match_id: string;
  winner_id: string | null;
  is_draw: boolean;
  rounds: number;
  challenger_damage: number;
  opponent_damage: number;
  challenger_cards: Combatant[];
  opponent_cards: Combatant[];
  log: BattleLogEntry[];
  rewards: BattleRewards;
  mode: string;
};

export type BattleMode = "casual" | "ranked";

export async function resolveBattle(opponentId: string, mode: BattleMode = "casual") {
  const { data, error } = await supabase.rpc("resolve_battle", {
    _opponent_id: opponentId,
    _mode: mode,
  });
  if (error) throw error;
  return data as unknown as BattleResult;
}

export async function findOpponent(mode: BattleMode = "casual") {
  const { data, error } = await supabase.rpc("find_opponent", { _mode: mode });
  if (error) throw error;
  return data as unknown as { user_id: string; username: string; deck_power: number; my_power: number };
}

export async function createBattleRoom(mode: BattleMode = "casual") {
  const { data, error } = await supabase.rpc("create_battle_room", { _mode: mode });
  if (error) throw error;
  return data as unknown as { id: string; code: string };
}

export async function joinBattleRoom(code: string) {
  const { data, error } = await supabase.rpc("join_battle_room", { _code: code });
  if (error) throw error;
  return data as unknown as BattleResult;
}

export type RankedRow = {
  user_id: string;
  username: string;
  avatar_url: string | null;
  rank_points: number;
  tier: string;
  wins: number;
  losses: number;
  win_rate: number;
};

export async function fetchRankedLeaderboard(scope: "season" | "weekly" | "global") {
  const { data, error } = await supabase.rpc("get_ranked_leaderboard", { _scope: scope });
  if (error) throw error;
  return (data as unknown as RankedRow[]) ?? [];
}

export const TIER_COLOR: Record<string, string> = {
  Bronze: "#b45309",
  Silver: "#94a3b8",
  Gold: "#eab308",
  Platinum: "#22d3ee",
  Diamond: "#60a5fa",
  Master: "#a855f7",
  Grandmaster: "#f43f5e",
};
