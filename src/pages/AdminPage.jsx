import React, { useState } from 'react';
import {
  Activity,
  Camera,
  Database,
  Lock,
  LogOut,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { useClub } from '../context/ClubContext';
import FootballAdminPanel from '../components/admin/FootballAdminPanel';
import RunningAdminPanel from '../components/admin/RunningAdminPanel';
import PlayersAdminPanel from '../components/admin/PlayersAdminPanel';
import GalleryAdminPanel from '../components/admin/GalleryAdminPanel';

const TABS = [
  { key: 'football', label: 'Football & Awards', icon: Trophy },
  { key: 'running', label: 'Running', icon: Activity },
  { key: 'players', label: 'Players (10 Friends)', icon: Users },
  { key: 'gallery', label: 'Gallery & Highlights', icon: Camera },
];

export default function AdminPage() {
  const {
    isFirebaseConfigured,
    authLoading,
    user,
    isAdmin,
    loginAdmin,
    logoutAdmin,
    players,
    actions,
  } = useClub();

  const [tab, setTab] = useState('football');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);

  function showStatus(message, isError = false) {
    setStatusBanner({ message, isError });
    setTimeout(() => {
      setStatusBanner((curr) => (curr?.message === message ? null : curr));
    }, 5000);
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);
    try {
      await loginAdmin(email, password);
    } catch (err) {
      setAuthError(err.message || 'Sign in failed. Verify your Firebase credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoUnlock() {
    setSubmitting(true);
    try {
      await loginAdmin();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSeedStarter() {
    if (
      !window.confirm(
        isFirebaseConfigured
          ? 'Seed the 10 starter friends, sample matches, runs, and gallery into Firestore?'
          : 'Reset Demo Mode back to the starter 10 friends & sample weekend records?'
      )
    ) {
      return;
    }
    try {
      await actions.seedStarterClub();
      showStatus('Starter Weekend Club data loaded successfully!');
    } catch (err) {
      showStatus(err.message || 'Could not seed data.', true);
    }
  }

  if (authLoading) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 48 }}>
        Checking admin authentication...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div style={{ maxWidth: 460, margin: '36px auto' }}>
        <div className="card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <span className="brand-mark">
              <Lock size={16} />
            </span>
            <div>
              <h1 className="display-title" style={{ fontSize: '1.35rem' }}>
                Admin Sign In
              </h1>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {isFirebaseConfigured
                  ? 'Secured by Firebase Authentication'
                  : 'Demo Mode (no Firebase .env keys configured yet)'}
              </div>
            </div>
          </div>

          {isFirebaseConfigured ? (
            <form className="form-grid" onSubmit={handleLogin}>
              <div className="form-field">
                <label className="form-label">Admin Email</label>
                <input
                  type="email"
                  className="input"
                  required
                  placeholder="admin@weekendclub.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="input"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {authError && (
                <div style={{ color: 'var(--rose)', fontSize: '0.84rem' }}>{authError}</div>
              )}

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <ShieldCheck size={16} />
                <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
              </button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                Firebase credentials are not set in <code>.env</code> yet. Enter the Demo Admin Dashboard to add matches, edit scores, log runs, and upload photos.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleDemoUnlock}
                disabled={submitting}
              >
                <ShieldCheck size={16} />
                <span>Enter Demo Admin Dashboard</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="pill pill-emerald">
            <ShieldCheck size={13} /> Admin
          </span>
          <h1 style={{ marginTop: 8 }}>Admin Dashboard</h1>
          <p className="page-subtitle">
            {isFirebaseConfigured
              ? `Signed in as ${user?.email} • Firestore Live Sync`
              : 'Demo Admin Session • Updates reflect across all pages automatically'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(players.length === 0 || !isFirebaseConfigured) && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleSeedStarter}>
              <Database size={14} />
              <span>{isFirebaseConfigured ? 'Seed Starter 10 Players' : 'Reset Demo Data'}</span>
            </button>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={logoutAdmin}>
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <div
          className="notice-banner"
          style={{
            borderColor: statusBanner.isError ? 'var(--rose-border)' : 'var(--emerald-border)',
            background: statusBanner.isError ? 'var(--rose-bg)' : 'var(--emerald-bg)',
            color: statusBanner.isError ? 'var(--rose)' : 'var(--emerald)',
          }}
        >
          <span>{statusBanner.message}</span>
        </div>
      )}

      <div className="tabs">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            className={`tab-btn ${tab === key ? 'active' : ''}`}
            onClick={() => setTab(key)}
          >
            <Icon size={15} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === 'football' && <FootballAdminPanel onStatus={showStatus} />}
      {tab === 'running' && <RunningAdminPanel onStatus={showStatus} />}
      {tab === 'players' && <PlayersAdminPanel onStatus={showStatus} />}
      {tab === 'gallery' && <GalleryAdminPanel onStatus={showStatus} />}
    </div>
  );
}
