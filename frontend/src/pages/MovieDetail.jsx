import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import MovieCard from '../components/MovieCard';
import { Star, Bookmark, BookmarkCheck, Clock, Users, ChevronRight, Download, X, CheckCircle } from 'lucide-react';

const DownloadModal = ({ movie, onClose }) => {
    const [step, setStep] = useState('options'); // options, progress, success
    const [progress, setProgress] = useState(0);
    const [selectedQuality, setSelectedQuality] = useState(null);

    const startDownload = (quality) => {
        setSelectedQuality(quality);
        setStep('progress');
        let p = 0;
        const interval = setInterval(() => {
            p += Math.random() * 15;
            if (p >= 100) {
                p = 100;
                clearInterval(interval);
                setStep('success');
            }
            setProgress(p);
        }, 400);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Download Movie</h2>
                    <button onClick={onClose} className="close-btn"><X size={24} /></button>
                </div>

                {step === 'options' && (
                    <>
                        <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Select your preferred video quality for <strong>{movie.title}</strong>.</p>
                        <div className="download-options">
                            {[
                                { label: '4K Ultra HD', size: '12.4 GB', quality: '4K' },
                                { label: '1080p Full HD', size: '2.8 GB', quality: '1080p' },
                                { label: '720p HD', size: '1.2 GB', quality: '720p' }
                            ].map(opt => (
                                <div key={opt.quality} className="download-option" onClick={() => startDownload(opt.label)}>
                                    <div className="option-info">
                                        <span className="option-label">{opt.label}</span>
                                        <span className="option-size">{opt.size}</span>
                                    </div>
                                    <Download size={20} className="download-icon" />
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {step === 'progress' && (
                    <div className="download-progress-container">
                        <div className="progress-percentage">{Math.round(progress)}%</div>
                        <div className="progress-status">Downloading {selectedQuality}...</div>
                        <div className="progress-bar-bg">
                            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Please keep this tab open until the download is complete.</p>
                    </div>
                )}

                {step === 'success' && (
                    <div className="download-success">
                        <div className="success-icon"><CheckCircle size={64} /></div>
                        <h3>Download Complete!</h3>
                        <p style={{ color: 'var(--muted)', margin: '12px 0 24px' }}><strong>{movie.title}</strong> ({selectedQuality}) has been saved to your library.</p>
                        <button className="btn btn-primary" style={{ width: '100%' }} onClick={onClose}>Close</button>
                    </div>
                )}
            </div>
        </div>
    );
};

const StarRating = ({ value, onChange, readonly = false }) => {
    const [hover, setHover] = useState(0);
    return (
        <div className="rating-stars">
            {[1, 2, 3, 4, 5].map(s => (
                <button key={s} className="star-btn"
                    onClick={() => !readonly && onChange?.(s)}
                    onMouseEnter={() => !readonly && setHover(s)}
                    onMouseLeave={() => !readonly && setHover(0)}
                    style={{ cursor: readonly ? 'default' : 'pointer' }}>
                    <span className="star-icon" style={{ color: s <= (hover || value) ? 'var(--gold)' : 'rgba(255,255,255,0.2)' }}>★</span>
                </button>
            ))}
        </div>
    );
};

const MovieDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [movie, setMovie] = useState(null);
    const [userRating, setUserRating] = useState(0);
    const [reviews, setReviews] = useState([]);
    const [newReview, setNewReview] = useState('');
    const [wishlisted, setWishlisted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');
    const [showDownloadModal, setShowDownloadModal] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
        const load = async () => {
            try {
                const [movieRes, reviewRes] = await Promise.all([
                    api.get(`/movies/${id}`),
                    api.get(`/users/review/${id}`),
                ]);
                setMovie(movieRes.data);
                setReviews(reviewRes.data);

                if (user) {
                    const [ratingRes] = await Promise.all([
                        api.get(`/users/rating/${id}`).catch(() => ({ data: { rating: null } })),
                    ]);
                    setUserRating(ratingRes.data.rating || 0);

                    // Check wishlist
                    const profile = await api.get('/auth/profile').catch(() => null);
                    if (profile?.data?.wishlist?.includes(Number(id))) setWishlisted(true);

                    // Mark as viewed
                    api.post(`/users/viewed/${id}`, {
                        title: movieRes.data.title,
                        poster: movieRes.data.poster,
                        genre: movieRes.data.genre,
                    }).catch(() => {});
                }
            } catch (err) { console.error(err); }
        };
        load();
    }, [id, user]);

    const handleRate = async (rating) => {
        if (!user) return navigate('/login');
        setUserRating(rating);
        try {
            const { data } = await api.post(`/users/rating/${id}`, {
                rating,
                movieTitle: movie.title,
                moviePoster: movie.poster,
            });
            setMovie(prev => ({ ...prev, communityRating: data.communityRating, communityRatingCount: data.communityRatingCount }));
        } catch (err) { console.error(err); }
    };

    const handleWishlist = async () => {
        if (!user) return navigate('/login');
        try {
            await api.post(`/users/wishlist/${id}`);
            setWishlisted(prev => !prev);
        } catch (err) { console.error(err); }
    };

    const submitReview = async (e) => {
        e.preventDefault();
        if (!user) return navigate('/login');
        if (!newReview.trim()) return;
        setSubmitting(true);
        try {
            const { data } = await api.post(`/users/review/${id}`, { content: newReview });
            setReviews(prev => [data, ...prev]);
            setNewReview('');
        } catch (err) { console.error(err); }
        finally { setSubmitting(false); }
    };

    if (!movie) return <div className="spinner" style={{ marginTop: 120 }} />;

    const year = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : '';
    const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : '';

    return (
        <div>
            {/* Backdrop Hero */}
            <div className="detail-backdrop">
                <div className="detail-backdrop-img" style={{ backgroundImage: `url(${movie.backdrop || movie.poster})` }} />
                <div className="detail-backdrop-overlay" />
                <div className="detail-content">
                    {movie.poster && <img className="detail-poster" src={movie.poster} alt={movie.title} />}
                    <div className="detail-info">
                        <h1 className="detail-title">{movie.title}</h1>
                        {movie.tagline && <p className="detail-tagline">"{movie.tagline}"</p>}
                        <div className="detail-meta">
                            {year && <span><span className="highlight">{year}</span></span>}
                            {runtime && <span><Clock size={14} /><span className="highlight">{runtime}</span></span>}
                            <span><Star size={14} fill="var(--gold)" color="var(--gold)" /><span className="highlight" style={{ color: 'var(--gold)' }}>{movie.tmdbRating?.toFixed(1)}</span>/10 TMDB</span>
                        </div>
                        <div className="detail-genres">
                            {movie.genre?.map(g => <span key={g} className="genre-badge">{g}</span>)}
                        </div>
                        <p className="detail-desc">{movie.description}</p>
                        <div className="detail-actions">
                            <button onClick={() => setShowDownloadModal(true)} className="btn btn-primary">
                                <Download size={18} /> Download Movie
                            </button>
                            <button onClick={handleWishlist} className={`btn ${wishlisted ? 'btn-primary' : 'btn-ghost'}`}>
                                {wishlisted ? <><BookmarkCheck size={16} /> Wishlisted</> : <><Bookmark size={16} /> Add to Wishlist</>}
                            </button>
                        </div>
                        {/* Community rating */}
                        <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
                            {movie.communityRating && (
                                <div className="community-rating">
                                    <Star size={20} fill="var(--gold)" color="var(--gold)" />
                                    <div>
                                        <div className="score">{movie.communityRating}</div>
                                        <div className="label">Community Rating</div>
                                        <div className="count"><Users size={11} style={{ display: 'inline', verticalAlign: 'middle' }} /> {movie.communityRatingCount} ratings</div>
                                    </div>
                                </div>
                            )}
                            {user && (
                                <div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 6 }}>Your Rating</div>
                                    <StarRating value={userRating} onChange={handleRate} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {showDownloadModal && <DownloadModal movie={movie} onClose={() => setShowDownloadModal(false)} />}

            <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
                {/* Tabs */}
                <div className="tabs">
                    {['overview', 'trailer', 'reviews', 'recommendations'].map(tab => (
                        <button key={tab} className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab)}>
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Overview tab */}
                {activeTab === 'overview' && (
                    <div>
                        {movie.cast?.length > 0 && (
                            <div className="section">
                                <div className="section-header">
                                    <h2 className="section-title">Cast</h2>
                                </div>
                                <div className="cast-grid">
                                    {movie.cast.map((c, i) => (
                                        <div key={i} className="cast-card">
                                            {c.photo
                                                ? <img className="cast-photo" src={c.photo} alt={c.name} loading="lazy" />
                                                : <div className="cast-photo" style={{ background: 'var(--bg3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>👤</div>
                                            }
                                            <div className="cast-name">{c.name}</div>
                                            <div className="cast-role">{c.character}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Trailer tab */}
                {activeTab === 'trailer' && (
                    <div className="trailer-section">
                        {movie.trailerKey ? (
                            <>
                                <div className="section-header"><h2 className="section-title">Official Trailer</h2></div>
                                <div className="trailer-wrapper">
                                    <iframe
                                        src={`https://www.youtube.com/embed/${movie.trailerKey}?autoplay=1&mute=1&rel=0`}
                                        title={`${movie.title} Trailer`}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            </>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--muted)' }}>
                                <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎬</div>
                                <p>No trailer available for this movie.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Reviews tab */}
                {activeTab === 'reviews' && (
                    <div className="reviews-section">
                        {user && (
                            <form className="review-form" onSubmit={submitReview}>
                                <div style={{ fontWeight: 600, marginBottom: 4 }}>Write a Review</div>
                                <textarea
                                    value={newReview}
                                    onChange={e => setNewReview(e.target.value)}
                                    placeholder="Share your thoughts about this movie..."
                                />
                                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    <button type="submit" className="btn btn-primary" disabled={submitting || !newReview.trim()}>
                                        {submitting ? 'Posting...' : 'Post Review'}
                                    </button>
                                </div>
                            </form>
                        )}
                        {reviews.length === 0 && <p style={{ color: 'var(--muted)', textAlign: 'center', padding: '40px 0' }}>No reviews yet. Be the first!</p>}
                        {reviews.map(r => (
                            <div key={r._id} className="review-card">
                                <div className="review-header">
                                    <div className="review-avatar">{r.userId?.username?.[0]?.toUpperCase()}</div>
                                    <div>
                                        <div className="review-author">{r.userId?.username || 'Anonymous'}</div>
                                        <div className="review-date">{new Date(r.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                                    </div>
                                </div>
                                <p className="review-text">{r.content}</p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Recommendations tab */}
                {activeTab === 'recommendations' && (
                    <div>
                        {movie.similar?.length > 0 && (
                            <div className="section">
                                <div className="section-header"><h2 className="section-title">More Like This</h2></div>
                                <div className="movie-grid">
                                    {movie.similar.slice(0, 12).map(m => <MovieCard key={m.tmdbId} movie={m} />)}
                                </div>
                            </div>
                        )}
                        {movie.recommendations?.length > 0 && (
                            <div className="section">
                                <div className="section-header"><h2 className="section-title">You Might Also Like</h2></div>
                                <div className="movie-grid">
                                    {movie.recommendations.slice(0, 12).map(m => <MovieCard key={m.tmdbId} movie={m} />)}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MovieDetail;
