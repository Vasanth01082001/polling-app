import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PollCard from '../components/PollCard';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

const PublishedPolls = () => {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [polls, setPolls] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPublishedPolls = async () => {
            if (!currentUser) {
                setLoading(false);
                return;
            }

            try {
                const q = query(
                    collection(db, "polls"),
                    where("creatorId", "==", currentUser.uid),
                    where("status", "==", "published")
                );
                const snapshot = await getDocs(q);
                const pollsData = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                // Sort client-side
                pollsData.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);

                setPolls(pollsData);
            } catch (error) {
                console.error("Error fetching published polls:", error);
            }
            setLoading(false);
        };

        fetchPublishedPolls();
    }, [currentUser]);

    if (!currentUser) {
        return (
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <h2>Please sign in to view your published polls.</h2>
            </div>
        );
    }

    if (loading) return <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>;

    return (
        <div>
            <h1 style={{ marginBottom: '2rem' }}>My Published Polls</h1>
            {polls.length === 0 ? (
                <div className="card">
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>You haven't published any polls yet.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {polls.map(poll => (
                        <PollCard
                            key={poll.id}
                            title={poll.title}
                            description={poll.description}
                            votes={poll.totalVotes || 0}
                            creatorName={poll.creatorName}
                            onVote={() => navigate(`/poll/${poll.id}`)}
                            actionLabel="View Results"
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default PublishedPolls;
