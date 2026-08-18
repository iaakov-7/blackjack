import express from "express";
import { playerRepository } from "./repos/player.repo.js";
import { identification } from "./middlewares.js";
import { handleStartRound, handleHit } from "./game.controllers.js";

export const router = express.Router();

router.post("/start-game", identification, async (req, res) => {
  const result = await playerRepository.createPlayer();
  res.status(201).json({ playerId: result["id"], chips: result["chips"] });
});

router.post("/start-round", identification, handleStartRound);

router.post("/hit", identification, handleHit);
