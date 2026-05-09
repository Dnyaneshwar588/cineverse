import React, { useEffect, useState } from 'react';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';

const Wishlist = () => {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/users/wishlist')
            .then(r => setMovies(r.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const handleRemove = (tmdbId) => {
        setMovies(prev => prev.filter(m => (m.tmdbId || m.id) !== tmdbId));
    };

    if (loading) return <div className="spinner" style={{ marginTop: 120 }} />;

    return (
        <div className="container" style={{ paddingTop: 50, paddingBottom: 80 }}>
            <div style={{ marginBottom: 36 }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 6 }}>My Wishlist</h1>
                <p style={{ color: 'var(--muted)' }}>{movies.length} movie{movies.length !== 1 ? 's' : ''} saved</p>
            </div>

            {movies.length === 0 ? (
                <div className="wishlist-empty">
                    <div className="wishlist-empty-icon">🎬</div>
                    <h2>Your wishlist is empty</h2>
                    <p>Start adding movies you want to watch later</p>
                    <Link to="/browse" className="btn btn-primary" style={{ marginTop: 24, display: 'inline-flex' }}>
                        <Bookmark size={16} /> Browse Movies
                    </Link>
                </div>
            ) : (
                <div className="movie-grid-lg">
                    {movies.map(m => (
                        <MovieCard
                            key={m.tmdbId || m.id}
                            movie={m}
                            inWishlist={true}
                            onWishlistToggle={handleRemove}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Wishlist;
