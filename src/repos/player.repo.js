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
  if (error) console.log(error);
  return data[0];
}

export const playerRepository = { createPlayer, selectById };
