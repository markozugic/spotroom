// ...existing code...
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

// Error Handling
process.on('uncaughtException', (error) => {
    console.error("Unexpected error: ", error);
});
function createWindow() {
    const win = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            // Make OAuth popups work in Electron
            // Allows window.open to create real native windows so Firebase Google popup can appear
            nativeWindowOpen: true,
            enableRemoteModule: false,
        }
    });

    const devUrl = 'http://localhost:4200';
    const builtIndex = path.join(__dirname, 'dist', 'spotroom', 'browser', 'index.html');

    if (fs.existsSync(builtIndex)) {
        // Serve the built files when available
        win.loadFile(builtIndex);
    } else {
        // Fallback to dev server
        win.loadURL(devUrl);
    }

    if (!app.isPackaged) {
        win.webContents.openDevTools({ mode: 'right' });
    }
}
// App Lifecycle
app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
