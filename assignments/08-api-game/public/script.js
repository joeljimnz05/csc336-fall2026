// Game state: which deck we're using, the card on screen, the score,
// and a lock so you can't click again while a card is loading
let deckId = null;
let currentCard = null;
let streak = 0;
let locked = true;

// Grab the parts of the page we'll update
const cardImg = document.querySelector("#card-img");
const cardNameEl = document.querySelector("#card-name");
const streakEl = document.querySelector("#streak");
const remainingEl = document.querySelector("#remaining");
const messageEl = document.querySelector("#message");
const higherBtn = document.querySelector("#higher-btn");
const lowerBtn = document.querySelector("#lower-btn");
const gameSection = document.querySelector("#game");
const gameoverSection = document.querySelector("#gameover");
const finalStreakEl = document.querySelector("#final-streak");
const saveForm = document.querySelector("#save-form");
const nameInput = document.querySelector("#name-input");
const playAgainBtn = document.querySelector("#play-again-btn");
const leaderboardEl = document.querySelector("#leaderboard");

// Turns "KING" and "HEARTS" into "King of Hearts"
function cardName(card) {
  const value = card.value[0] + card.value.slice(1).toLowerCase();
  const suit = card.suit[0] + card.suit.slice(1).toLowerCase();
  return `${value} of ${suit}`;
}

// Puts a card's picture, name, and the cards-left count on the page
function showCard(card, remaining) {
  cardImg.src = card.image;
  cardImg.alt = cardName(card);
  cardNameEl.textContent = cardName(card);
  remainingEl.textContent = remaining;
}

// Resets everything and gets a new shuffled deck from our server
async function startGame() {
  locked = true;
  streak = 0;
  streakEl.textContent = 0;
  messageEl.textContent = "";
  messageEl.className = "";
  gameSection.hidden = false;
  gameoverSection.hidden = true;

  try {
    const response = await fetch("/api/new-game");
    if (!response.ok) throw new Error("Bad response");
    const data = await response.json();

    // Remember the deck so every draw comes from the same one
    deckId = data.deckId;
    currentCard = data.card;
    showCard(data.card, data.remaining);
    locked = false; // ready for a guess
  } catch (err) {
    messageEl.textContent = "Couldn't start a game. Refresh to try again.";
  }
}

// Runs when you click Higher or Lower; choice is "higher" or "lower"
async function guess(choice) {
  if (locked) return; // ignore clicks while a card is loading
  locked = true;
  messageEl.textContent = "Drawing...";
  messageEl.className = "";

  try {
    // Ask our server for the next card from this deck
    const response = await fetch(`/api/draw/${deckId}`);
    if (!response.ok) throw new Error("Bad response");
    const data = await response.json();
    const nextCard = data.card;

    showCard(nextCard, data.remaining);

    // Compare using the number ranks, not the text values
    const isHigher = nextCard.rank > currentCard.rank;
    const isLower = nextCard.rank < currentCard.rank;
    const isTie = nextCard.rank === currentCard.rank;

    // Right if it's a tie, or your guess matches what happened
    const correct =
      isTie ||
      (choice === "higher" && isHigher) ||
      (choice === "lower" && isLower);

    // The new card is what the next guess gets compared to
    currentCard = nextCard;

    if (correct) {
      streak++;
      streakEl.textContent = streak;
      messageEl.textContent = isTie ? "Same rank! That counts." : "Correct!";
      messageEl.className = "right";
      locked = false;
    } else {
      // Wrong guess: show the card, then go to game over after 1.5 seconds
      messageEl.textContent = `Wrong! It was the ${cardName(nextCard)}.`;
      messageEl.className = "wrong";
      setTimeout(endGame, 1500);
    }
  } catch (err) {
    messageEl.textContent = "Couldn't draw a card. Try again.";
    locked = false;
  }
}

// Hook up the two buttons
higherBtn.addEventListener("click", () => guess("higher"));
lowerBtn.addEventListener("click", () => guess("lower"));

// Hides the game and shows the game-over screen with the name form
function endGame() {
  gameSection.hidden = true;
  gameoverSection.hidden = false;
  finalStreakEl.textContent = streak;
  saveForm.hidden = false;
  nameInput.value = "";
  nameInput.focus();
}

// Sends the name and streak to our server, which saves it in MongoDB
saveForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the form from reloading the page

  try {
    const response = await fetch("/api/runs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: nameInput.value, streak: streak }),
    });

    if (!response.ok) throw new Error("Bad response");

    saveForm.hidden = true; // so you can't save the same run twice
    loadLeaderboard();
  } catch (err) {
    alert("Couldn't save your run. Try again.");
  }
});

// Play again just starts a fresh game
playAgainBtn.addEventListener("click", startGame);

// Gets the top 10 runs from our server and lists them
async function loadLeaderboard() {
  try {
    const response = await fetch("/api/runs");
    const best = await response.json();

    leaderboardEl.innerHTML = ""; // clear the old list

    if (best.length === 0) {
      leaderboardEl.innerHTML = "<li>No runs yet. Be the first!</li>";
      return;
    }

    for (const run of best) {
      const li = document.createElement("li");
      // textContent so a name can't inject HTML into the page
      li.textContent = `${run.name}: ${run.streak}`;
      leaderboardEl.appendChild(li);
    }
  } catch (err) {
    leaderboardEl.innerHTML = "<li>Couldn't load the best runs.</li>";
  }
}

// When the page loads: show the leaderboard and start the first game
loadLeaderboard();
startGame();