import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const createWindow = () => {
  try {
    const win = new BrowserWindow({
      width: 1200,
      height: 680,
      minWidth: 1000,
      minHeight: 560,
      title: 'Car Engineer: Character Tuning Studio',
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: false,
        nodeIntegration: true
      }
    });

    win.loadFile(path.join(__dirname, 'src', 'ui', 'characterStudio.html')).catch(err => {
      console.error('Failed to load characterStudio.html:', err);
    });
  } catch (error) {
    console.error('Error creating window:', error);
  }
};

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
