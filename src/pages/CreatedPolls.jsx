import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PollCard from '../components/PollCard';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy, updateDoc, doc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

const CreatedPolls = () => {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [polls, setPolls] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCreatedPolls = async () => {
        if (!currentUser) return;
        setLoading(true);
        try {
            const q = query(
                collection(db, "polls"),
                where("creatorId", "==", currentUser.uid)
            );
            const snapshot = await getDocs(q);
            const pollsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            // Sort client-side to avoid needing a composite index
            pollsData.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);

            setPolls(pollsData);
        } catch (error) {
            console.error("Error fetching created polls:", error);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchCreatedPolls();
    }, [currentUser]);

    const handlePublish = async (pollId) => {
        if (!window.confirm("Are you sure you want to publish this poll? It will become visible to everyone.")) return;

        try {
            const pollRef = doc(db, "polls", pollId);
            await updateDoc(pollRef, { status: 'published' });

            // Update local state
            setPolls(polls.map(p => p.id === pollId ? { ...p, status: 'published' } : p));
        } catch (error) {
            console.error("Error publishing poll:", error);
            alert("Failed to publish poll.");
        }
    };

    if (!currentUser) {
        return (
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <h2>Please sign in to view your created polls.</h2>
            </div>
        );
    }

    if (loading) return <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>;

    return (
        <div>
            <h1 style={{ marginBottom: '2rem' }}>My Created Polls</h1>
            {polls.length === 0 ? (
                <div className="card">
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>You haven't created any polls yet.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {polls.map(poll => (
                        <div key={poll.id} style={{ position: 'relative' }}>
                            <PollCard
                                title={poll.title}
                                description={poll.description}
                                votes={poll.totalVotes || 0}
                                creatorName={poll.creatorName}
                                actionLabel={poll.status === 'published' ? 'Published' : 'Publish Poll'}
                                disabled={poll.status === 'published'}
                                onVote={() => handlePublish(poll.id)}
                            />
                            {/* Status Badge */}
                            <div style={{
                                position: 'absolute',
                                top: '1rem',
                                right: '1rem',
                                background: poll.status === 'published' ? '#dcfce7' : '#f1f5f9',
                                color: poll.status === 'published' ? '#166534' : '#64748b',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '99px',
                                fontSize: '0.75rem',
                                fontWeight: '600',
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em',
                                zIndex: 10
                            }}>
                                {poll.status === 'published' ? 'Public' : 'Draft'}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CreatedPolls;
