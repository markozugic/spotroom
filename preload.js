// simple preload — expose env/config in a safe way
const { contextBridge } = require('electron');

// Expose Electron API namespace (placeholder for future IPC)
contextBridge.exposeInMainWorld('electronAPI', {});

// Expose runtime configuration so the web app can read secrets without bundling them
// Provide window.__env.AGORA_APP_ID from process.env when running in Electron
try {
  const agoraAppId = process.env.AGORA_APP_ID;
  contextBridge.exposeInMainWorld('__env', {
    AGORA_APP_ID: agoraAppId,
  });
} catch (e) {
  // no-op
}
