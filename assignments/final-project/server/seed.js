import "dotenv/config";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const planets = client.db("final").collection("planets");

await planets.deleteMany({});

await planets.insertMany([
    { world: "starwars", name: "Hoth",      faction: "Rebels", strength: 7, x: 110, y: 447, neighbors: ["Endor", "Bespin"] },
    { world: "starwars", name: "Endor",     faction: "Rebels", strength: 5, x: 180, y: 270, neighbors: ["Hoth", "Alderaan", "Dantooine"] },
    { world: "starwars", name: "Dantooine", faction: "Rebels", strength: 6, x: 230, y: 100, neighbors: ["Endor", "Alderaan"] },
    { world: "starwars", name: "Alderaan",  faction: "Rebels", strength: 8, x: 380, y: 190, neighbors: ["Endor", "Dantooine", "Coruscant"] },
    { world: "starwars", name: "Bespin",    faction: "Empire", strength: 4, x: 430, y: 410, neighbors: ["Hoth", "Coruscant", "Naboo"] },
    { world: "starwars", name: "Coruscant", faction: "Empire", strength: 9, x: 560, y: 230, neighbors: ["Alderaan", "Bespin", "Naboo", "Kashyyyk"] },
    { world: "starwars", name: "Kashyyyk",  faction: "Empire", strength: 5, x: 730, y: 110, neighbors: ["Coruscant", "Naboo"] },
    { world: "starwars", name: "Naboo",     faction: "Empire", strength: 6, x: 770, y: 380, neighbors: ["Bespin", "Coruscant", "Kashyyyk"] }
]);

await client.db("final").collection("battles").deleteMany({});

console.log("Database filled");
await client.close();