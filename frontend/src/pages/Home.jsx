import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import { Play, Info, Star, Flame, Clock, TrendingUp, Sparkles } from 'lucide-react';

const Home = () => {
    const [hero, setHero] = useState(null);
    const [trending, setTrending] = useState([]);
    const [nowPlaying, setNowPlaying] = useState([]);
    const [topRated, setTopRated] = useState([]);
    const [recs, setRecs] = useState({ genreBased: [], topRated: [], recentlyViewed: [], topGenre: null });
    const [heroIdx, setHeroIdx] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const load = async () => {
            try {
                const [t, np, tr, recRes] = await Promise.all([
                    api.get('/movies/trending'),
                    api.get('/movies/now-playing'),
                    api.get('/movies/top-rated'),
                    api.get('/users/recommendations').catch(() => ({ data: { genreBased: [], topRated: [], recentlyViewed: [] } })),
                ]);
                setTrending(t.data);
                setNowPlaying(np.data);
                setTopRated(tr.data);
                setRecs(recRes.data);
                if (t.data.length > 0) setHero(t.data[0]);
            } catch (err) { console.error(err); }
        };
        load();
    }, []);

    // Auto-rotate hero
    useEffect(() => {
        if (!trending.length) return;
        const interval = setInterval(() => {
            setHeroIdx(i => {
                const next = (i + 1) % Math.min(5, trending.length);
                setHero(trending[next]);
                return next;
            });
        }, 6000);
        return () => clearInterval(interval);
    }, [trending]);

    const heroMovie = hero || trending[0];

    return (
        <div>
            {/* Hero */}
            {heroMovie && (
                <div className="hero">
                    <div className="hero-bg" style={{ backgroundImage: `url(${heroMovie.backdrop || heroMovie.poster})` }} />
                    <div className="hero-overlay" />
                    <div className="hero-content">
                        <div className="hero-badge"><Flame size={12} /> Trending Now</div>
                        <h1 className="hero-title">{heroMovie.title}</h1>
                        <div className="hero-meta">
                            <span className="rating"><Star size={14} fill="currentColor" /> {heroMovie.tmdbRating?.toFixed(1)}</span>
                            {heroMovie.releaseDate && <span>{new Date(heroMovie.releaseDate).getFullYear()}</span>}
                            {heroMovie.genre?.slice(0, 2).map(g => <span key={g} className="genre-badge">{g}</span>)}
                        </div>
                        <p className="hero-desc">{heroMovie.description?.slice(0, 180)}...</p>
                        <div className="hero-actions">
                            <button className="btn btn-primary" onClick={() => navigate(`/movie/${heroMovie.tmdbId}`)}>
                                <Play size={16} fill="white" /> Watch Trailer
                            </button>
                            <button className="btn btn-ghost" onClick={() => navigate(`/movie/${heroMovie.tmdbId}`)}>
                                <Info size={16} /> More Info
                            </button>
                        </div>
                    </div>
                    {/* Hero dots */}
                    <div style={{ position: 'absolute', bottom: 24, right: '5%', display: 'flex', gap: 6, zIndex: 3 }}>
                        {trending.slice(0, 5).map((_, i) => (
                            <button key={i} onClick={() => { setHeroIdx(i); setHero(trending[i]); }}
                                style={{ width: i === heroIdx ? 24 : 8, height: 8, borderRadius: 4, background: i === heroIdx ? 'var(--accent2)' : 'rgba(255,255,255,0.3)', transition: 'all 0.3s', border: 'none', cursor: 'pointer' }} />
                        ))}
                    </div>
                </div>
            )}

            <div className="container">
                {/* Personalized recommendations */}
                {recs.recentlyViewed?.length > 0 && (
                    <div className="section">
                        <div className="section-header">
                            <h2 className="section-title"><Clock size={18} /> Continue Watching</h2>
                        </div>
                        <div className="scroll-row">
                            {recs.recentlyViewed.map(m => (
                                <MovieCard key={m.tmdbId} movie={{ ...m, tmdbId: m.tmdbId, poster: m.poster, genre: m.genre, releaseDate: m.viewedAt }} />
                            ))}
                        </div>
                    </div>
                )}

                {recs.genreBased?.length > 0 && (
                    <div className="section">
                        <div className="section-header">
                            <h2 className="section-title"><Sparkles size={18} /> Because You Like {recs.topGenre}</h2>
                        </div>
                        <div className="scroll-row wide">
                            {recs.genreBased.map(m => <MovieCard key={m.tmdbId} movie={m} />)}
                        </div>
                    </div>
                )}

                {/* Trending */}
                <div className="section">
                    <div className="section-header">
                        <h2 className="section-title"><TrendingUp size={18} /> Trending This Week</h2>
                    </div>
                    <div className="scroll-row wide">
                        {trending.map(m => <MovieCard key={m.tmdbId} movie={m} />)}
                    </div>
                </div>

                {/* Now Playing */}
                <div className="section">
                    <div className="section-header">
                        <h2 className="section-title"><Play size={18} /> Now Playing</h2>
                    </div>
                    <div className="movie-grid">
                        {nowPlaying.slice(0, 12).map(m => <MovieCard key={m.tmdbId} movie={m} />)}
                    </div>
                </div>

                {/* Top Rated */}
                <div className="section">
                    <div className="section-header">
                        <h2 className="section-title"><Star size={18} /> Top Rated All Time</h2>
                    </div>
                    <div className="scroll-row wide">
                        {topRated.slice(0, 15).map(m => <MovieCard key={m.tmdbId} movie={m} />)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
