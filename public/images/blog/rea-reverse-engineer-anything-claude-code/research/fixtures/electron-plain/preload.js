const { contextBridge, ipcRenderer } = require('electron')

const CH_DELETE = 'notes:delete'

contextBridge.exposeInMainWorld('notes', {
  search: (query) => ipcRenderer.invoke('notes:search', query),
  save: (note) => ipcRenderer.send('notes:save', note),
  remove: (idx) => ipcRenderer.invoke(CH_DELETE, idx),
  run: (op) => ipcRenderer.invoke('notes:' + op)
})
