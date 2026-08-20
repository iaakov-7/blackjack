const API = "http://localhost:3000";
let playerId = localStorage.getItem("playerId");
const gameBtns = document.getElementById("gameBtns");
const startRounSection = document.getElementById("startRounSection");
const message = document.getElementById("message");
const playAgine = document.getElementById("playAgine");

async function req(endpoint, method, body = null) {
  const headers = { "Content-type": "application/json" };
  if (playerId) headers["x-player-id"] = playerId;
  const res = await fetch(`${API}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });
  if (!res.ok) {
    return res.status;
  }
  return res.json();
}

function updateUI(chips, msg, playerCards = [], dealerCards = [], bet) {
  if (chips !== undefined) {
    document.getElementById("chips").textContent = `${chips} צ'יפים `;
  }
  message.textContent = `${msg}`;
  if (bet)
    document.getElementById("betAmount").textContent = `${bet} סכום התערבות `;
  if (dealerCards !== undefined) {
    const dealerHtml = dealerCards
      .map(
        (c) =>
          `<div class="card"><img src="https://deckofcardsapi.com/static/img/${c.rank}${c.suit}.png" /></div>`,
      )
      .join(" ");

    document.getElementById("dealerCards").innerHTML = dealerHtml;
  }
  const playerHtml = playerCards
    .map(
      (c) =>
        `<article class="card"><img src="https://deckofcardsapi.com/static/img/${c.rank}${c.suit}.png" /></article>`,
    )
    .join(" ");
  document.getElementById("playerCards").innerHTML = playerHtml;
}

document.getElementById("startRoundBtn").addEventListener("click", async () => {
  const bet = Number(document.querySelector("input").value);
  const data = await req("/start-round", "POST", {
    bet,
  });
  if (data === 400) {
    updateUI(undefined, "אין לך מספיק צ'יפים");
    startRounSection.classList.add("hidden");
    gameBtns.classList.add("hidden");
  } else {
    updateUI(
      data.chips,
      "בחר פעולה",
      data.playerCards,
      [data.dealerUpCard],
      bet,
    );

    startRounSection.classList.add("hidden");
    gameBtns.classList.remove("hidden");
  }
});

document.getElementById("hitBtn").addEventListener("click", async () => {
  const data = await req("/hit", "POST");
  const msg = data.status === "player_bust" ? "הפסדת פרצת מעל 21" : "בחר פעולה";
  if (data.status === "player_bust") {
    message.classList.add("loser");
  }
  updateUI(data.chips, msg, data.playerCards, data.dealerCards);
  if (data.status === "player_bust") {
    gameBtns.classList.add("hidden");
  }
  if (data.status === "player_bust") {
    playAgine.classList.remove("hidden");
  }
});

document.getElementById("standBtn").addEventListener("click", async () => {
  const data = await req("/stand", "POST");
  let msg;
  if (data.status === "dealer_bust") {
    msg = "דילר פרץ מעל 21, ניצחת יא גבר";
    message.classList.add("winer");
  } else if (data.status === "dealer_win") {
    msg = "הפסדת יא לוזר";
    message.classList.add("loser");
  } else if (data.status === "player_win") {
    msg = "ניצחת יא גבר";
    message.classList.add("winer");
  } else if (data.status === "push") {
    msg = "תיקו";
  }
  console.log(msg);
  updateUI(data.chips, msg, data.playerCards, data.dealerCards);
  gameBtns.classList.add("hidden");
  playAgine.classList.remove("hidden");
});

async function init() {
  if (!playAgine.classList.contains("hidden")) {
    playAgine.classList.add("hidden");
    startRounSection.classList.remove("hidden");
    message.classList.remove("loser", "winer");
  }
  if (!playerId) {
    const data = await req("/start-game", "POST");
    playerId = data.playerId;
    console.log(data);
    localStorage.setItem("playerId", data.playerId);
    updateUI(data.chips, "ברוך הבא התחל משחק");
  } else {
    const data = await req("/my-round", "GET");
    if (data && data.roundId) {
      updateUI(
        data.chips,
        "המשחק שוחזר המשך",
        data.playerCards,
        [data.dealerUpCard],
        data.bet,
      );
      startRounSection.classList.add("hidden");
      gameBtns.classList.remove("hidden");
    } else {
      updateUI(undefined, "התחל סבב");
    }
  }
}

document.getElementById("playAgineBtn").addEventListener("click", () => {
  init();
});

init();
