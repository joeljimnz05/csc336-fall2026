import express from "express";

const app = express();

// public/ is where Vite puts the built React app (see client/vite.config.js).
app.use(express.static("public"));

// An API route for React to call with fetch("/get/food").
app.get("/get/food", (req, res) => {
    let foods = ["pizza", "tacos", "ramen", "pancakes", "falafel"];
    let index = Math.floor(Math.random() * foods.length);

    let data = { name: foods[index] };
    res.json(data);
});

// Render picks the port. On your computer, it's 3000.
const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log("Server running on http://localhost:" + port)});
