import React, { useState } from 'react'
import '../styles/ReminderForm.css'

interface ReminderFormProps {
  onAddReminder: (reminder: { title: string; message: string; time: string }) => void
}

function ReminderForm({ onAddReminder }: ReminderFormProps) {
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [time, setTime] = useState('09:00')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim() && time.trim()) {
      onAddReminder({ title, message, time })
      setTitle('')
      setMessage('')
      setTime('09:00')
    }
  }

  return (
    <form className="reminder-form" onSubmit={handleSubmit}>
      <h2>Create a Reminder</h2>
      <div className="form-group">
        <label htmlFor="title">Reminder Title *</label>
        <input
          id="title"
          type="text"
          placeholder="e.g., Take a break"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          placeholder="Add a message (optional)"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
        />
      </div>
      <div className="form-group">
        <label htmlFor="time">Time *</label>
        <input
          id="time"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          required
        />
      </div>
      <button type="submit" className="btn-primary">
        Add Reminder 🐱
      </button>
    </form>
  )
}

export default ReminderForm
