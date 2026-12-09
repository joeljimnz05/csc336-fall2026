import express from "express";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const client = new MongoClient(process.env.MONGODB_URI);

app.get("/api/test", async (req, res) => {
  const tests = client.db("card-shark").collection("tests");
  await tests.insertOne({ message: "hello", date: new Date() });
  const count = await tests.countDocuments();
  res.json({ ok: true, savedSoFar: count });
});

await client.connect();
console.log("Connected to MongoDB");
app.listen(port, () => console.log(`Running at http://localhost:${port}`));