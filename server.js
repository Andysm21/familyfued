const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(bodyParser.json());

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// Game state
let gameState = {
  question: null,
  answers: [],
  revealed: [],
  scores: {},
  showFinal: false,
  showStrike: false,
  round: 0
};

let celebration = false;

// 🎉 Celebration
app.post("/api/celebrate", (req, res) => {
  celebration = true;
  res.json({ status: "celebration triggered" });
});

app.get("/api/celebrate", (req, res) => {
  if (celebration) {
    celebration = false;
    res.json({ celebrate: true });
  } else {
    res.json({ celebrate: false });
  }
});

// ❌ Strike endpoints
app.post("/api/strike", (req, res) => {
  gameState.showStrike = true;
  setTimeout(() => (gameState.showStrike = false), 1500);
  res.json({ status: "strike shown" });
});
app.post("/api/clear-strike", (req, res) => {
  gameState.showStrike = false;
  res.json({ status: "strike cleared" });
});

// Helper to get JSON file path in packaged or dev
function getDataPath(file) {
  if (process.resourcesPath && app.isPackaged) {
    // After packaging
    return path.join(process.resourcesPath, "data", file);
  }
  // Dev mode
  return path.join(__dirname, "data", file);
}

// Load config
const configPath = getDataPath("config.json");
const teams = JSON.parse(fs.readFileSync(configPath, "utf-8")).teams;

// Initialize scores
teams.forEach((t) => (gameState.scores[t] = 0));

// Load questions
const questionsPath = getDataPath("questions.json");
const questions = JSON.parse(fs.readFileSync(questionsPath, "utf-8"));

// API Endpoints
app.get("/api/questions", (_, res) => res.json(questions));
app.get("/api/config", (_, res) => res.json({ teams }));

app.get("/api/game-state", (_, res) => {
  const currentState = { ...gameState };
  if (gameState.showStrike) gameState.showStrike = false;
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
    showStrike: false
  };
  res.json({ status: "ok" });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
