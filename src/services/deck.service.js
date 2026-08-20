const ranks = [2, 3, 4, 5, 6, 7, 8, 9, 0, "J", "Q", "K", "A"];
const suits = ["H", "D", "C", "S"];

export function createCard() {
  return {
    rank: ranks[Math.floor(Math.random() * ranks.length)],
    suit: suits[Math.floor(Math.random() * suits.length)],
  };
}

export function calculateHand(cards) {
  let aces = 0;
  let hand = 0;
  for (const card of cards) {
    if (typeof card.rank === "number") {
      if (card.rank === 0) {
        hand += 10;
      } else hand += card.rank;
    } else if (card.rank === "J" || card.rank === "K" || card.rank === "Q") {
      hand += 10;
    } else if (card.rank === "A") {
      hand += 11;
      aces += 1;
    }
  }
  while (aces > 0) {
    if (hand > 21) {
      hand -= 10;
      aces--;
    } else break;
  }
  return hand;
}

export function calculateWiner(handDealer, handPlayer, chips, bet) {
  let status;
  if (handDealer > 21) {
    status = "dealer_bust";
    chips += bet * 2;
  } else if (handDealer > handPlayer) {
    status = "dealer_win";
  } else if (handPlayer > handDealer) {
    status = "player_win";
    chips += bet * 2;
  } else if (handDealer === handPlayer) {
    status = "push";
    chips += bet;
  }
  return [chips, status];
}
