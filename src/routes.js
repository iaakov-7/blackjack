import express from "express";
import { playerRepository } from "./repos/player.repo.js";

export const router = express.Router();

router.post("/start-game", async (req, res) => {
  const result = await playerRepository.createPlayer();
  res.status(201).json({ playerId: result["id"], chips: result["chips"] });
});
