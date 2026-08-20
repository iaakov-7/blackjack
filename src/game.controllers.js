import { createService } from "./services/game.service.js";

const gameService = createService();

export async function handleStartRound(req, res) {
  const { bet } = req.body;
  const player = req.player;
  const playerId = player.id;
  const result = await gameService.createRound(playerId, bet, player);
  res.status(201).json(result);
}

export async function handleHit(req, res) {
  const player = req.player;
  const playerId = player.id;
  const result = await gameService.hit(playerId, player);
  res.json(result);
}

export async function handleStand(req, res) {
  const player = req.player;
  const playerId = player.id;
  const result = await gameService.stand(playerId, player);
  res.json(result);
}

export async function handleGetRound(req, res) {
  const player = req.player;
  const playerId = player.id;
  const result = await gameService.getOpenRound(playerId, player);
  res.json(result);
}
