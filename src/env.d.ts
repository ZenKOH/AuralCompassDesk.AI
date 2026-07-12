/// <reference types="vite/client" />

interface Window {
  auralCompass?: {
    getVersion: () => Promise<string>;
    exportData: (content: string) => Promise<{ saved: boolean; path?: string }>;
  };
}
