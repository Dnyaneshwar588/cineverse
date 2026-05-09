import React, { useEffect, useState } from 'react';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import { Search, SlidersHorizontal } from 'lucide-react';

const GENRES = [
    { id: '', name: 'All Genres' },
    { id: 28, name: 'Action' }, { id: 12, name: 'Adventure' },
    { id: 16, name: 'Animation' }, { id: 35, name: 'Comedy' },
    { id: 80, name: 'Crime' }, { id: 18, name: 'Drama' },
    { id: 14, name: 'Fantasy' }, { id: 27, name: 'Horror' },
    { id: 9648, name: 'Mystery' }, { id: 10749, name: 'Romance' },
    { id: 878, name: 'Sci-Fi' }, { id: 53, name: 'Thriller' },
];

const Browse = () => {
    const [movies, setMovies] = useState([]);
    const [query, setQuery] = useState('');
    const [genre, setGenre] = useState('');
    const [sortBy, setSortBy] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);

    const fetch = async (p = 1) => {
        setLoading(true);
        try {
            const params = { page: p };
            if (query) params.query = query;
            if (genre) params.genre = genre;
            if (sortBy) params.sortBy = sortBy;
            const { data } = await api.get('/movies', { params });
            setMovies(data.results || data);
            setTotalPages(data.totalPages || 1);
            setPage(p);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetch(1); }, [genre, sortBy]);

    const handleSearch = (e) => { e.preventDefault(); fetch(1); };

    return (
        <div className="container">
            <div className="browse-header">
                <h1 className="browse-title">Browse Movies</h1>
                <p className="browse-subtitle">Discover thousands of movies from every genre</p>
            </div>

            <div className="filters">
                <form onSubmit={handleSearch} className="search-bar">
                    <Search size={18} color="var(--muted)" />
                    <input
                        type="text"
                        placeholder="Search movies, actors, directors..."
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                    />
                    <button type="submit" style={{ color: 'var(--accent2)', fontWeight: 600, fontSize: '0.85rem' }}>Search</button>
                </form>

                <select className="filter-select" value={genre} onChange={e => setGenre(e.target.value)}>
                    {GENRES.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>

                <select className="filter-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                    <option value="">Popular</option>
                    <option value="top_rated">Top Rated</option>
                </select>
            </div>

            {loading ? (
                <div className="spinner" />
            ) : (
                <>
                    <div className="movie-grid-lg">
                        {movies.map(m => <MovieCard key={m.tmdbId || m.id} movie={m} />)}
                    </div>
                    {movies.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--muted)' }}>
                            <div style={{ fontSize: '3rem', marginBottom: 16 }}>🔍</div>
                            <p>No movies found. Try a different search.</p>
                        </div>
                    )}
                    {totalPages > 1 && (
                        <div className="pagination">
                            <button className="page-btn" disabled={page === 1} onClick={() => fetch(page - 1)}>‹</button>
                            {[...Array(Math.min(5, totalPages))].map((_, i) => {
                                const p = Math.max(1, page - 2) + i;
                                if (p > totalPages) return null;
                                return <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => fetch(p)}>{p}</button>;
                            })}
                            <button className="page-btn" disabled={page === totalPages} onClick={() => fetch(page + 1)}>›</button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Browse;
