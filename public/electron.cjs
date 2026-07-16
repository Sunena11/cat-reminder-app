const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const initSqlJs = require('sql.js');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Load cat image as base64
const CAT_IMAGE_BASE64 = fs.readFileSync(path.join(__dirname, 'cat-base64.txt'), 'utf-8');

let mainWindow;
let notificationWindow;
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

function createNotificationWindow(title, message) {
  if (notificationWindow) {
    notificationWindow.close();
  }

  notificationWindow = new BrowserWindow({
    width: 400,
    height: 520,
    alwaysOnTop: true,
    frame: false,
    transparent: true,
    skipTaskbar: true,
    focusable: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      sandbox: true,
    },
  });

  const displays = screen.getAllDisplays();
  const primaryDisplay = displays[0];
  const { width, height } = primaryDisplay.workAreaSize;
  
  notificationWindow.setPosition(
    Math.round(width - 430),
    Math.round(height - 550)
  );

  const notificationHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: transparent;
          overflow: hidden;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          padding: 20px 0;
        }
        
        .container {
          position: relative;
          width: 350px;
          height: 420px;
          animation: popIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        
        @keyframes popIn {
          from {
            transform: scale(0.3) translateY(100px);
            opacity: 0;
          }
          to {
            transform: scale(1) translateY(0);
            opacity: 1;
          }
        }
        
        @keyframes popOut {
          from {
            transform: scale(1) translateY(0);
            opacity: 1;
          }
          to {
            transform: scale(0.3) translateY(100px);
            opacity: 0;
          }
        }
        
        .speech-bubble {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          background: white;
          border: 3px solid #667eea;
          border-radius: 20px;
          padding: 12px 16px;
          max-width: 280px;
          text-align: center;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
          animation: messageFadeIn 0.6s ease-out 0.2s both;
          z-index: 10;
        }
        
        .speech-bubble::after {
          content: '';
          position: absolute;
          bottom: -15px;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 0;
          border-left: 15px solid transparent;
          border-right: 0px solid transparent;
          border-top: 15px solid white;
        }
        
        .speech-bubble h3 {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 700;
          color: #667eea;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .speech-bubble p {
          margin: 4px 0 0 0;
          font-size: 0.85rem;
          color: #666;
          line-height: 1.3;
          white-space: normal;
          max-height: 40px;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        @keyframes messageFadeIn {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }
        
        .cat {
          position: relative;
          width: 280px;
          height: 340px;
          margin: 0 auto;
          margin-top: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .cat-image {
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center;
          filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.15));
          animation: catBounce 1.5s ease-in-out infinite;
        }
        
        @keyframes catBounce {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-8px) scale(1.02); }
        }
        
        .close-btn {
          position: absolute;
          top: -30px;
          right: 0;
          background: rgba(255, 255, 255, 0.9);
          border: 2px solid #667eea;
          color: #667eea;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 1.2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          font-weight: bold;
          z-index: 20;
        }
        
        .close-btn:hover {
          background: #667eea;
          color: white;
          transform: scale(1.1);
        }
      </style>
    </head>
    <body>
      <div class="container">
        <button class="close-btn" id="closeBtn">âœ•</button>
        
        <div class="speech-bubble">
          <h3>ðŸ”” ${title}</h3>
          ${message ? '<p>' + message + '</p>' : ''}
        </div>
        
        <div class="cat">
          <img class="cat-image" src="${'data:image/jpeg;base64,' + CAT_IMAGE_BASE64}" alt="Cat Reminder">
        </div>
      </div>
      
      <script>
        const closeBtn = document.getElementById('closeBtn');
        
        closeBtn.addEventListener('click', () => {
          document.querySelector('.container').style.animation = 'popOut 0.4s ease-in forwards';
          setTimeout(() => window.close(), 400);
        });
        
        setTimeout(() => {
          document.querySelector('.container').style.animation = 'popOut 0.4s ease-in forwards';
          setTimeout(() => window.close(), 400);
        }, 8000);
      </script>
    </body>
    </html>
  `;

  notificationWindow.loadURL('data:text/html;charset=UTF-8,' + encodeURIComponent(notificationHtml));
  
  notificationWindow.on('closed', () => {
    notificationWindow = null;
  });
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

function scheduleReminder(id, time) {
  const checkInterval = setInterval(() => {
    const now = new Date();
    const [hours, minutes] = time.split(':').map(Number);
    
    if (now.getHours() === hours && now.getMinutes() === minutes) {
      const result = db.exec('SELECT * FROM reminders WHERE id = ?', [id]);
      if (result.length > 0) {
        const row = result[0].values[0];
        showCatNotification(row[1], row[2]);
      }
      clearInterval(checkInterval);
      delete reminderIntervals[id];
    }
  }, 30000);

  reminderIntervals[id] = checkInterval;
}

function showCatNotification(title, message) {
  createNotificationWindow(title, message);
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
