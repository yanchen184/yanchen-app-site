const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('node:path')

const notes = []
const CH_DELETE = 'notes:delete'

function createWindow () {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  })
  win.loadFile('index.html')
}

ipcMain.handle('notes:search', (_event, query) => notes.filter((n) => n.includes(query)))
ipcMain.on('notes:save', (_event, note) => { notes.push(note) })
ipcMain.handle(CH_DELETE, (_event, idx) => notes.splice(idx, 1))
ipcMain.handle('notes:export', () => JSON.stringify(notes))

app.whenReady().then(createWindow)
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
