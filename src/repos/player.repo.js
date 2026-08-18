import { supabase } from "../db/supabase.db.js";

async function createPlayer() {
  const { data, error } = await supabase
    .from("players")
    .insert({ chips: 1000 })
    .select();
  if (error) console.log(error);
  return data[0];
}

export const playerRepository = { createPlayer };
