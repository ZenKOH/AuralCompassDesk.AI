import { app, BrowserWindow, dialog, ipcMain, Menu, shell } from "electron";
import { writeFile } from "node:fs/promises";
import path from "node:path";

const isDevelopment = Boolean(process.env.VITE_DEV_SERVER_URL);

function createWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 980,
    minHeight: 680,
    backgroundColor: "#07191f",
    title: "AuralCompass Desk AI",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  window.once("ready-to-show", () => window.show());
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://github.com/ZenKOH/")) void shell.openExternal(url);
    return { action: "deny" };
  });
  window.webContents.on("will-navigate", (event, url) => {
    const allowed = isDevelopment
      ? url.startsWith("http://127.0.0.1:5173")
      : url.startsWith("file://");
    if (!allowed) event.preventDefault();
  });

  if (isDevelopment) {
    void window.loadURL(process.env.VITE_DEV_SERVER_URL as string);
  } else {
    void window.loadFile(path.join(__dirname, "../dist/index.html"));
  }
  return window;
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);

  ipcMain.handle("app:get-version", () => app.getVersion());
  ipcMain.handle("data:export", async (_event, content: string) => {
    const result = await dialog.showSaveDialog({
      title: "Export AuralCompass history",
      defaultPath: `auralcompass-history-${new Date().toISOString().slice(0, 10)}.json`,
      filters: [{ name: "JSON data", extensions: ["json"] }],
    });
    if (result.canceled || !result.filePath) return { saved: false };
    await writeFile(result.filePath, content, { encoding: "utf8", mode: 0o600 });
    return { saved: true, path: result.filePath };
  });

  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
