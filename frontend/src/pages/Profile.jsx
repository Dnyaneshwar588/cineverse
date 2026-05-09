import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Calendar, Heart, Eye, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Profile = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const { data } = await api.get('/auth/profile');
                setProfile(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadProfile();
    }, []);

    if (loading) return <div className="spinner" style={{ marginTop: 120 }} />;
    if (!profile) return <div className="container" style={{ textAlign: 'center', marginTop: 100 }}>Failed to load profile.</div>;

    return (
        <div className="container" style={{ paddingBottom: 80 }}>
            <div className="profile-hero">
                <div className="profile-header">
                    <div className="profile-avatar-large">
                        {profile.username?.[0]?.toUpperCase()}
                    </div>
                    <div className="profile-info-main">
                        <h1 className="profile-name">{profile.username}</h1>
                        <div className="profile-meta-list">
                            <span><Mail size={16} /> {profile.email}</span>
                            <span><Calendar size={16} /> Joined {new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="profile-grid">
                <div className="profile-sidebar">
                    <div className="stats-card">
                        <div className="stat-item">
                            <div className="stat-value">{profile.wishlist?.length || 0}</div>
                            <div className="stat-label">Wishlist</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value">{profile.recentlyViewed?.length || 0}</div>
                            <div className="stat-label">History</div>
                        </div>
                    </div>
                </div>

                <div className="profile-main-content">
                    <section className="profile-section">
                        <div className="section-header">
                            <h2 className="section-title"><Eye size={20} /> Recently Viewed</h2>
                        </div>
                        {profile.recentlyViewed?.length > 0 ? (
                            <div className="history-list">
                                {profile.recentlyViewed.slice(0, 5).map((m, i) => (
                                    <Link to={`/movie/${m.tmdbId}`} key={i} className="history-item">
                                        <img src={m.poster} alt={m.title} className="history-poster" />
                                        <div className="history-info">
                                            <div className="history-title">{m.title}</div>
                                            <div className="history-date">Viewed {new Date(m.viewedAt).toLocaleDateString()}</div>
                                        </div>
                                        <ChevronRight size={18} className="history-arrow" />
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">No viewing history yet.</div>
                        )}
                    </section>

                    <section className="profile-section" style={{ marginTop: 40 }}>
                        <div className="section-header">
                            <h2 className="section-title"><Heart size={20} /> Your Wishlist</h2>
                            <Link to="/wishlist" className="see-all">View All</Link>
                        </div>
                        <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                            You have {profile.wishlist?.length || 0} movies in your wishlist. 
                            Browse and add more to keep track of what you want to watch.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Profile;
