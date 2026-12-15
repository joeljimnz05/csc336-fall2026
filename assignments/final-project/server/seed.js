import "dotenv/config";
import { MongoClient } from "mongodb";
import { startingPlanets } from "./startingPlanets.js";

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();

const planets = client.db("final").collection("planets");
await planets.deleteMany({});
await planets.insertMany(startingPlanets);

await client.db("final").collection("battles").deleteMany({});

const game = client.db("final").collection("game");
await game.deleteMany({});
await game.insertOne({ world: "starwars", turn: "Rebels" });

console.log("Database filled");
await client.close();