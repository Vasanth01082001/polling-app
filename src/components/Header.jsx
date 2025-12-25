import React from 'react';
import { User, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Header.css';

const Header = () => {
    const navigate = useNavigate();
    const { currentUser, logout } = useAuth();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error("Failed to log out", error);
        }
    };

    const goToProfile = () => {
        navigate('/user-details');
    };

    return (
        <header className="header">
            <div className="header-title">
                Dashboard
            </div>
            <div className="header-actions">
                {currentUser ? (
                    <>
                        <button className="user-profile-btn" onClick={goToProfile} title="User Details">
                            {currentUser.photoURL ? (
                                <img
                                    src={currentUser.photoURL}
                                    alt="Profile"
                                    style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                                />
                            ) : (
                                <div className="avatar-placeholder">
                                    <User size={20} />
                                </div>
                            )}
                            <span className="user-name">{currentUser.displayName || currentUser.email}</span>
                        </button>
                        <button className="logout-btn" onClick={handleLogout} title="Logout">
                            <LogOut size={20} />
                        </button>
                    </>
                ) : (
                    <button className="btn btn-primary" onClick={() => navigate('/login')}>
                        Sign In
                    </button>
                )}
            </div>
        </header>
    );
};

export default Header;
