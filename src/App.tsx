import React, { useState, useEffect } from 'react'
import './App.css'
import ReminderForm from './components/ReminderForm'
import ReminderList from './components/ReminderList'
import CatNotification from './components/CatNotification'
import WalkingCatBanner from './components/WalkingCatBanner'
import type { Reminder } from './types'

declare global {
  interface Window {
    electronAPI: {
      addReminder: (reminder: Reminder) => Promise<string>
      getReminders: () => Promise<Reminder[]>
      deleteReminder: (id: string) => Promise<void>
      initReminders: () => Promise<Reminder[]>
      onCatNotification: (callback: (data: any) => void) => void
      onReminderTriggered: (callback: (data: any) => void) => void
    }
  }
}

function App() {
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [showCat, setShowCat] = useState(false)
  const [showWalkingCat, setShowWalkingCat] = useState(false)
  const [catMessage, setCatMessage] = useState({ title: '', message: '' })

  useEffect(() => {
    loadReminders()
    window.electronAPI?.onCatNotification((data) => {
      setCatMessage(data)
      setShowWalkingCat(true)
      setShowCat(true)
      setTimeout(() => {
        setShowCat(false)
      }, 5000)
    })
  }, [])

  const loadReminders = async () => {
    try {
      const loaded = await window.electronAPI?.initReminders()
      setReminders(loaded || [])
    } catch (err) {
      console.log('Running in dev mode without Electron')
    }
  }

  const handleAddReminder = async (reminder: Omit<Reminder, 'id' | 'createdAt' | 'isActive'>) => {
    try {
      const id = await window.electronAPI?.addReminder({ ...reminder, createdAt: new Date(), isActive: 1 })
      setReminders([...reminders, { ...reminder, id, createdAt: new Date(), isActive: 1 }])
    } catch (err) {
      console.log('Electron not available')
    }
  }

  const handleDeleteReminder = async (id: string) => {
    try {
      await window.electronAPI?.deleteReminder(id)
      setReminders(reminders.filter(r => r.id !== id))
    } catch (err) {
      console.log('Electron not available')
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🐱 Cat Reminder App</h1>
        <p>Set reminders and get cute cat notifications!</p>
      </header>

      <main className="app-main">
        <div className="container">
          <ReminderForm onAddReminder={handleAddReminder} />
          <ReminderList reminders={reminders} onDeleteReminder={handleDeleteReminder} />
        </div>
      </main>

      {showCat && <CatNotification title={catMessage.title} message={catMessage.message} />}
      {showWalkingCat && (
        <WalkingCatBanner
          title={catMessage.title}
          message={catMessage.message}
          onClose={() => setShowWalkingCat(false)}
        />
      )}
    </div>
  )
}

export default App
