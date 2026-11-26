const teams = [
  { name: "Arsenal", rating: 88 }, { name: "Aston Villa", rating: 82 },
  { name: "Bournemouth", rating: 76 }, { name: "Brentford", rating: 77 },
  { name: "Brighton", rating: 81 }, { name: "Chelsea", rating: 84 },
  { name: "Crystal Palace", rating: 77 }, { name: "Everton", rating: 75 },
  { name: "Fulham", rating: 78 }, { name: "Liverpool", rating: 90 },
  { name: "Manchester City", rating: 93 }, { name: "Manchester United", rating: 83 },
  { name: "Newcastle United", rating: 84 }, { name: "Nottingham Forest", rating: 77 },
  { name: "Tottenham Hotspur", rating: 84 }, { name: "West Ham United", rating: 78 },
  { name: "Wolverhampton Wanderers", rating: 76 }
];

const homeSelect = document.querySelector("#homeTeam");
const awaySelect = document.querySelector("#awayTeam");
const form = document.querySelector("#predictionForm");
const result = document.querySelector("#predictionResult");
const historyBody = document.querySelector("#historyBody");
const historyKey = "ayPlPredictorHistory";

function populateTeams() {
  const options = teams.map(team => `<option value="${team.name}">${team.name}</option>`).join("");
  homeSelect.innerHTML = options;
  awaySelect.innerHTML = options;
  homeSelect.value = "Arsenal";
  awaySelect.value = "Liverpool";
}

function getHistory() {
  try { return JSON.parse(localStorage.getItem(historyKey)) || []; }
  catch { return []; }
}

function estimateProbabilities(homeName, awayName) {
  // A simple illustrative rating calculation for the static frontend demo.
  // Replace this function with an API call to a trained model for real predictions.
  const home = teams.find(team => team.name === homeName);
  const away = teams.find(team => team.name === awayName);
  const difference = (home.rating + 3) - away.rating; // small home advantage
  const homeWeight = Math.exp(difference / 12);
  const awayWeight = Math.exp(-difference / 12);
  const drawWeight = 0.78;
  const total = homeWeight + awayWeight + drawWeight;
  const values = [
    Math.round(homeWeight / total * 100),
    Math.round(drawWeight / total * 100),
    0
  ];
  values[2] = 100 - values[0] - values[1];
  return values;
}

function getLeadingOutcome(probabilities) {
  const labels = ["Home win", "Draw", "Away win"];
  const index = probabilities.indexOf(Math.max(...probabilities));
  return { label: labels[index], probability: probabilities[index] };
}

function showPrediction(home, away, probabilities) {
  document.querySelector("#resultFixture").textContent = `${home} vs ${away}`;
  const ids = ["home", "draw", "away"];
  probabilities.forEach((value, index) => {
    document.querySelector(`#${ids[index]}Probability`).textContent = `${value}%`;
    document.querySelector(`#${ids[index]}Bar`).style.width = `${value}%`;
  });
  result.classList.remove("hidden");
}

function renderHistory() {
  const history = getHistory();
  document.querySelector("#totalPredictions").textContent = history.length;
  if (!history.length) {
    historyBody.innerHTML = '<tr class="empty-row"><td colspan="4">No predictions yet. Generate your first prediction above.</td></tr>';
    document.querySelector("#topOutcome").textContent = "—";
    return;
  }

  const counts = history.reduce((all, item) => {
    all[item.outcome] = (all[item.outcome] || 0) + 1;
    return all;
  }, {});
  const topOutcome = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  document.querySelector("#topOutcome").textContent = topOutcome;

  historyBody.innerHTML = history.slice(0, 8).map(item => `
    <tr>
      <td><strong>${escapeHTML(item.home)} vs ${escapeHTML(item.away)}</strong></td>
      <td>${escapeHTML(item.date)}</td>
      <td><span class="outcome-pill">${escapeHTML(item.outcome)}</span></td>
      <td>${item.probability}%</td>
    </tr>`).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const home = homeSelect.value;
  const away = awaySelect.value;
  if (home === away) {
    alert("Please choose two different teams.");
    return;
  }

  const probabilities = estimateProbabilities(home, away);
  const leading = getLeadingOutcome(probabilities);
  showPrediction(home, away, probabilities);

  const dateValue = document.querySelector("#matchDate").value;
  const date = dateValue || "Not specified";
  const history = getHistory();
  history.unshift({
    home, away, date, outcome: leading.label,
    probability: leading.probability,
    createdAt: new Date().toISOString()
  });
  localStorage.setItem(historyKey, JSON.stringify(history.slice(0, 30)));
  renderHistory();
});

document.querySelector("#clearHistory").addEventListener("click", () => {
  if (!getHistory().length) return;
  if (confirm("Clear all saved predictions from this browser?")) {
    localStorage.removeItem(historyKey);
    renderHistory();
  }
});

document.querySelector("#menuButton").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("open");
});

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
    document.querySelector("#sidebar").classList.remove("open");
  });
});

const now = new Date();
document.querySelector("#todayDate").textContent = now.toLocaleDateString("en-GB", {
  day: "2-digit", month: "short", year: "numeric"
});
document.querySelector("#year").textContent = now.getFullYear();
document.querySelector("#matchDate").min = now.toISOString().slice(0, 10);
populateTeams();
renderHistory();
