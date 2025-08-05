let strikeVisible = false;
let strikeShown = false;

function showStrike() {
    if (strikeVisible) return;
  
    strikeVisible = true;
  
    const strike = document.getElementById("strike-overlay");
    const buzzer = document.getElementById("buzzer-sound");
  
    // Play sound immediately (even if there's silence in it)
    if (buzzer) {
      buzzer.play().catch((e) => console.warn("🔇 Buzzer play failed:", e));
    }
  
    // Wait for ~1s before showing the ❌ to sync with buzzer sound
    setTimeout(() => {
      strike.classList.add("strike-visible");
  
      setTimeout(() => {
        strike.classList.remove("strike-visible");
        strikeVisible = false;
        strikeShown = false;
      }, 2500); // Keep visible for 2.5 seconds
    }, 1000); // Delay before showing ❌ (adjust based on silence duration)
  }
  

async function loadGame() {
  const state = await fetch("/api/game-state").then((res) => res.json());

  const questionDiv = document.getElementById("question");
  const list = document.getElementById("answers-list");
  const scoreboard = document.getElementById("scoreboard");

  if (state.showStrike && !strikeShown) {
    strikeShown = true;
    showStrike();
  }

  // Final leaderboard
  if (state.showFinal) {
    questionDiv.textContent = "🏁 Final Scores";
    list.innerHTML = "";
    scoreboard.classList.remove("hidden");
    scoreboard.innerHTML = "<h2>🏆 Leaderboard</h2>";

    const sorted = Object.entries(state.scores).sort((a, b) => b[1] - a[1]);
    sorted.forEach(([team, score], i) => {
      const div = document.createElement("div");
      div.className = "score-line";
      div.innerHTML = `<span class="rank">#${i + 1}</span> <span class="team">${team}</span> <span class="pts">${score} pts</span>`;
      scoreboard.appendChild(div);
    });
    return;
  }

  // Normal gameplay rendering
  questionDiv.textContent = state.question || "Waiting for question...";
  list.innerHTML = "";
  state.answers.forEach((a, i) => {
    const li = document.createElement("li");
    li.textContent = state.revealed[i]
      ? `${a.text} - ${a.points} pts`
      : "________";
    list.appendChild(li);
  });

  // Live scoreboard
  scoreboard.classList.remove("hidden");
  scoreboard.innerHTML = "<h3>📊 Scoreboard</h3>";

  Object.entries(state.scores)
    .sort(([, a], [, b]) => b - a)
    .forEach(([team, score]) => {
      const div = document.createElement("div");
      div.classList.add("score-entry");
      div.textContent = `${team}: ${score} pts`;
      scoreboard.appendChild(div);
    });
}

// Start polling every second
setInterval(loadGame, 1000);
