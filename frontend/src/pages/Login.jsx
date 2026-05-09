import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Film, Eye, EyeOff } from 'lucide-react';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [form, setForm] = useState({ username: '', email: '', loginId: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, register } = useAuth();
    const navigate = useNavigate();
    const [showPass, setShowPass] = useState(false);

    const update = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (isLogin) {
                await login(form.loginId, form.password);
            } else {
                if (!form.username || !form.email || !form.password)
                    return setError('All fields are required');
                await register(form.username, form.email, form.password);
            }
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 4 }}>
                        <Film size={28} color="#a855f7" />
                        <span className="auth-logo-text">CineVerse</span>
                    </div>
                </div>

                <h2 className="auth-title">{isLogin ? 'Welcome back' : 'Create account'}</h2>
                <p className="auth-subtitle">
                    {isLogin ? 'Sign in to your CineVerse account' : 'Join CineVerse and discover movies'}
                </p>

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className="form-group">
                            <label className="form-label">Username</label>
                            <input className="form-input" type="text" placeholder="Choose a username"
                                value={form.username} onChange={update('username')} autoComplete="username" />
                        </div>
                    )}

                    {!isLogin && (
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input className="form-input" type="email" placeholder="your@email.com"
                                value={form.email} onChange={update('email')} autoComplete="email" />
                        </div>
                    )}

                    {isLogin && (
                        <div className="form-group">
                            <label className="form-label">Email or Username</label>
                            <input className="form-input" type="text" placeholder="Enter email or username"
                                value={form.loginId} onChange={update('loginId')} autoComplete="username" />
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div style={{ position: 'relative' }}>
                            <input className="form-input" type={showPass ? 'text' : 'password'}
                                placeholder="Enter your password" value={form.password}
                                onChange={update('password')} autoComplete={isLogin ? 'current-password' : 'new-password'}
                                style={{ paddingRight: 44 }} />
                            <button type="button" onClick={() => setShowPass(p => !p)}
                                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }}>
                                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {error && <div className="form-error">{error}</div>}

                    <button type="submit" className="auth-submit" disabled={loading}>
                        {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
                    </button>
                </form>

                <div className="auth-switch">
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                    <button onClick={() => { setIsLogin(p => !p); setError(''); }}>
                        {isLogin ? 'Sign up' : 'Sign in'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;
