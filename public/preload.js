const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  addReminder: (reminder) => ipcRenderer.invoke('add-reminder', reminder),
  getReminders: () => ipcRenderer.invoke('get-reminders'),
  deleteReminder: (id) => ipcRenderer.invoke('delete-reminder', id),
  initReminders: () => ipcRenderer.invoke('init-reminders'),
  onCatNotification: (callback) => ipcRenderer.on('cat-notification', (event, data) => callback(data)),
  onReminderTriggered: (callback) => ipcRenderer.on('reminder-triggered', (event, data) => callback(data)),
  showCatNotification: (data) => ipcRenderer.invoke('show-cat-notification', data),
});
