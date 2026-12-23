// HH:MM TriCalc — Electron main process
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 462,          // snug fit around the calculator (history closed)
    height: 752,
    minWidth: 360,
    minHeight: 480,
    title: 'HH:MM TriCalc',
    backgroundColor: '#2a2a2a',
    autoHideMenuBar: true,   // no menu bar
    show: false,             // avoid a flash while it sizes
    icon: path.join(__dirname, 'build', 'icon.ico'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.once('ready-to-show', () => win.show());
  win.on('closed', () => { win = null; });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
