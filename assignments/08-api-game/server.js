// Packages: Express for the server, MongoDB for saving runs, dotenv for reading .env
import express from "express";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

// Load MONGODB_URI from the .env file into process.env
dotenv.config();

const app = express();
// Render gives its own port; locally it falls back to 3000
const port = process.env.PORT || 3000;

// Lets POST routes read JSON from req.body
app.use(express.json());
// Sends index.html, style.css, and script.js from the public folder
app.use(express.static("public"));

// MongoDB client using the connection string from .env
const client = new MongoClient(process.env.MONGODB_URI);
// The "runs" collection gets set once we're connected (see start())
let runs;

// Turns card values like "KING" or "8" into numbers we can compare (Ace is high)
function cardRank(value) {
  if (value === "ACE") return 14;
  if (value === "KING") return 13;
  if (value === "QUEEN") return 12;
  if (value === "JACK") return 11;
  return Number(value); // "2" through "10" become real numbers
}

// Keeps only what the page needs from the API's card object, plus our rank number
function simplifyCard(card) {
  return {
    image: card.image,
    value: card.value,
    suit: card.suit,
    rank: cardRank(card.value),
  };
}

// GET /api/new-game: shuffle a new deck and draw the first card
app.get("/api/new-game", async (req, res) => {
  try {
    // Ask the Deck of Cards API for a freshly shuffled deck
    const shuffleRes = await fetch(
      "https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=1"
    );
    const deck = await shuffleRes.json();

    // Draw one card from that deck using its deck_id
    const drawRes = await fetch(
      `https://deckofcardsapi.com/api/deck/${deck.deck_id}/draw/?count=1`
    );
    const draw = await drawRes.json();

    // Send the deck id (so the page can keep drawing), the card, and cards left
    res.json({
      deckId: deck.deck_id,
      card: simplifyCard(draw.cards[0]),
      remaining: draw.remaining,
    });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "Failed to fetch new game" });
  }
});

// GET /api/draw/:deckId: draw the next card from the player's deck
app.get("/api/draw/:deckId", async (req, res) => {
  // The deck id comes from the URL, e.g. /api/draw/abc123
  const deckId = req.params.deckId;

  // Only allow letters and numbers so nothing weird gets put into the API URL
  if (!/^[a-z0-9]+$/i.test(deckId)) {
    return res.status(400).json({ error: "Bad deck id." });
  }

  try {
    let drawRes = await fetch(
      `https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=1`
    );
    let draw = await drawRes.json();

    // If the deck is out of cards, reshuffle it and draw again
    if (!draw.success || draw.cards.length === 0) {
      await fetch(`https://deckofcardsapi.com/api/deck/${deckId}/shuffle/`);
      drawRes = await fetch(
        `https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=1`
      );
      draw = await drawRes.json();
    }

    res.json({
      card: simplifyCard(draw.cards[0]),
      remaining: draw.remaining,
    });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "Failed to draw card" });
  }
});

// POST /api/runs: save a finished game to MongoDB
app.post("/api/runs", async (req, res) => {
  try {
    // Clean up the name: make it text, trim spaces, max 20 characters
    const name = String(req.body.name || "").trim().slice(0, 20);
    // Make sure the streak is a real number, not a string like "7"
    const streak = Number(req.body.streak);

    // Reject a blank name or a streak that isn't a whole number 0 or higher
    if (!name || !Number.isInteger(streak) || streak < 0) {
      return res.status(400).json({ error: "Need a name and a streak." });
    }

    // Save the run with the date it was played
    await runs.insertOne({ name, streak, date: new Date() });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Couldn't save the run." });
  }
});

// GET /api/runs: the top 10 runs, highest streak first
app.get("/api/runs", async (req, res) => {
  try {
    const best = await runs
      .find({})
      .sort({ streak: -1, date: 1 }) // highest streak first; earlier run wins a tie
      .limit(10) // only the top 10
      .project({ _id: 0, name: 1, streak: 1 }) // only send name and streak
      .toArray();
    res.json(best);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Couldn't load the best runs." });
  }
});

// Connect to MongoDB first, then start the server
async function start() {
  await client.connect();
  runs = client.db("card-shark").collection("runs");
  console.log("Connected to MongoDB");

  app.listen(port, () => console.log(`Running at http://localhost:${port}`));
}

// If the connection fails, print why and stop
start().catch((err) => {
  console.error("Could not connect to MongoDB:", err.message);
  process.exit(1);
});
