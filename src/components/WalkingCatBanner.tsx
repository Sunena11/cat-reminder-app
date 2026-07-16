import React, { useEffect, useState } from 'react'
import '../styles/WalkingCatBanner.css'

interface WalkingCatBannerProps {
  title: string
  message: string
  onClose?: () => void
}

function WalkingCatBanner({ title, message, onClose }: WalkingCatBannerProps) {
  const [isExiting, setIsExiting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true)
      setTimeout(() => onClose?.(), 800)
    }, 7000)

    return () => clearTimeout(timer)
  }, [onClose])

  const catEmojis = ['😺', '😸', '😻', '😽', '😼']
  const randomCat = catEmojis[Math.floor(Math.random() * catEmojis.length)]

  return (
    <div className={`walking-cat-banner ${isExiting ? 'exit-walk' : ''}`}>
      <div className="banner-content">
        <div className="cat-walker">
          <div className="cat-body">{randomCat}</div>
          <div className="cat-tail"></div>
        </div>
        <div className="banner-message">
          <h3>🔔 {title}</h3>
          {message && <p>{message}</p>}
        </div>
      </div>
    </div>
  )
}

export default WalkingCatBanner
