import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Bookmark, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const POSTER_BASE = 'https://image.tmdb.org/t/p/w500';

const MovieCard = ({ movie, onWishlistToggle, inWishlist = false, size = 'default' }) => {
    const { user } = useAuth();
    const [wishlisted, setWishlisted] = useState(inWishlist);
    const [loading, setLoading] = useState(false);

    const poster = movie.poster || (movie.poster_path ? `${POSTER_BASE}${movie.poster_path}` : null);
    const id = movie.tmdbId || movie.id;
    const year = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : '';
    const rating = movie.tmdbRating || movie.vote_average || 0;
    const genres = movie.genre || [];

    const handleWishlist = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!user || loading) return;
        setLoading(true);
        try {
            await api.post(`/users/wishlist/${id}`);
            setWishlisted(prev => !prev);
            onWishlistToggle?.(id, !wishlisted);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    return (
        <Link to={`/movie/${id}`} className="movie-card" style={{ display: 'block' }}>
            {poster
                ? <img className="movie-card-img" src={poster} alt={movie.title} loading="lazy" />
                : <div className="no-poster"><span style={{fontSize:'2rem'}}>🎬</span>{movie.title}</div>
            }
            {user && (
                <button className={`wishlist-btn ${wishlisted ? 'active' : ''}`} onClick={handleWishlist} title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}>
                    {wishlisted ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                </button>
            )}
            <div className="movie-card-overlay">
                <div className="movie-card-title">{movie.title}</div>
                <div className="movie-card-meta">
                    {rating > 0 && <span className="movie-card-rating"><Star size={11} fill="currentColor" />{rating.toFixed(1)}</span>}
                    {year && <span>{year}</span>}
                </div>
                {genres.length > 0 && (
                    <div className="movie-card-genre">
                        {genres.slice(0, 2).map(g => <span key={g} className="genre-badge">{g}</span>)}
                    </div>
                )}
            </div>
            <div className="movie-card-info">
                <h3>{movie.title}</h3>
                <p>
                    {rating > 0 && <><Star size={11} fill="var(--gold)" color="var(--gold)"/><span style={{color:'var(--gold)',fontWeight:600}}>{rating.toFixed(1)}</span></>}
                    {year && <span>{year}</span>}
                </p>
            </div>
        </Link>
    );
};

export default MovieCard;
