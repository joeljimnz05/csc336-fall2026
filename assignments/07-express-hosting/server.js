// The same idea as our hand-built server, but using Express.
// Setup: run "npm install" in this folder once, then "node server.js".

import express from 'express'; 

const app = express();
const port = process.env.PORT || 3000;

app.use(express.static("public"));

app.get('/', (req, res) => {
  res.send('Hello World!');
})

// Visit http://localhost:3000/mike
// No writeHead needed: res.send picks the status and Content-Type for us.
app.get('/joel', (req, res) => {
  res.send('This is my adventure game assignment served by Express');
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});