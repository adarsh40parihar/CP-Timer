// Background service worker for Competitive Programming Timer

const URL_PATTERNS = {
  codeforces: [
    /https:\/\/codeforces\.com\/problemset\/problem\/\d+\/[A-Za-z0-9]+/,
    /https:\/\/codeforces\.com\/contest\/\d+\/problem\/[A-Za-z0-9]+/,
    /https:\/\/codeforces\.com\/gym\/\d+\/problem\/[A-Za-z0-9]+/,
  ],
  leetcode: [/https:\/\/leetcode\.com\/problems\/[\w-]+\/?/],
};

// Listen for tab updates
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url) {
    const { platform, problemId } = extractProblemInfo(tab.url);

    if (platform && problemId) {
      chrome.tabs
        .sendMessage(tabId, {
          action: "startTimer",
          problemId,
          platform,
        })
        .catch(() => {});
    }
  }
});

// Listen for tab activation
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (!tab.url) return;

    const { platform, problemId } = extractProblemInfo(tab.url);

    if (platform && problemId) {
      chrome.tabs
        .sendMessage(activeInfo.tabId, {
          action: "resumeTimer",
          problemId,
          platform,
        })
        .catch(() => {});
    }
  } catch (e) {
    // Tab might not exist
  }
});

// Extract problem information from URL
function extractProblemInfo(url) {
  // Check Codeforces
  if (URL_PATTERNS.codeforces.some((pattern) => pattern.test(url))) {
    let match = url.match(/\/problemset\/problem\/(\d+)\/([A-Za-z0-9]+)/);
    if (match) return { platform: "CF", problemId: `${match[1]}_${match[2]}` };

    match = url.match(/\/contest\/(\d+)\/problem\/([A-Za-z0-9]+)/);
    if (match) return { platform: "CF", problemId: `${match[1]}_${match[2]}` };

    match = url.match(/\/gym\/(\d+)\/problem\/([A-Za-z0-9]+)/);
    if (match)
      return { platform: "CF", problemId: `GYM_${match[1]}_${match[2]}` };
  }

  // Check LeetCode
  if (URL_PATTERNS.leetcode.some((pattern) => pattern.test(url))) {
    const match = url.match(/\/problems\/([\w-]+)/);
    if (match) return { platform: "LC", problemId: match[1] };
  }

  return { platform: null, problemId: null };
}

// Handle messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case "saveTime":
      saveTimeData(
        request.problemId,
        request.timeSpent,
        request.problemName,
        request.platform
      ).then(() => sendResponse({ success: true }));
      return true;

    case "getHistory":
      getHistory().then((history) => sendResponse(history));
      return true;

    case "clearHistory":
      clearHistory().then(() => sendResponse({ success: true }));
      return true;

    case "getProblemTime":
      getProblemTime(request.problemId).then((data) => sendResponse(data));
      return true;
  }
});

// Save time data
async function saveTimeData(problemId, timeSpent, problemName, platform) {
  const data = await chrome.storage.local.get(["problemHistory"]);
  const history = data.problemHistory || {};

  history[problemId] = {
    problemId,
    problemName: problemName || problemId,
    timeSpent,
    platform: platform || "CF",
    lastVisited: Date.now(),
  };

  await chrome.storage.local.set({ problemHistory: history });
}

// Get all history
async function getHistory() {
  const data = await chrome.storage.local.get(["problemHistory"]);
  return data.problemHistory || {};
}

// Clear history
async function clearHistory() {
  await chrome.storage.local.set({ problemHistory: {} });
}

// Get time for specific problem
async function getProblemTime(problemId) {
  const data = await chrome.storage.local.get(["problemHistory"]);
  const history = data.problemHistory || {};
  return history[problemId] || null;
}
