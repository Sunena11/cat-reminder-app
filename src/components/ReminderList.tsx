import React from 'react'
import type {Reminder} from '../types'
import '../styles/ReminderList.css'

interface ReminderListProps {
  reminders: Reminder[]
  onDeleteReminder: (id: string) => void
}

function ReminderList({ reminders, onDeleteReminder }: ReminderListProps) {
  if (reminders.length === 0) {
    return (
      <div className="reminder-list">
        <h2>Your Reminders</h2>
        <p className="empty-state">No reminders yet. Create one to get started! 🐱</p>
      </div>
    )
  }

  return (
    <div className="reminder-list">
      <h2>Your Reminders ({reminders.length})</h2>
      <div className="reminders-container">
        {reminders.map((reminder) => (
          <div key={reminder.id} className="reminder-card">
            <div className="reminder-time">{reminder.time}</div>
            <div className="reminder-content">
              <h3>{reminder.title}</h3>
              {reminder.message && <p>{reminder.message}</p>}
            </div>
            <button
              className="btn-delete"
              onClick={() => onDeleteReminder(reminder.id)}
              title="Delete reminder"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ReminderList
