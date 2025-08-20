const { app, BrowserWindow } = require("electron");
const path = require("path");

// Start Express/Socket.io server
require("./server.js");

let gameWindow, adminWindow;

function createWindows() {
  const resourcePath = app.isPackaged
    ? path.join(process.resourcesPath, "public")
    : path.join(__dirname, "public");

  // Game window
  gameWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "Family Feud - Game Screen",
    webPreferences: { nodeIntegration: false }
  });
  gameWindow.loadFile(path.join(resourcePath, "index.html"));

  // Admin window
  adminWindow = new BrowserWindow({
    width: 800,
    height: 600,
    title: "Family Feud - Admin Panel",
    webPreferences: { nodeIntegration: false }
  });
  adminWindow.loadFile(path.join(resourcePath, "admin.html"));
}

app.whenReady().then(() => {
  createWindows();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindows();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

