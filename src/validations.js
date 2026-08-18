export function validateBet(bet, player) {
  if (bet > player.chips) {
    const error = new Error("you dont have enugh chips to bet");
    error.statusCode = 400;
    throw error;
  }
  if (bet <= 0) {
    const error = new Error("bet must be > 0");
    error.statusCode = 400;
    throw error;
  }
}
