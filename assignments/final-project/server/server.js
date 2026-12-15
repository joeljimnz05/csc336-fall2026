import "dotenv/config";
import express from "express";
import { MongoClient, ObjectId } from "mongodb";
import { startingPlanets } from "./startingPlanets.js";

const app = express();
app.use(express.static("public"));
app.use(express.json());

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();

const planets = client.db("final").collection("planets");
const battles = client.db("final").collection("battles");
const game = client.db("final").collection("game");

async function endTurn(currentTurn) {
    await planets.updateMany({ world: "starwars" }, { $inc: { strength: 1 } });
    let nextTurn = currentTurn === "Rebels" ? "Empire" : "Rebels";
    await game.updateOne({ world: "starwars" }, { $set: { turn: nextTurn } });
}

/*everytime a user makes a get request to api/planets,
run this function. The page asks for the planets, server 
gets them from MongoDB, and send them back as JSON. */
app.get("/api/planets", async (req, res) => {
    let data = await planets.find({ world: "starwars" }).toArray();
    res.json(data);
});

app.post("/api/attack", async (req, res) => {
    let from = await planets.findOne({ _id: new ObjectId(req.body.from) });
    let to = await planets.findOne({ _id: new ObjectId(req.body.to) });

    if (!from || !to || from.faction === to.faction || !from.neighbors.includes(to.name)) {
        res.status(400).json({ message: "You can't attack that Planet" });
        return;
    }

    let current = await game.findOne({ world: "starwars" });
    if (from.faction !== current.turn) {
        res.status(400).json({ message: "It's not your turn!" });
        return;
    }

    let attackRoll = Math.floor(Math.random() * 6) + 1;
    let defendRoll = Math.floor(Math.random() * 6) + 1;
    let attackTotal = from.strength + attackRoll;
    let defendTotal = to.strength + defendRoll;
    let attackText = from.name + " (" + from.strength + " + roll of " + attackRoll + " = " + attackTotal + ")";
    let defendText = to.name + " (" + to.strength + " + roll of " + defendRoll + " = " + defendTotal + ")";

    let message;
    if (attackTotal > defendTotal) {
        await planets.updateOne({ _id: to._id },
            { $set: { faction: from.faction, strength: attackTotal - defendTotal } });
        message = attackText + " attacked " + defendText + " and won!";
    } else {
        if (to.strength > 1) {
            await planets.updateOne({ _id: to._id }, { $inc: { strength: -1 } });
        }
        message = attackText + " attacked " + defendText + " and lost!";
    }

    await endTurn(current.turn);

    await battles.insertOne({ attackerId: from._id, defenderId: to._id, message: message, date: new Date() });
    res.json({ message });
});
//^^
//$ = MongoDB operator, $set = set the value of a field, $inc = increment the value of a field.

app.post("/api/reinforce", async (req, res) => {
    let from = await planets.findOne({ _id: new ObjectId(req.body.from) });
    let to = await planets.findOne({ _id: new ObjectId(req.body.to) });

    if (!from || !to || from.faction !== to.faction || !from.neighbors.includes(to.name)) {
        res.status(400).json({ message: "You can't reinforce that planet." });
        return;
    }

    let current = await game.findOne({ world: "starwars" });
    if (from.faction !== current.turn) {
        res.status(400).json({ message: "It's not your turn!" });
        return;
    }

    let amount = Math.floor(from.strength / 2);
    if (amount < 1) {
        res.status(400).json({ message: from.name + " is too weak to send help." });
        return;
    }

    await planets.updateOne({ _id: from._id }, { $inc: { strength: -amount } });
    await planets.updateOne({ _id: to._id }, { $inc: { strength: amount } });
    await endTurn(current.turn);
    res.json({ message: from.name + " sent " + amount + " strength to " + to.name + "." });
});

app.get("/api/totals", async (req, res) => {
    let data = await planets.aggregate([
        { $match: { world: "starwars" } }, // keeps only the Star Wars planets.
        { $group: { _id: "$faction", planets: { $sum: 1 }, strength: { $sum: "$strength" } } }, //sorts them into one pile per faction.
        { $sort: { planets: -1 } } // puts the side with the most planets first, (-1 means desc order)
    ]).toArray();
    res.json(data);
});

app.get("/api/battles", async (req, res) => {
    let filter = {};
    if (req.query.planet) {
        let id = new ObjectId(req.query.planet);
        filter = { $or: [{ attackerId: id }, { defenderId: id }] };
    }
    let data = await battles.find(filter).sort({ date: -1 }).limit(10).toArray();
    res.json(data);
});
// ^^
//$or finds battles where the planet was either the attacker or the defender.
//With no planet given, it finds the 10 newest battles. With a planet given, it finds only battles involving that planet.

app.get("/api/game", async (req, res) => {
    let data = await game.findOne({ world: "starwars" });
    res.json(data);
});

app.post("/api/reset", async (req, res) => {
    await planets.deleteMany({ world: "starwars" });
    await planets.insertMany(startingPlanets);
    await battles.deleteMany({});
    await game.updateOne({ world: "starwars" }, { $set: { turn: "Rebels" } }, { upsert: true });
    res.json({ message: "New game! Rebels go first." });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log("Server running on http://localhost:" + port);
});