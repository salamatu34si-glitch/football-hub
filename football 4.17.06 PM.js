// ======================================
// FOOTBALL HUB - LIVE FOOTBALL SCORES
// ======================================

// Your API key is stored in config.js
const API_TOKEN = API_KEY;

// Football API address
const API_URL = "https://api.football-data.org/v4/matches";

// Find the website elements
const matchesContainer =
    document.querySelector("#matches-container") ||
    document.querySelector("#matches") ||
    document.querySelector(".matches-container");

const statusMessage = document.querySelector("#status-message");

// Current filter
let currentFilter = "all";

// Match statuses considered live
const LIVE_STATUSES = [
    "IN_PLAY",
    "PAUSED",
    "LIVE",
    "EXTRA_TIME",
    "PENALTY_SHOOTOUT"
];

// ======================================
// LOAD FOOTBALL SCORES
// ======================================

async function loadMatches() {

    if (!matchesContainer) {
        console.error("Matches container not found. Check your HTML.");
        return;
    }

    try {

        matchesContainer.innerHTML =
            "<p>Loading football scores...</p>";

        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                "X-Auth-Token": API_TOKEN
            }
        });

        console.log("API Status:", response.status);

        if (!response.ok) {
            throw new Error(
                "Football API error: " + response.status
            );
        }

        const data = await response.json();

        console.log("Football matches:", data);

        displayMatches(data.matches || []);

    } catch (error) {

        console.error("Football scores error:", error);

        matchesContainer.innerHTML = `
            <p class="error-message">
                Unable to retrieve football scores.
                Please check your API key or internet connection.
            </p>
        `;
    }
}

// ======================================
// DISPLAY MATCHES
// ======================================

function displayMatches(matches) {

    matchesContainer.innerHTML = "";

    const filteredMatches = matches.filter(match => {

        if (currentFilter === "live") {
            return LIVE_STATUSES.includes(match.status);
        }

        if (currentFilter === "finished") {
            return match.status === "FINISHED";
        }

        if (currentFilter === "upcoming") {
            return ["SCHEDULED", "TIMED"].includes(match.status);
        }

        return true;
    });

    if (filteredMatches.length === 0) {

        matchesContainer.innerHTML =
            "<p>No matches available in this category.</p>";

        return;
    }

    filteredMatches.forEach(match => {

        const homeTeam = match.homeTeam.name || "Home Team";
        const awayTeam = match.awayTeam.name || "Away Team";

        const homeScore = match.score.fullTime.home;
        const awayScore = match.score.fullTime.away;

        const isLive = LIVE_STATUSES.includes(match.status);

        const score = isLive ||
            match.status === "FINISHED" ?
            `${homeScore ?? 0} - ${awayScore ?? 0}` :
            "VS";

        const matchCard = document.createElement("div");

        matchCard.className = "match-card";

        matchCard.innerHTML = `
            <div class="match-info">
                <span class="competition">
                    ${match.competition.name}
                </span>

                <span class="match-status">
                    ${isLive ? "LIVE" : match.status}
                </span>
            </div>

            <div class="match-teams">

                <div class="team">
                    <strong>${homeTeam}</strong>
                </div>

                <div class="score">
                    ${score}
                </div>

                <div class="team">
                    <strong>${awayTeam}</strong>
                </div>

            </div>

            <div class="match-date">
                ${new Date(match.utcDate).toLocaleString()}
            </div>
        `;

        matchesContainer.appendChild(matchCard);

    });
}

// ======================================
// FILTER BUTTONS
// ======================================

document.querySelectorAll("[data-filter]").forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        document.querySelectorAll("[data-filter]").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        loadMatches();
    });

});

// ======================================
// AUTOMATIC SCORE REFRESH
// ======================================

loadMatches();

// Refresh scores every 60 seconds
setInterval(loadMatches, 60000);