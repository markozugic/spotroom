// ...existing code...
// simple preload — expose nothing for now, or add required IPC bridges here
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('electronAPI', {});