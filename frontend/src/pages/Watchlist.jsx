import React, { useEffect, useState, useContext } from 'react';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import { AuthContext } from '../context/AuthContext';

const Watchlist = () => {
    const [movies, setMovies] = useState([]);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const fetchWatchlist = async () => {
            try {
                const { data } = await api.get('/auth/profile');
                setMovies(data.watchlist || []);
            } catch (err) {
                console.error(err);
            }
        };
        fetchWatchlist();
    }, [user]);

    const removeFromWatchlist = async (movieId) => {
        try {
            await api.post(`/users/watchlist/${movieId}`);
            setMovies(prev => prev.filter(m => m._id !== movieId));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div style={{ paddingTop: '30px' }}>
            <h1 style={{ fontSize: '2rem', marginBottom: '30px' }}>My Watchlist</h1>

            {movies.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>Your watchlist is empty.</p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
                    {movies.map(movie => (
                        <div key={movie._id} style={{ position: 'relative' }}>
                            <MovieCard movie={movie} />
                            <button
                                onClick={() => removeFromWatchlist(movie._id)}
                                style={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                    background: 'var(--accent-color)',
                                    color: '#fff',
                                    border: 'none',
                                    padding: '5px 10px',
                                    borderRadius: '4px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer'
                                }}
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Watchlist;
