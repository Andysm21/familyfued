// let questions = [];
// let config = {};
// let currentRound = 0;
// let currentQuestion = null;
// let revealedAnswers = [];
// let scores = {};
// let usedTeams = new Set();
// let activeTeamIndex = 0;
// let currentStreakTeam = null;
// let connectedTeams = [];
// let activeTeams = [];
// let gameOver = false;

// window.handleAnswer = handleAnswer;

// document.addEventListener("DOMContentLoaded", async () => {
//   await loadGameData();
//   renderScoreboard();
//   setupButtons();
//   startPollingTeams();
//   startPolling();
// });

// async function loadGameData() {
//   const qRes = await fetch("/api/questions");
//   questions = await qRes.json();

//   const cRes = await fetch("/api/config");
//   config = await cRes.json();

//   config.teams.forEach((team) => (scores[team] = 0));
// }

// function setupButtons() {
//   document.getElementById("start-round").onclick = startRound;
//   document.getElementById("next-round").disabled = true;

//   document.getElementById("next-round").onclick = () => {
//     if (!revealedAnswers.every(Boolean)) {
//       announce("Reveal all answers before next round.");
//       return;
//     }

//     if (gameOver) {
//       announce("🏁 Game already ended.");
//       return;
//     }

//     if (currentRound >= questions.length) {
//       announce("🏁 Game Over!");
//       showLeaderboard();
//       gameOver = true;
//       return;
//     }

//     currentRound++;
//     startRound();
//   };

//   document.getElementById("reveal-answers").onclick = () => {
//     if (!currentQuestion) return;

//     revealedAnswers = Array(currentQuestion.answers.length).fill(true);
//     renderAnswers();
//     updateNextRoundButton();
//     syncActiveTeam(null);
//     announce("✅ All answers revealed.");

//     setTimeout(() => {
//       document.getElementById("reveal-answers").disabled = false;
//       updateNextRoundButton();
//     }, 1000);
//   };

//   document.getElementById("finish-game").onclick = async () => {
//     if (gameOver) {
//       console.log("🟡 Finish Game clicked, but game already over");
//       announce("🏁 Game already ended.");
//       return;
//     }

//     console.log("🟥 Finish Game triggered");

//     try {
//       const res = await fetch("/api/state");
//       const { joined } = await res.json();
//       connectedTeams = [...joined];
//       console.log("✅ Synced connectedTeams before ending:", connectedTeams);
//     } catch (err) {
//       console.error("❌ Failed to sync teams before leaderboard:", err);
//     }

//     gameOver = true;
//     announce("🏁 Game manually ended.");
//     showLeaderboard();

//     document.getElementById("next-round").disabled = true;
//     document.getElementById("reveal-answers").disabled = true;
//     document.getElementById("start-round").disabled = true;
//     document.getElementById("finish-game").disabled = true;
//   };
// }

// function startRound() {
//   if (currentRound >= questions.length) {
//     announce("🏁 Game over!");
//     return;
//   }

//   activeTeams = config.teams.filter((t) => connectedTeams.includes(t));

//   if (activeTeams.length === 0) {
//     announce("⛔ No teams joined.");
//     return;
//   }

//   currentQuestion = questions[currentRound];
//   revealedAnswers = Array(currentQuestion.answers.length).fill(false);
//   usedTeams = new Set();
//   activeTeamIndex = 0;
//   currentStreakTeam = activeTeams[activeTeamIndex];

//   document.getElementById("question-text").textContent =
//     currentQuestion.question;
//   renderAnswers();
//   updateTeamCards();
//   syncActiveTeam(currentStreakTeam);
//   updateNextRoundButton();
//   announce(`🔄 Round ${currentRound + 1}`);
//   announce(`👉 ${currentStreakTeam}'s turn`);
// }

// function renderAnswers() {
//   const ul = document.getElementById("answers-list");
//   ul.innerHTML = "";
//   currentQuestion.answers.forEach((ans, i) => {
//     const li = document.createElement("li");
//     li.textContent = revealedAnswers[i]
//       ? `${i + 1}. ${ans.text} - ${ans.points} pts`
//       : `${i + 1}. __________`;
//     if (revealedAnswers[i]) li.classList.add("revealed");
//     ul.appendChild(li);
//   });
// }

// function updateNextRoundButton() {
//   const btn = document.getElementById("next-round");
//   btn.disabled = !revealedAnswers.every(Boolean);
// }

// function renderScoreboard() {
//   const container = document.getElementById("teams-container");
//   container.innerHTML = "";
//   config.teams.forEach((team, idx) => {
//     const div = document.createElement("div");
//     div.classList.add("team-card", "dimmed");
//     div.id = `team-${idx}`;
//     div.textContent = `${team}\n${scores[team]} pts`;
//     container.appendChild(div);
//   });
//   updateTeamCards();
// }

// function updateTeamCards() {
//   config.teams.forEach((team, idx) => {
//     const card = document.getElementById(`team-${idx}`);
//     card.classList.remove("active", "dimmed");

//     if (!connectedTeams.includes(team)) {
//       card.classList.add("dimmed");
//     }

//     if (team === currentStreakTeam) {
//       card.classList.add("active");
//     }

//     card.textContent = `${team}\n${scores[team]} pts`;
//   });

