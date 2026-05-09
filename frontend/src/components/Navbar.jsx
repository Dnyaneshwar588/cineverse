import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Film, Bookmark, Search, LogOut, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

    const handleLogout = () => { logout(); navigate('/login'); };

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">
                <Film size={22} />
                CineVerse
            </Link>

            {user && (
                <div className="nav-links">
                    <Link to="/" className={isActive('/')}>Home</Link>
                    <Link to="/browse" className={isActive('/browse')}>Browse</Link>
                    <Link to="/wishlist" className={isActive('/wishlist')}>
                        <Bookmark size={15} style={{display:'inline',verticalAlign:'middle',marginRight:4}}/>
                        Wishlist
                    </Link>
                </div>
            )}

            <div className="nav-user">
                {user ? (
                    <>
                        <div className="nav-avatar" title={user.username}>
                            {user.username?.[0]?.toUpperCase()}
                        </div>
                        <span className="nav-username">{user.username}</span>
                        <button onClick={handleLogout} title="Logout" style={{color:'var(--muted)',padding:'6px'}}>
                            <LogOut size={18}/>
                        </button>
                    </>
                ) : (
                    <Link to="/login" className="nav-btn-primary btn">Sign In</Link>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
