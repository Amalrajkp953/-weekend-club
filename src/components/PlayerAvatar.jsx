import React from 'react';
import { getOptimizedImageUrl } from '../services/imageUpload';

export default function PlayerAvatar({
  player,
  size = 44,
  circle = false,
  className = '',
}) {
  const initials = (player?.name || 'WC')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (player?.photoUrl) {
    return (
      <img
        src={getOptimizedImageUrl(player.photoUrl, Math.max(size * 2, 160))}
        alt={player?.name || 'Player'}
        width={size}
        height={size}
        loading="lazy"
        className={`avatar ${circle ? 'avatar-circle' : ''} ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className={`avatar ${circle ? 'avatar-circle' : ''} ${className}`}
      style={{
        width: size,
        height: size,
        display: 'grid',
        placeItems: 'center',
        fontWeight: 700,
        fontSize: Math.max(11, Math.round(size * 0.36)),
        color: '#0f172a',
        background: '#f1f5f9',
      }}
      aria-label={player?.name || 'Player'}
    >
      {initials}
    </div>
  );
}
