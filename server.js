const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'scores.json');
const MAX_SCORES = 10;

app.use(express.json());            // read JSON sent from the game
app.use(express.static(__dirname)); // serve index.html, style.css, script.js

// read the saved scores from the file
function readScores() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

// save the scores to the file
function writeScores(scores) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(scores, null, 2));
}

// GET: send the top scores to the game
app.get('/api/scores', (req, res) => {
  res.json(readScores());
});

// POST: receive a new score, keep the top 10
app.post('/api/scores', (req, res) => {
  const { name, score } = req.body;

  if (typeof name !== 'string' || !name.trim() || typeof score !== 'number' || score < 0) {
    return res.status(400).json({ error: 'name (text) and score (number) are required' });
  }

  const scores = readScores();
  scores.push({
    name: name.trim().slice(0, 20),
    score,
    date: new Date().toISOString()
  });
  scores.sort((a, b) => b.score - a.score);

  const top = scores.slice(0, MAX_SCORES);
  writeScores(top);
  res.status(201).json(top);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});