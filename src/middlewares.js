export function errorHandler(err, req, res, next) {
  if (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.statusCode ? err.message : "Internal server error",
    });
  }
}

export function identification(req, res, next) {
  const playerId = req.headers.playerid;
  next();
}
