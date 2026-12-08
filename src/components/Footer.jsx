import React from 'react';
import { Link } from 'react-router-dom';
import { useClub } from '../context/ClubContext';

export default function Footer() {
  const { isFirebaseConfigured, players, matches, runningActivities } = useClub();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <strong style={{ color: 'var(--text-primary)' }}>Weekend Club</strong> • {players.length} Friends •{' '}
          {matches.length} Matches • {runningActivities.length} Runs
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <Link to="/players">Players</Link>
          <Link to="/leaderboard">Leaderboard</Link>
          <Link to="/gallery">Gallery</Link>
          <Link to="/admin">Admin</Link>
          <span className={`pill ${isFirebaseConfigured ? 'pill-emerald' : 'pill-slate'}`}>
            {isFirebaseConfigured ? 'Firebase Connected' : 'Demo Mode'}
          </span>
        </div>
      </div>
    </footer>
  );
}