//   syncActiveTeam(currentStreakTeam);
// }

// function announce(message, duration = 2000) {
//   const el = document.getElementById("announcer");
//   el.textContent = message;
//   el.classList.add("announcer-show");
//   setTimeout(() => el.classList.remove("announcer-show"), duration);
// }

// function showStrike() {
//   const overlay = document.getElementById("strike-overlay");
//   overlay.classList.add("strike-visible");
//   setTimeout(() => overlay.classList.remove("strike-visible"), 1500);
// }

// function showActionPopup(message, type = "correct") {
//   const el = document.getElementById("action-popup");
//   el.textContent = message;
//   el.className = `show ${type}`;
//   setTimeout(() => {
//     el.className = "";
//   }, 2000);
// }

// function showLeaderboard() {
//   console.log("📊 showLeaderboard() called");
//   const filtered = Object.entries(scores).filter(([team]) =>
//     connectedTeams.includes(team)
//   );
//   console.log("🏅 Filtered teams for leaderboard:", filtered);

//   const sorted = filtered.sort((a, b) => b[1] - a[1]);
//   const ul = document.getElementById("leaderboard-list");
//   ul.innerHTML = "";

//   if (sorted.length === 0) {
//     const li = document.createElement("li");
//     li.textContent = "No scores to display yet.";
//     ul.appendChild(li);
//   } else {
//     sorted.forEach(([team, score]) => {
//       const li = document.createElement("li");
//       li.textContent = `${team}: ${score} pts`;
//       ul.appendChild(li);
//     });
//   }

//   document.getElementById("leaderboard").classList.remove("hidden");

//   // 🎉 CONFETTI
//   const duration = 2 * 1000;
//   const animationEnd = Date.now() + duration;
//   const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1004 };

//   const interval = setInterval(function () {
//     const timeLeft = animationEnd - Date.now();
//     if (timeLeft <= 0) {
//       return clearInterval(interval);
//     }
//     confetti(Object.assign({}, defaults, {
//       particleCount: 30,
//       origin: { x: Math.random(), y: Math.random() - 0.2 }
//     }));
//   }, 250);
// }

// // ✅ Answer Handling
// function handleAnswer({ team, answer }) {
//   if (team !== currentStreakTeam) {
//     announce(`⛔ ${team} answered out of turn`);
//     return;
//   }

//   const answerIdx = currentQuestion.answers.findIndex(
//     (a, i) =>
//       a.text.toLowerCase() === answer.trim().toLowerCase() &&
//       !revealedAnswers[i]
//   );

//   if (answerIdx !== -1) {
//     revealedAnswers[answerIdx] = true;
//     scores[team] += currentQuestion.answers[answerIdx].points;
//     announce(
//       `✅ ${team}: "${answer}" (+${currentQuestion.answers[answerIdx].points})`
//     );
//     showActionPopup(`${team} answered correctly!`, "correct");
//     renderAnswers();
//     renderScoreboard();
//     updateNextRoundButton();
//     return; // same team continues
//   }

//   // ❌ Wrong answer
//   announce(`❌ ${team}: "${answer}" is wrong`);
//   showActionPopup(`${team} answered incorrectly!`, "wrong");
//   showStrike();
//   usedTeams.add(activeTeamIndex);

//   let looped = 0;
//   do {
//     activeTeamIndex = (activeTeamIndex + 1) % activeTeams.length;
//     looped++;
//     if (looped > activeTeams.length) {
//       usedTeams.clear();
//       break;
//     }
//   } while (usedTeams.has(activeTeamIndex));

//   currentStreakTeam = activeTeams[activeTeamIndex];

//   setTimeout(() => {
//     syncActiveTeam(currentStreakTeam);
//     updateTeamCards();
//     announce(`👉 ${currentStreakTeam}'s turn`);
//   }, 1600);

//   if (revealedAnswers.every(Boolean)) {
//     announce("🎉 All answers revealed!");
//     syncActiveTeam(null);
//     updateNextRoundButton();
//   }
// }

// // ✅ Server Polling
// function startPollingTeams() {
//   setInterval(async () => {
//     const res = await fetch("/api/state");
//     const { joined } = await res.json();

//     if (JSON.stringify(joined) !== JSON.stringify(connectedTeams)) {
//       connectedTeams = joined;
//       document.getElementById(
//         "round-info"
//       ).innerHTML = `<strong>Teams Joined:</strong> ${connectedTeams.join(", ")}`;
//       updateTeamCards();
//     }
//   }, 1000);
// }

// function startPolling() {
//   setInterval(async () => {
//     const stateRes = await fetch("/api/state");
//     const { joined, activeTeam } = await stateRes.json();

//     if (JSON.stringify(joined) !== JSON.stringify(connectedTeams)) {
//       connectedTeams = joined;
//       document.getElementById(
//         "round-info"
//       ).innerHTML = `<strong>Teams Joined:</strong> ${connectedTeams.join(", ")}`;
//       updateTeamCards();
//     }

//     const answerRes = await fetch("/api/answers");
//     const answers = await answerRes.json();
//     answers.forEach(handleAnswer);
//   }, 1000);
// }

// function syncActiveTeam(teamName) {
//   fetch("/api/set-active-team", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ team: teamName || null }),
//   });
// }
