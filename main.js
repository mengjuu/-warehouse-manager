const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const fs = require('fs')

let dataPath = ''

function getDataPath() {
  if (!dataPath) {
    const userData = app.getPath('userData')
    dataPath = path.join(userData, 'stockData.json')
  }
  return dataPath
}

function readStockList() {
  try {
    const file = getDataPath()
    if (!fs.existsSync(file)) return []
    const raw = fs.readFileSync(file, 'utf-8')
    return JSON.parse(raw)
  } catch (e) {
    return []
  }
}

function writeStockList(list) {
  const file = getDataPath()
  fs.writeFileSync(file, JSON.stringify(list, null, 2), 'utf-8')
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 860,
    minHeight: 560,
    title: '智能仓库管理',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  win.setMenuBarVisibility(false)
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'))
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

ipcMain.handle('getStockList', () => {
  return readStockList()
})

ipcMain.handle('saveStockList', (_event, list) => {
  writeStockList(list)
  return true
})
