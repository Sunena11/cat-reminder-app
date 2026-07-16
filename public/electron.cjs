const { app, BrowserWindow, ipcMain, Notification } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const initSqlJs = require('sql.js');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

let mainWindow;
let db;
let SQL;
let reminderIntervals = {};
const dbPath = path.join(app.getPath('userData'), 'reminders.db');

async function initDatabase() {
  SQL = await initSqlJs();
  
  let fileData;
  try {
    fileData = fs.readFileSync(dbPath);
  } catch (e) {
    console.log('No existing database, creating new');
  }

  db = new SQL.Database(fileData);
  
  db.run(`
    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      message TEXT,
      time TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      isActive INTEGER DEFAULT 1
    )
  `);

  saveDatabase();
}

function saveDatabase() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      enableRemoteModule: false,
    },
  });

  const startUrl = isDev
    ? 'http://localhost:5173'
    : `file://${path.join(__dirname, '../dist/index.html')}`;

  mainWindow.loadURL(startUrl);
  
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }
}

app.on('ready', async () => {
  await initDatabase();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers
ipcMain.handle('add-reminder', (event, reminder) => {
  const id = uuidv4();
  db.run(
    'INSERT INTO reminders (id, title, message, time) VALUES (?, ?, ?, ?)',
    [id, reminder.title, reminder.message, reminder.time]
  );
  saveDatabase();
  scheduleReminder(id, reminder.time);
  return id;
});

ipcMain.handle('get-reminders', () => {
  const result = db.exec('SELECT * FROM reminders WHERE isActive = 1 ORDER BY time');
  return result.length > 0 ? result[0].values.map(row => ({
    id: row[0],
    title: row[1],
    message: row[2],
    time: row[3],
    createdAt: row[4],
    isActive: row[5]
  })) : [];
});

ipcMain.handle('delete-reminder', (event, id) => {
  db.run('UPDATE reminders SET isActive = 0 WHERE id = ?', [id]);
  saveDatabase();
  if (reminderIntervals[id]) {
    clearInterval(reminderIntervals[id]);
    delete reminderIntervals[id];
  }
});

ipcMain.handle('show-cat-notification', (event, { title, message }) => {
  showCatNotification(title, message);
});

function scheduleReminder(id, time) {
  const checkInterval = setInterval(() => {
    const now = new Date();
    const [hours, minutes] = time.split(':').map(Number);
    
    if (now.getHours() === hours && now.getMinutes() === minutes) {
      const result = db.exec('SELECT * FROM reminders WHERE id = ?', [id]);
      if (result.length > 0) {
        const row = result[0].values[0];
        showCatNotification(row[1], row[2]);
        mainWindow.webContents.send('reminder-triggered', { id, title: row[1] });
      }
      clearInterval(checkInterval);
      delete reminderIntervals[id];
    }
  }, 30000);

  reminderIntervals[id] = checkInterval;
}

function showCatNotification(title, message) {
  const notification = new Notification({
    title: `🐱 ${title}`,
    body: message,
  });

  notification.show();
  mainWindow.webContents.send('cat-notification', { title, message });
}

// Initialize reminders on startup
ipcMain.handle('init-reminders', () => {
  const result = db.exec('SELECT * FROM reminders WHERE isActive = 1');
  const reminders = result.length > 0 ? result[0].values.map(row => ({
    id: row[0],
    title: row[1],
    message: row[2],
    time: row[3],
    createdAt: row[4],
    isActive: row[5]
  })) : [];
  reminders.forEach(reminder => {
    scheduleReminder(reminder.id, reminder.time);
  });
  return reminders;
});
