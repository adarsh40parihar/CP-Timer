// Content script for Competitive Programming Timer

class ProblemTimer {
  constructor() {
    this.timerElement = null;
    this.timerInterval = null;
    this.startTime = null;
    this.elapsedTime = 0;
    this.problemId = null;
    this.problemName = null;
    this.platform = null;
    this.isPaused = false;
    this.isHidden = false;

    this.init();
  }

  init() {
    const info = this.extractProblemInfo();
    this.problemId = info.problemId;
    this.problemName = info.problemName;
    this.platform = info.platform;

    if (this.problemId && this.platform) {
      this.createTimerUI();
      this.loadSavedTime().then(() => {
        this.startTimer();
      });
    }

    chrome.runtime.onMessage.addListener((request) => {
      if (request.action === "startTimer" || request.action === "resumeTimer") {
        if (!this.isPaused) return;
        this.resumeTimer();
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.pauseTimer();
      } else {
        this.resumeTimer();
      }
    });

    window.addEventListener("beforeunload", () => {
      this.saveTime();
    });
  }

  extractProblemInfo() {
    const url = window.location.href;

    if (url.includes("codeforces.com")) {
      let match = url.match(/\/problemset\/problem\/(\d+)\/([A-Za-z0-9]+)/);
      if (match) {
        return {
          platform: "CF",
          problemId: `${match[1]}_${match[2]}`,
          problemName: this.extractCodeforcesName(),
        };
      }

      match = url.match(/\/contest\/(\d+)\/problem\/([A-Za-z0-9]+)/);
      if (match) {
        return {
          platform: "CF",
          problemId: `${match[1]}_${match[2]}`,
          problemName: this.extractCodeforcesName(),
        };
      }

      match = url.match(/\/gym\/(\d+)\/problem\/([A-Za-z0-9]+)/);
      if (match) {
        return {
          platform: "CF",
          problemId: `GYM_${match[1]}_${match[2]}`,
          problemName: this.extractCodeforcesName(),
        };
      }
    }

    if (url.includes("leetcode.com")) {
      const match = url.match(/\/problems\/([\w-]+)/);
      if (match) {
        return {
          platform: "LC",
          problemId: match[1],
          problemName: this.extractLeetCodeName(),
        };
      }
    }

    return { platform: null, problemId: null, problemName: null };
  }

  extractCodeforcesName() {
    const titleElement = document.querySelector(".title");
    return titleElement ? titleElement.textContent.trim() : "";
  }

  extractLeetCodeName() {
    const selectors = [
      '[data-cy="question-title"]',
      'a[class*="title"]',
      'div[class*="text-title"]',
      'span[class*="text-title"]',
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element?.textContent?.trim()) {
        return element.textContent.trim();
      }
    }

