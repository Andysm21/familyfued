const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const app = express();
const PORT = 3000;

// Game state
let joinedPlayers = [];
let activeTeamName = null;
let answerQueue = [];

app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.json());

// Static files
app.get('/api/questions', (req, res) => {
  res.sendFile(path.join(__dirname, 'data/questions.json'));
});

app.get('/api/config', (req, res) => {
  res.sendFile(path.join(__dirname, 'config.json'));
});

// Player joins
app.post('/join', (req, res) => {
  const { team } = req.body;
  if (team && !joinedPlayers.includes(team)) {
    joinedPlayers.push(team);
    console.log(`✅ ${team} joined.`);
  }
  res.json({ status: "OK" });
});

// Player submits answer
app.post('/submit-answer', (req, res) => {
  const { team, answer } = req.body;
  if (!team || !answer) return res.status(400).json({ error: "Missing data." });

  answerQueue.push({ team, answer });
  res.json({ status: "Received" });
});

// Host polls game state (joined teams, current turn, and answers)
app.get('/api/state', (req, res) => {
  res.json({
    joined: [...joinedPlayers],
    activeTeam: activeTeamName
  });
});

app.get('/api/answers', (req, res) => {
  const copy = [...answerQueue];
  answerQueue = []; // ✅ Clear only when host pulls
  res.json(copy);
});

// Host sets active team
app.post('/api/set-active-team', (req, res) => {
  const { team } = req.body;
  activeTeamName = team || null;
  res.json({ status: "OK" });
});

app.listen(PORT, () => {
  console.log(`🎮 Game running at http://localhost:${PORT}`);
});