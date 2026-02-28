import React from 'react'

export default function Badge({ label, type }) {
  const cls = type
    ? `badge badge-${type.replace(/\s+/g, '-').toLowerCase()}`
    : 'badge'
  return <span className={cls}>{label}</span>
}

export function StarRating({ rating }) {
  const r = Math.round(rating || 0)
  return (
    <span className="star-rating" title={`${r}/5`}>
      {'★'.repeat(r)}{'☆'.repeat(5 - r)}
    </span>
  )
}
