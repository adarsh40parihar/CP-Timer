document.addEventListener("DOMContentLoaded", () => {
  loadHistory();

  document.getElementById("clear-history").addEventListener("click", () => {
    if (confirm("Clear all timer history?")) {
      clearHistory();
    }
  });

  // Add filter buttons
  document.getElementById("filter-all").addEventListener("click", () => {
    loadHistory("all");
  });
  document.getElementById("filter-cf").addEventListener("click", () => {
    loadHistory("CF");
  });
  document.getElementById("filter-lc").addEventListener("click", () => {
    loadHistory("LC");
  });
});

async function loadHistory(filter = "all") {
  const response = await chrome.runtime.sendMessage({ action: "getHistory" });
  const history = response || {};

  displayHistory(history, filter);
  updateStats(history, filter);

  // Update active filter button
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.remove("active");
  });
  document.getElementById(`filter-${filter}`).classList.add("active");
}

function displayHistory(history, filter) {
  const historyList = document.getElementById("history-list");
  let entries = Object.values(history);

  // Apply filter
  if (filter !== "all") {
    entries = entries.filter((e) => e.platform === filter);
  }

  if (entries.length === 0) {
    historyList.innerHTML = `
      <div class="empty-state">
        <span>📝</span>
        <p>No problems tracked yet</p>
        <small>Start solving problems to track your time</small>
      </div>
    `;
    return;
  }

  entries.sort((a, b) => (b.lastVisited || 0) - (a.lastVisited || 0));

  historyList.innerHTML = entries
    .map((entry) => {
      const timeStr = formatTime(entry.timeSpent);
      const problemUrl = getProblemUrl(entry.problemId, entry.platform);
      const platformBadge =
        entry.platform === "LC"
          ? '<span class="platform-badge lc">LC</span>'
          : '<span class="platform-badge cf">CF</span>';

      return `
      <div class="history-item" data-url="${problemUrl}">
        <div class="problem-info">
          ${platformBadge}
          <div>
            <div class="problem-id">${entry.problemId}</div>
            <div class="problem-name">${
              entry.problemName || entry.problemId
            }</div>
          </div>
        </div>
        <div class="problem-time">${timeStr}</div>
      </div>
    `;
    })
    .join("");

  historyList.querySelectorAll(".history-item").forEach((item) => {
    item.addEventListener("click", () => {
      chrome.tabs.create({ url: item.dataset.url });
    });
  });
}

function updateStats(history, filter) {
  let entries = Object.values(history);

  if (filter !== "all") {
    entries = entries.filter((e) => e.platform === filter);
  }

  document.getElementById("total-problems").textContent = entries.length;

  const totalMs = entries.reduce(
    (sum, entry) => sum + (entry.timeSpent || 0),
    0
  );
  document.getElementById("total-time").textContent = formatTotalTime(totalMs);
}

function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function formatTotalTime(ms) {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

function getProblemUrl(problemId, platform) {
  if (platform === "LC") {
    return `https://leetcode.com/problems/${problemId}/`;
  }

  // Codeforces
  if (problemId.startsWith("GYM_")) {
    const parts = problemId.replace("GYM_", "").split("_");
    return `https://codeforces.com/gym/${parts[0]}/problem/${parts[1]}`;
  }

  const parts = problemId.split("_");
  if (parts.length === 2) {
    return `https://codeforces.com/problemset/problem/${parts[0]}/${parts[1]}`;
  }

  return "https://codeforces.com";
}

async function clearHistory() {
  await chrome.runtime.sendMessage({ action: "clearHistory" });
  loadHistory();
}
