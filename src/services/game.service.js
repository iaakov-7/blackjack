import { roundsReository } from "../repos/rounds.repo.js";
import { playerRepository } from "../repos/player.repo.js";
import { createCard, calculateHand } from "../services/deck.service.js";
import { validateBet } from "../validations.js";

export function createService(repository = roundsReository) {
  async function createRound(playerId, bet, player) {
    const roundInProgress = await repository.findInProgress(playerId);
    if (roundInProgress) {
      const error = new Error("You already have a game open");
      error.statusCode = 409;
      throw error;
    }
    validateBet(bet, player);
    const cardA = createCard();
    const cardB = createCard();
    const cardC = createCard();
    const cardD = createCard();
    const round = {
      playerId: playerId,
      bet: bet,
      playerCards: [cardA, cardB],
      dealerCards: [cardC, cardD],
      status: "in_progress",
      createdAt: new Date(),
    };
    const roundId = await repository.create(round);
    const chips = player.chips - bet;
    const updatdChips = await playerRepository.updateChips(chips, playerId);
    return {
      roundId,
      playerCards: round.playerCards,
      dealerUpCard: round.dealerCards[0],
      chips,
    };
  }

  async function hit(playerId, player) {
    const roundInProgress = await repository.findInProgress(playerId);
    if (!roundInProgress) {
      const error = new Error("There is no round in progres");
      error.statusCode = 404;
      throw error;
    }
    const newCard = createCard();
    let updated = await repository.appendCardToPlayer(
      playerId,

      newCard,
    );
    const hand = calculateHand(updated.playerCards);
    if (hand > 21) {
      updated = await repository.updateStatus(playerId, "player_bust");
    }
    return {
      playerCards: updated.playerCards,
      playerTotal: hand,
      status: updated.status,
      chips: player.chips,
    };
  }
  return { createRound, hit };
}
