import React from 'react';
import { User, Mail, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const UserDetails = () => {
    const { currentUser } = useAuth();

    if (!currentUser) {
        return <div style={{ textAlign: 'center', padding: '2rem' }}>Please log in to view profile.</div>;
    }

    const joinDate = currentUser.metadata.creationTime
        ? new Date(currentUser.metadata.creationTime).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : 'Unknown';

    return (
        <div>
            <h1>User Profile</h1>
            <div className="card" style={{ maxWidth: '600px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        background: '#e2e8f0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#64748b',
                        overflow: 'hidden'
                    }}>
                        {currentUser.photoURL ? (
                            <img src={currentUser.photoURL} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <User size={40} />
                        )}
                    </div>
                    <div>
                        <h2 style={{ marginBottom: '0.25rem' }}>{currentUser.displayName || 'User'}</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Poll Enthusiast</p>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--background)', borderRadius: 'var(--radius-sm)' }}>
                        <Mail size={20} style={{ color: 'var(--primary)' }} />
                        <div>
                            <small style={{ display: 'block', color: 'var(--text-muted)' }}>Email</small>
                            <span>{currentUser.email}</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--background)', borderRadius: 'var(--radius-sm)' }}>
                        <Calendar size={20} style={{ color: 'var(--primary)' }} />
                        <div>
                            <small style={{ display: 'block', color: 'var(--text-muted)' }}>Member Since</small>
                            <span>{joinDate}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDetails;
