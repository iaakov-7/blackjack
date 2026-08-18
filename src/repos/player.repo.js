import { supabase } from "../db/supabase.db.js";

async function createPlayer() {
  const { data, error } = await supabase
    .from("players")
    .insert({ chips: 1000 })
    .select();
  if (error) console.log(error);
  return data[0];
}

async function selectById(id) {
  const { data, error } = await supabase.from("players").select().eq("id", id);
  if (error) throw new Error();
  return data[0];
}

async function updateChips(chips, playerId) {
  const { data, error } = await supabase
    .from("players")
    .update({ chips: chips })
    .eq("id", playerId)
    .select();
  if (error) throw new Error();
  return data;
}

export const playerRepository = { createPlayer, selectById, updateChips };