    return this.problemId
      ? this.problemId
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ")
      : "";
  }

  async loadSavedTime() {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { action: "getProblemTime", problemId: this.problemId },
        (response) => {
          if (!chrome.runtime.lastError && response?.timeSpent) {
            this.elapsedTime = response.timeSpent;
            this.updateDisplay();
          }
          resolve();
        }
      );
    });
  }

  createTimerUI() {
    this.timerElement = document.createElement("div");
    this.timerElement.id = "cf-timer-container";
    this.timerElement.classList.add("loading");

    this.timerElement.innerHTML = `
      <div class="cf-timer-drag" title="Drag to move">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 2L12 22M2 12L22 12M12 2L8 6M12 2L16 6M12 22L8 18M12 22L16 18M2 12L6 8M2 12L6 16M22 12L18 8M22 12L18 16"/>
        </svg>
      </div>
      <button class="cf-timer-play" id="cf-timer-toggle" title="Pause/Resume">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z"/>
        </svg>
      </button>
      <div class="cf-timer-display">
        <span id="cf-timer-time">Loading...</span>
      </div>
      <div class="cf-timer-actions">
        <button class="cf-timer-btn" id="cf-timer-visibility" title="Toggle visibility">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </button>
        <button class="cf-timer-btn" id="cf-timer-settings" title="Reset timer">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
          </svg>
        </button>
      </div>
    `;

    document.body.appendChild(this.timerElement);
    this.loadPosition();
    this.makeDraggable();
    this.addEventListeners();
  }

  addEventListeners() {
    const toggleBtn = document.getElementById("cf-timer-toggle");
    const visibilityBtn = document.getElementById("cf-timer-visibility");
    const settingsBtn = document.getElementById("cf-timer-settings");

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        this.isPaused ? this.resumeTimer() : this.pauseTimer();
      });
    }

    if (visibilityBtn) {
      visibilityBtn.addEventListener("click", () => {
        this.toggleVisibility();
      });
    }

    if (settingsBtn) {
      settingsBtn.addEventListener("click", () => {
        this.resetTimer();
      });
    }
  }

  makeDraggable() {
    const dragHandle = this.timerElement.querySelector(".cf-timer-drag");
    let isDragging = false;
    let startX, startY, startLeft, startTop;

    dragHandle.addEventListener("mousedown", (e) => {
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;

      const rect = this.timerElement.getBoundingClientRect();
      startLeft = rect.left;
      startTop = rect.top;

      dragHandle.style.cursor = "grabbing";
      e.preventDefault();
    });

    document.addEventListener("mousemove", (e) => {
      if (!isDragging) return;

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      const newLeft = Math.max(
        0,
        Math.min(
          startLeft + dx,
          window.innerWidth - this.timerElement.offsetWidth
        )
      );
      const newTop = Math.max(
        0,
        Math.min(
          startTop + dy,
          window.innerHeight - this.timerElement.offsetHeight
        )
      );

      this.timerElement.style.left = newLeft + "px";
      this.timerElement.style.top = newTop + "px";
      this.timerElement.style.right = "auto";
    });

    document.addEventListener("mouseup", () => {
      if (isDragging) {
        isDragging = false;
        dragHandle.style.cursor = "grab";
        this.savePosition();
      }
    });
  }

  savePosition() {
    const rect = this.timerElement.getBoundingClientRect();
    chrome.storage.local.set({
      timerPosition: { left: rect.left, top: rect.top },
    });
  }

  loadPosition() {
    chrome.storage.local.get(["timerPosition"], (data) => {
      if (data.timerPosition) {
        this.timerElement.style.left = data.timerPosition.left + "px";
        this.timerElement.style.top = data.timerPosition.top + "px";
        this.timerElement.style.right = "auto";
      }
    });
  }

  startTimer() {
    if (this.timerInterval) return;

    if (this.timerElement) {
      this.timerElement.classList.remove("loading");
    }
    this.startTime = Date.now();
    this.isPaused = false;
    this.updateToggleButton();
    this.updateDisplay();

    this.timerInterval = setInterval(() => {
      if (!this.isPaused) {
        this.updateDisplay();
      }
    }, 1000);
  }

  pauseTimer() {
    if (this.isPaused) return;

    this.isPaused = true;
    this.elapsedTime += Date.now() - this.startTime;
    if (this.timerElement) {
      this.timerElement.classList.add("paused");
    }
    this.saveTime();
    this.updateToggleButton();
  }

  resumeTimer() {
    if (!this.isPaused) return;

    this.isPaused = false;
    this.startTime = Date.now();
    if (this.timerElement) {
      this.timerElement.classList.remove("paused");
    }
    this.updateToggleButton();
  }

  resetTimer() {
    this.elapsedTime = 0;
    this.startTime = Date.now();
    this.saveTime();
    this.updateDisplay();
  }

  toggleVisibility() {
    this.isHidden = !this.isHidden;
    const display = this.timerElement.querySelector(".cf-timer-display");
    display.style.display = this.isHidden ? "none" : "flex";

    const btn = document.getElementById("cf-timer-visibility");
    btn.innerHTML = this.isHidden
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
          <line x1="1" y1="1" x2="23" y2="23"/>
        </svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>`;
  }

  updateToggleButton() {
    const btn = document.getElementById("cf-timer-toggle");
    if (btn) {
      btn.innerHTML = this.isPaused
        ? `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`
        : `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
      btn.title = this.isPaused ? "Resume" : "Pause";
    }
  }

  updateDisplay() {
    const timeElement = document.getElementById("cf-timer-time");
    if (timeElement) {
      timeElement.textContent = this.formatTime(this.getCurrentTime());
    }
  }

  getCurrentTime() {
    return this.isPaused
      ? this.elapsedTime
      : this.elapsedTime + (Date.now() - this.startTime);
  }

  formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds
        .toString()
        .padStart(2, "0")}`;
    }
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  }

  saveTime() {
    chrome.runtime.sendMessage(
      {
        action: "saveTime",
        problemId: this.problemId,
        timeSpent: this.getCurrentTime(),
        problemName: this.problemName,
        platform: this.platform,
      },
      () => {
        if (chrome.runtime.lastError) {
          // Silent fail
        }
      }
    );
  }
}

// Initialize
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => new ProblemTimer());
} else {
  new ProblemTimer();
}
