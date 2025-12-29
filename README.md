# Competitive Programming Timer - Chrome Extension

A Chrome extension that automatically tracks the time you spend on Codeforces and LeetCode problems.

## Features

- ⏱️ **Auto-start Timer**: Timer automatically starts when you open any Codeforces or LeetCode problem
- 💾 **Persistent Tracking**: Time is saved even when you close the tab or browser
- 🎯 **Problem Detection**: Works with Codeforces (problemset, contest, gym) and LeetCode problems
- ⏸️ **Pause/Resume**: Pause the timer when you need a break
- 🔄 **Reset Timer**: Start fresh on any problem
- 📊 **History View**: See all tracked problems and total time spent
- 🔍 **Filter by Platform**: View problems by platform (All, Codeforces, or LeetCode)
- 🖱️ **Draggable Widget**: Position the timer anywhere on the page
- 🎨 **Beautiful UI**: Modern, sleek design that doesn't interfere with problem-solving

## Installation

### Method 1: Load Unpacked Extension (Developer Mode)

1. **Check Icons** (Icons are already included):

   - The `icons` folder should contain `icon16.png`, `icon48.png`, and `icon128.png`
   - If missing, open `generate-icons.html` in Chrome to generate them

2. **Load the Extension**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the `CF Timer` folder
   - The extension should now appear in your toolbar!

### Method 2: Using Pre-made Icons

If you don't want to generate icons, you can use any 16x16, 48x48, and 128x128 PNG images. Name them `icon16.png`, `icon48.png`, and `icon128.png` and place them in the `icons` folder.

## Usage

1. **Visit a Problem**: Navigate to any supported problem page:

   **Codeforces:**

   - `https://codeforces.com/problemset/problem/*/`
   - `https://codeforces.com/contest/*/problem/*`
   - `https://codeforces.com/gym/*/problem/*`

   **LeetCode:**

   - `https://leetcode.com/problems/*/`

2. **Timer Widget**: A timer widget will appear in the top-right corner showing:

   - Current time spent on the problem
   - Problem name/ID

3. **Controls**:

   - **⏸/▶**: Pause or resume the timer
   - **👁**: Toggle timer visibility
   - **⚙**: Reset timer for current problem

4. **Popup**: Click the extension icon in Chrome toolbar to:
   - View total problems tracked
   - See total time spent
   - Filter by platform (All/Codeforces/LeetCode)
   - Browse history of all problems
   - Click any problem to open it
   - Clear history

## File Structure

```
CF Timer/
├── manifest.json       # Extension configuration
├── background.js       # Service worker for background tasks
├── content.js          # Script injected into Codeforces pages
├── timer.css           # Styles for the timer widget
├── popup.html          # Extension popup UI
├── popup.css           # Popup styles
├── popup.js            # Popup functionality
├── generate-icons.html # Tool to generate PNG icons
├── icons/
│   ├── icon16.png      # 16x16 icon (toolbar)
│   ├── icon48.png      # 48x48 icon (extensions page)
│   └── icon128.png     # 128x128 icon (Chrome Web Store)
└── README.md           # This file
```

## Supported Platforms

The extension works on:

**Codeforces:**

- Problem set: `https://codeforces.com/problemset/problem/{contest}/{problem}`
- Contests: `https://codeforces.com/contest/{contest}/problem/{problem}`
- Gym: `https://codeforces.com/gym/{gym}/problem/{problem}`

**LeetCode:**

- Problems: `https://leetcode.com/problems/{problem-slug}/`

## Tips

- The timer pauses automatically when you switch to another tab
- Time is saved automatically every time you pause or leave the page
- You can drag the timer widget to any position on the screen
- Your position preference is remembered across sessions

## Privacy

This extension:

- Only runs on codeforces.com and leetcode.com
- Stores data locally in your browser
- Does not send any data to external servers
- Does not track your browsing history outside these platforms

## Troubleshooting

**Timer not showing?**

- Make sure you're on a valid problem page
- Try refreshing the page
- Check if the extension is enabled in `chrome://extensions/`

**Icons not loading?**

- Make sure PNG icon files exist in the `icons` folder
- Use the `generate-icons.html` tool to create them

## License

MIT License - Feel free to modify and distribute!

---

Happy coding! 🚀
