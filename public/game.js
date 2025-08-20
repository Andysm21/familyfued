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
    const state = await fetch("/api/game-state").then(res => res.json());
  
    const questionDiv = document.getElementById("question");
    const list = document.getElementById("answers-list");
    const scoreboard = document.getElementById("scoreboard");
    const leaderboard = document.getElementById("leaderboard");
    const main = document.getElementById("main");
  
    // Handle strike
    if (state.showStrike) {
      showStrike();
    }
  
    // Show final leaderboard
    if (state.showFinal) {
      questionDiv.remove();
      main.remove();
      list.remove();
      list.innerHTML = "";
    
      // Style scoreboard for center alignment
      scoreboard.classList.add("final-mode");
      scoreboard.style.position = "fixed";
      scoreboard.style.top = "50%";
      scoreboard.style.left = "50%";
      scoreboard.style.transform = "translate(-50%, -50%)";
      scoreboard.style.width = "auto";
      scoreboard.style.height = "auto";
    
      scoreboard.innerHTML = "<h2>🏆 Leaderboard</h2>";
    
      const sorted = Object.entries(state.scores).sort((a, b) => b[1] - a[1]);
      sorted.forEach(([team, score], i) => {
        const div = document.createElement("div");
        div.className = "score-line";
        div.innerHTML = `<span class="rank">#${i + 1}</span> 
                         <span class="team"> ${team}</span> 
                         <span class="pts"> : ${score} pts</span>`;
        scoreboard.appendChild(div);
      });
    
      return;
    }
    
    
  
    // Render question
    questionDiv.textContent = state.question || "Waiting for question...";
  
    // Render answers in 2 columns
    list.innerHTML = "";
    const leftCol = document.createElement("ul");
    const rightCol = document.createElement("ul");
    leftCol.classList.add("answers-col");
    rightCol.classList.add("answers-col");
  
    state.answers.forEach((a, i) => {
      const li = document.createElement("li");
      li.textContent = state.revealed[i]
        ? `${a.text} - ${a.points} pts`
        : "________";
  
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
  
    // Render scoreboard on the right
    scoreboard.classList.remove("hidden");
    scoreboard.innerHTML = "<h3>Scoreboard</h3><ul id='score-list'></ul>";
    const scoreList = scoreboard.querySelector("#score-list");
  
    Object.entries(state.scores)
      .sort(([, a], [, b]) => b - a)
      .forEach(([team, score]) => {
        const li = document.createElement("li");
        li.textContent = `${team}: ${score} pts`;
        scoreList.appendChild(li);
      });
  }
  

// Start polling every second
setInterval(loadGame, 1000);


game.js
