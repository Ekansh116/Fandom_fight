import { db } from "@/lib/db";

export const USERNAME_DOMAIN = "fandomarena.local";
export function usernameToEmail(username: string) {
  return `${username.trim().toLowerCase()}@${USERNAME_DOMAIN}`;
}

export type Rarity = {
  id: string;
  name: string;
  slug: string;
  drop_rate: number;
  glow_color: string;
  order_index: number;
};
export type Fandom = { id: string; name: string; slug: string; enabled: boolean };
export type Category = { id: string; name: string; slug: string; enabled: boolean };
export type Item = {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  power: number;
  enabled: boolean;
  fandom_id: string | null;
  category_id: string | null;
  rarity_id: string | null;
};

export async function performPull() {
  const { data, error } = await db.rpc("perform_pull");
  if (error) throw error;
  return data as {
    item_id: string;
    name: string;
    description: string | null;
    image_url: string | null;
    power: number;
    rarity_id: string;
    slot: number;
  };
}

export async function startBattle(opponent_id: string, challenger_item_id: string, opponent_item_id: string) {
  const { data, error } = await db.rpc("start_battle", {
    _opponent_id: opponent_id,
    _challenger_item_id: challenger_item_id,
    _opponent_item_id: opponent_item_id,
  });
  if (error) throw error;
  return data as {
    battle_id: string;
    winner_id: string | null;
    is_draw: boolean;
    challenger_power: number;
    opponent_power: number;
  };
}

export function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}
