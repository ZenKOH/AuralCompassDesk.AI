import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("auralCompass", {
  getVersion: (): Promise<string> => ipcRenderer.invoke("app:get-version"),
  exportData: (content: string): Promise<{ saved: boolean; path?: string }> =>
    ipcRenderer.invoke("data:export", content),
});
