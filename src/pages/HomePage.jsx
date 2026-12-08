import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useClub } from '../context/ClubContext';

export default function HomePage() {
  const { loading } = useClub();

  if (loading) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--text-secondary)' }}>
        Loading Weekend Club...
      </div>
    );
  }

  return (
    <div>
      <section className="home-intro">
        <h1>Weekend Club</h1>
        <p>
          Our private sports community for weekly weekend runs, 5-a-side football matches, player rankings, and shared memories.
        </p>
      </section>

      <section className="home-sections-grid" aria-label="Main Club Sections">
        {/* 1. RUNNING */}
        <article className="sport-feature-card">
          <div className="sport-feature-media">
            <img
              src="/images/running-hero.jpg"
              alt="Weekend Club morning run"
              style={{ objectPosition: 'center center' }}
            />
          </div>
          <div className="sport-feature-body">
            <h2>Running</h2>
            <p>Track your running activities and achievements.</p>
            <div>
              <Link to="/running" className="btn btn-primary">
                <span>View Running</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </article>

        {/* 2. FOOTBALL */}
        <article className="sport-feature-card">
          <div className="sport-feature-media">
            <img
              src="/images/football-hero.jpg"
              alt="Weekend Club turf football match"
              style={{ objectPosition: 'center center' }}
            />
          </div>
          <div className="sport-feature-body">
            <h2>Football</h2>
            <p>Weekly matches, results and player rankings.</p>
            <div>
              <Link to="/football" className="btn btn-primary">
                <span>View Football</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
