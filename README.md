# 🐱 Cat Reminder App

A cute desktop notification app that reminds you with a virtual cat pop-up! Set reminders and get adorable cat notifications at your desired times.

## Features

✨ **Key Features:**
- 🎯 Set reminders with custom time and message
- 🐱 Virtual cat pops up with cute animations for reminders
- 💾 Persistent storage - reminders are saved even after restart
- 🎨 Beautiful gradient UI with smooth animations
- ⏰ Multiple reminders support
- 🗑️ Easy reminder management (add/delete)

## Installation & Setup

### Prerequisites
- Node.js 18+ (download from https://nodejs.org/)
- Git

### Quick Start

1. **Navigate to project directory**
   ```bash
   cd cat-reminder-app
   ```

2. **Install dependencies** (already done in setup)
   ```bash
   npm install
   ```

3. **Run the app in development mode**
   ```bash
   npm run dev
   ```
   This will start Vite dev server and Electron app automatically.

4. **Build for production**
   ```bash
   npm run build
   npm run dist
   ```

## Usage

### Creating a Reminder
1. Open the app
2. Enter **Reminder Title** (required) - e.g., "Take a break"
3. Add **Message** (optional) - e.g., "Stretch and hydrate"
4. Set **Time** using the time picker (24-hour format)
5. Click **"Add Reminder 🐱"**

### Managing Reminders
- Your active reminders appear in the right panel
- Click the **✕** button on any reminder to delete it
- Reminders persist automatically

### When a Reminder Triggers
- A cute cat emoji pops up in the bottom-right corner
- Your reminder title and message are displayed
- The cat bounces around in a fun animation for 5 seconds
- Paws tap at the bottom for extra cuteness!

## Project Structure

```
cat-reminder-app/
├── public/
│   ├── electron.js          # Main Electron process
│   └── preload.js           # Preload script for IPC
├── src/
│   ├── components/
│   │   ├── ReminderForm.tsx     # Form to create reminders
│   │   ├── ReminderList.tsx     # Display active reminders
│   │   └── CatNotification.tsx  # Cute cat popup
│   ├── styles/
│   │   ├── ReminderForm.css     # Form styling
│   │   ├── ReminderList.css     # List styling
│   │   └── CatNotification.css  # Cat animation styling
│   ├── App.tsx              # Main app component
│   ├── App.css              # App styling
│   ├── types.ts             # TypeScript types
│   └── main.tsx             # Entry point
├── package.json             # Project dependencies
└── vite.config.ts           # Vite configuration
```

## Available Scripts

- `npm run dev` - Start dev server + Electron
- `npm run build` - Build React app for production
- `npm run electron` - Run Electron only
- `npm run dist` - Build distributable package
- `npm run lint` - Run linter

## Technologies Used

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Electron 43** - Desktop app framework
- **Vite** - Fast build tool
- **sql.js** - In-app database (SQLite)
- **UUID** - Unique ID generation

## Database

Reminders are stored locally using sql.js (JavaScript SQLite):
- Location: `~/<AppData>/reminders.db` (Windows) or `~/Library/Application Support/cat-reminder-app/reminders.db` (macOS)
- Automatic saving on every change
- Portable and offline-first

## Features & Animation Details

### Cat Notification Animation
- Random cat emoji (😺 😸 😻 😽 😼)
- Bouncing animation
- Tapping paws at the bottom
- Smooth slide-in/slide-out transitions
- Auto-dismisses after 5 seconds

### UI/UX
- Gradient backgrounds (purple to blue theme)
- Responsive design (works on different screen sizes)
- Smooth hover effects and transitions
- Clean, modern interface

## Troubleshooting

### App won't start
- Make sure Node.js is installed: `node --version`
- Clear cache: `npm cache clean --force`
- Reinstall: `rm -rf node_modules package-lock.json && npm install`

### Reminders not triggering
- Check your system time is correct
- Ensure the app is running when the reminder time comes
- The app checks every 30 seconds, so reminders trigger within 30 seconds

### Database errors
- Delete `reminders.db` file to reset
- App will create a new database on next launch
- This will clear all saved reminders

## Future Enhancements

🚀 Possible additions:
- Multiple cat skins/styles
- Sound notifications
- Snooze functionality
- Recurring reminders (daily, weekly)
- Custom notifications with images
- System tray minimize
- Dark mode theme
- Import/export reminders

## License

MIT - Feel free to use and modify!

## Contributing

Found a bug or have a feature idea? Feel free to contribute!

---

Made with 💜 and lots of 🐱 meows!
