const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

let gameState = {
    question: null,
    answers: [],
    revealed: [],
    scores: {},
    showFinal: false,
    showStrike: false,
    round: 0
  };
  
  app.post("/api/strike", (req, res) => {
    gameState.showStrike = true;
    res.json({ status: "strike triggered" });
  });
  
  app.post("/api/clear-strike", (req, res) => {
    gameState.showStrike = false;
    res.json({ status: "strike cleared" });
  });
  

const teams = require('./data/config.json').teams;
teams.forEach(t => gameState.scores[t] = 0);

// Serve questions
const questions = require('./data/questions.json');

// API Endpoints
app.get("/api/questions", (_, res) => {
  res.json(questions);
});

app.get("/api/config", (_, res) => {
  res.json({ teams });
});

app.get("/api/game-state", (req, res) => {
    const currentState = { ...gameState }; // clone
    if (gameState.showStrike) {
      gameState.showStrike = false; // ✅ auto-clear after sending
    }
    res.json(currentState);
  });
  
  
  app.post("/api/set-state", (req, res) => {
    const { question, answers, revealed, scores, showFinal, round } = req.body;
    gameState = {
      ...gameState,
      question,
      answers,
      revealed,
      scores,
      showFinal,
      round,
      showStrike: false // always reset when setting full state
    };
    res.json({ status: "ok" });
  });
  // ✅ STRIKE endpoint with auto-clear
app.post("/api/strike", (req, res) => {
    gameState.showStrike = true;
    setTimeout(() => {
      gameState.showStrike = false;
    }, 1500); // auto-clear after 1.5 seconds
    res.json({ status: "strike shown" });
  });
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
