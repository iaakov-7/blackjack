import { playerRepository } from "./repos/player.repo.js";

export function errorHandler(err, req, res, next) {
  if (err) {
    console.log(err);
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.statusCode ? err.message : "Internal server error",
    });
  }
}

export async function identification(req, res, next) {
  const playerId = req.headers["x-player-id"];
  const result = await playerRepository.selectById(playerId);
  if (!result) {
    const error = new Error("Player does not exist");
    error.statusCode = 401;
    throw error;
  }
  req.player = result;
  next();
}
