'use client'

import { Star } from 'lucide-react'
import { useState } from 'react'

interface StarRatingProps {
  rating: number
  onRatingChange?: (rating: number) => void
  readonly?: boolean
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
}

export default function StarRating({ 
  rating, 
  onRatingChange, 
  readonly = false, 
  size = 'md',
  disabled = false 
}: StarRatingProps) {
  const [hover, setHover] = useState(0)
  
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5', 
    lg: 'w-6 h-6'
  }

  const handleClick = (value: number) => {
    if (!readonly && !disabled && onRatingChange) {
      onRatingChange(value)
    }
  }

  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${sizeClasses[size]} ${
            star <= (hover || rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
          } ${
            !readonly && !disabled ? 'cursor-pointer hover:text-yellow-300' : ''
          }`}
          onClick={() => handleClick(star)}
          onMouseEnter={() => !readonly && !disabled && setHover(star)}
          onMouseLeave={() => !readonly && !disabled && setHover(0)}
        />
      ))}
    </div>
  )
}