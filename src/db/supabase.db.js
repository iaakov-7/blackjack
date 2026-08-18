import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

export const supabase = createClient(
  process.env.SUPA_URL,
  process.env.SUPA_KEY,
);
