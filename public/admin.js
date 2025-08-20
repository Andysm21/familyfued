let currentQuestionIndex = 0;
let questions = [];
let config = {};
let revealed = [];
let state = {};

document.addEventListener("DOMContentLoaded", async () => {
  questions = await fetch("/api/questions").then(r => r.json());
  config = await fetch("/api/config").then(r => r.json());
  loadTeamOptions();
  loadState();

  document.getElementById("start-game").onclick = startGame;
  document.getElementById("reveal-btn").onclick = revealSelected;
  document.getElementById("next-question").onclick = nextQuestion;
  document.getElementById("finish-game").onclick = finishGame;
  document.getElementById("strike-btn").onclick = triggerStrike;
});

function loadTeamOptions() {
  const teamSel = document.getElementById("team");
  teamSel.innerHTML = config.teams.map(t => `<option value="${t}">${t}</option>`).join("");
}

async function loadState() {
  state = await fetch("/api/game-state").then(r => r.json());
  if (state.round !== undefined) {
    currentQuestionIndex = state.round;
  }
  renderQuestion();
}

function renderQuestion() {
  const q = questions[currentQuestionIndex];
  revealed = state.revealed || Array(q.answers.length).fill(false);
  document.getElementById("question").textContent = q.question;

  const list = document.getElementById("admin-answers-list");
  list.innerHTML = "";

  // Create two columns
  const leftCol = document.createElement("ul");
  const rightCol = document.createElement("ul");
  leftCol.classList.add("answers-col");
  rightCol.classList.add("answers-col");

  q.answers.forEach((a, i) => {
    const li = document.createElement("li");
    const disabled = revealed[i] ? "disabled checked" : "";
    li.innerHTML = `<label><input type="radio" name="answer" data-index="${i}" ${disabled}/> ${a.text} (${a.points} pts)</label>`;

    if (i < 4) {
      leftCol.appendChild(li);
    } else {
      rightCol.appendChild(li);
    }
  });

  const wrapper = document.createElement("div");
  wrapper.classList.add("answers-wrapper");
  wrapper.appendChild(leftCol);
  wrapper.appendChild(rightCol);

  list.appendChild(wrapper);
}


async function startGame() {
  const q = questions[0];
  currentQuestionIndex = 0;
  state.scores = {};
  config.teams.forEach(t => state.scores[t] = 0);
  revealed = Array(q.answers.length).fill(false);
  await updateState(q);
  renderQuestion();
}

async function revealSelected() {
  const q = questions[currentQuestionIndex];
  const selected = document.querySelector("input[name='answer']:checked:not(:disabled)");
  if (!selected) return alert("Select an unrevealed answer");
  const i = +selected.dataset.index;

  if (!revealed[i]) {
    revealed[i] = true;
    const team = document.getElementById("team").value;
    state.scores[team] += q.answers[i].points;
  }
  await fetch("/api/celebrate", { method: "POST" });
  await updateState(q);
  renderQuestion();
}

async function nextQuestion() {
  if (currentQuestionIndex + 1 >= questions.length) {
    alert("No more questions");
    return;
  }

  currentQuestionIndex++;
  const q = questions[currentQuestionIndex];
  revealed = Array(q.answers.length).fill(false);
  await updateState(q);
  renderQuestion();
}

async function finishGame() {
  await fetch("/api/set-state", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ showFinal: true, scores: state.scores })
  });
}

function triggerStrike() {
    fetch("/api/strike", { method: "POST" })
      .then(res => res.json())
      .then(console.log);
  }
  

async function updateState(question) {
  const payload = {
    question: question.question,
    answers: question.answers,
    revealed,
    scores: state.scores,
    round: currentQuestionIndex,
    showFinal: false
  };

  await fetch("/api/set-state", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  state = payload;
}


admin.js
