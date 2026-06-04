const { app, BrowserWindow } = require('electron')
const path = require('node:path')

const createWindow = () => {
  try {
    const win = new BrowserWindow({
      width: 1024,
      height: 768,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: false, // Ensure consistency if needed
        nodeIntegration: true
      }
    })

    win.loadFile('index.html').catch(err => {
      console.error('Failed to load index.html:', err)
    })
  } catch (error) {
    console.error('Error creating window:', error)
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
