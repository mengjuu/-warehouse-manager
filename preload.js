const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('store', {
  getStockList: () => ipcRenderer.invoke('getStockList'),
  saveStockList: (list) => ipcRenderer.invoke('saveStockList', list)
})
