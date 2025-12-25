import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PollCard from '../components/PollCard';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, where } from 'firebase/firestore';

const PublicPolls = () => {
    const navigate = useNavigate();
    const [polls, setPolls] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Real-time listener for PUBLIC polls only
        const q = query(
            collection(db, "polls"),
            where("status", "==", "published"),
            orderBy("createdAt", "desc")
        );
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const pollsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setPolls(pollsData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching polls:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '2rem' }}>Loading polls...</div>;
    }

    return (
        <div>
            <h1 style={{ marginBottom: '2rem' }}>Public Polls</h1>
            {polls.length === 0 ? (
                <div className="card">
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No polls found. Be the first to create one!</p>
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
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default PublicPolls;
