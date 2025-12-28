import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PollCard from '../components/PollCard';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy, documentId } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

const VotedPolls = () => {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [polls, setPolls] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchVotedPolls = async () => {
            if (!currentUser) {
                setLoading(false);
                return;
            }

            try {
                // 1. Get all votes by this user
                const votesQ = query(collection(db, "votes"), where("userId", "==", currentUser.uid));
                const votesSnap = await getDocs(votesQ);

                if (votesSnap.empty) {
                    setPolls([]);
                    setLoading(false);
                    return;
                }

                // 2. Extract unique Poll IDs
                const pollIds = [...new Set(votesSnap.docs.map(doc => doc.data().pollId))];

                // 3. Fetch Poll details (Firestore 'in' query limit is 10, so chunks might be needed for scale)
                // For MVP, if > 10, just slice or loop. Let's do a simple loop for safely.
                // Actually, documentId() 'in' query is good.

                // Chunking manually if needed, but for now simple Promise.all
                // 'in' operator supports up to 10 values.

                const pollsData = [];
                // Simple approach: Fetch all needed docs individually (parallel) to avoid batch limits for now
                // Or use batches of 10. Let's use individual fetches for simplicity if list is small.
                // Better yet, just fetch them.

                if (pollIds.length > 0) {
                    // Note: query with 'in' requires non-empty array
                    const chunks = [];
                    for (let i = 0; i < pollIds.length; i += 10) {
                        chunks.push(pollIds.slice(i, i + 10));
                    }

                    for (const chunk of chunks) {
                        const q = query(collection(db, "polls"), where(documentId(), 'in', chunk));
                        const snapshot = await getDocs(q);
                        snapshot.forEach(doc => {
                            pollsData.push({ id: doc.id, ...doc.data() });
                        });
                    }
                }

                setPolls(pollsData);
            } catch (error) {
                console.error("Error fetching voted polls:", error);
            }
            setLoading(false);
        };

        fetchVotedPolls();
    }, [currentUser]);

    if (!currentUser) {
        return (
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <h2>Please sign in to view your voted polls.</h2>
            </div>
        );
    }

    if (loading) return <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>;

    return (
        <div>
            <h1 style={{ marginBottom: '2rem' }}>Voted Polls</h1>
            {polls.length === 0 ? (
                <div className="card">
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>You haven't voted on any polls yet.</p>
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
                            actionLabel="View"
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default VotedPolls;
