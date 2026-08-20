import { roundsReository } from "../repos/rounds.repo.js";
import { playerRepository } from "../repos/player.repo.js";
import {
  createCard,
  calculateHand,
  calculateWiner,
} from "../services/deck.service.js";
import { validateBet } from "../validations.js";

export function createService(
  repository = roundsReository,
  plRepository = playerRepository,
) {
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
    const updatdChips = await plRepository.updateChips(chips, playerId);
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
    const dealerCards =
      updated.status === "player_bust"
        ? updated.dealerCards
        : [updated.dealerCards[0]];
    return {
      playerCards: updated.playerCards,
      playerTotal: hand,
      dealerCards,
      status: updated.status,
      chips: player.chips,
    };
  }

  async function stand(playerId, player) {
    let roundInProgress = await repository.findInProgress(playerId);
    if (!roundInProgress) {
      const error = new Error("There is no round in progres");
      error.statusCode = 404;
      throw error;
    }
    let handDealer = calculateHand(roundInProgress.dealerCards);
    while (handDealer < 17) {
      const newCard = createCard();
      roundInProgress = await repository.appendCardToDealer(playerId, newCard);
      handDealer = calculateHand(roundInProgress.dealerCards);
      if (handDealer > 21) {
        break;
      }
    }
    const oldChips = player.chips;
    const bet = roundInProgress.bet;
    const handPlayer = calculateHand(roundInProgress.playerCards);
    const [newChips, status] = calculateWiner(
      handDealer,
      handPlayer,
      oldChips,
      bet,
    );
    const updatedStatus = await repository.updateStatus(playerId, status);
    const updateChips = await plRepository.updateChips(newChips, playerId);
    return {
      playerCards: roundInProgress.playerCards,
      dealerCards: roundInProgress.dealerCards,
      playerTotal: handPlayer,
      dealerTotal: handDealer,
      status: status,
      chips: newChips,
    };
  }
  async function getOpenRound(playerId, player) {
    const roundInProgress = await repository.findInProgress(playerId);
    if (!roundInProgress) {
      return { round: null };
    }
    return {
      roundId: roundInProgress._id,
      playerCards: roundInProgress.playerCards,
      dealerUpCard: roundInProgress.dealerCards[0],
      bet: roundInProgress.bet,
      status: roundInProgress.status,
      chips: player.chips,
    };
  }
  return { createRound, hit, stand, getOpenRound };
}
