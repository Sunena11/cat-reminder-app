import React, { useEffect, useState } from 'react'
import '../styles/CatNotification.css'

interface CatNotificationProps {
  title: string
  message: string
}

function CatNotification({ title, message }: CatNotificationProps) {
  const [isAnimating, setIsAnimating] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimating(false), 4500)
    return () => clearTimeout(timer)
  }, [])

  const catEmojis = ['😺', '😸', '😻', '😽', '😼']
  const randomCat = catEmojis[Math.floor(Math.random() * catEmojis.length)]

  return (
    <div className={`cat-notification ${isAnimating ? 'animate' : 'exit'}`}>
      <div className="cat-content">
        <div className="cat-emoji">{randomCat}</div>
        <div className="notification-text">
          <h3>{title}</h3>
          {message && <p>{message}</p>}
        </div>
      </div>
      <div className="cat-paws">
        <div className="paw paw-left"></div>
        <div className="paw paw-right"></div>
      </div>
    </div>
  )
}

export default CatNotification
