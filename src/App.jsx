import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ClubProvider } from './context/ClubContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import RunningPage from './pages/RunningPage';
import FootballPage from './pages/FootballPage';
import LeaderboardPage from './pages/LeaderboardPage';
import GalleryPage from './pages/GalleryPage';
import PlayersPage from './pages/PlayersPage';
import PlayerProfilePage from './pages/PlayerProfilePage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <ClubProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <main className="main-content">
            <section className="club-announcement">
  <h2>📢 Club Announcement</h2>
  <h3>Weekend Club Update</h3>
  <p>
    This week's football match and running activities
    are coming soon!
  </p>
</section>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/running" element={<RunningPage />} />
              <Route path="/football" element={<FootballPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/players" element={<PlayersPage />} />
              <Route path="/players/:id" element={<PlayerProfilePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </ClubProvider>
  );
}

