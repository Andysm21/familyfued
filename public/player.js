let teamName = null;
let myTurn = false;
let configTeams = [];

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const res = await fetch("/api/config");
    const config = await res.json();
    configTeams = config.teams;
  } catch (err) {
    alert("❌ Failed to load game config. Please try again later.");
    return;
  }

  await promptForValidTeam();

  document.getElementById("team-name").textContent = teamName;

  // Register player on server
  await fetch("/join", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ team: teamName })
  });

  document.getElementById("submit-answer").addEventListener("click", async () => {
    if (!myTurn) return;

    const input = document.getElementById("answer-input");
    const answer = input.value.trim();
    const msg = document.getElementById("message");
    if (!answer) return;

    try {
      const res = await fetch("/submit-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ team: teamName, answer })
      });

      if (res.ok) {
        msg.textContent = `✅ Answer submitted: ${answer}`;
        input.disabled = true;
        document.getElementById("submit-answer").disabled = true;
      } else {
        msg.textContent = "❌ Error submitting answer.";
      }
    } catch {
      msg.textContent = "🚫 Host not reachable.";
    }
  });

  pollTurnStatus();
});

async function promptForValidTeam() {
  while (true) {
    const input = prompt("Enter your team name (as defined by host):");
    if (!input) continue;

    const match = configTeams.find(
      (name) => name.trim().toLowerCase() === input.trim().toLowerCase()
    );

    if (match) {
      teamName = match; // preserve correct casing
      return;
    } else {
      alert(`❌ "${input}" is not a valid team name. Try again.`);
    }
  }
}

function pollTurnStatus() {
  setInterval(async () => {
    try {
      const res = await fetch("/api/state");
      const state = await res.json();
      const msg = document.getElementById("message");
      const input = document.getElementById("answer-input");
      const button = document.getElementById("submit-answer");

      const activeTeam = state.activeTeam;

      if (activeTeam === teamName) {
        myTurn = true;
        msg.textContent = "🎯 It's YOUR TURN!";
        input.disabled = false;
        button.disabled = false;
      } else {
        myTurn = false;
        msg.textContent = `⏳ Waiting for ${activeTeam || "game to start"}...`;
        input.disabled = true;
        button.disabled = true;
      }
    } catch (err) {
      console.error("Polling failed", err);
    }
  }, 1000);
}
