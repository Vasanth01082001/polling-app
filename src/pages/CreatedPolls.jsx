import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PollCard from '../components/PollCard';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy, updateDoc, doc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { Edit2 } from 'lucide-react';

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

            // Filter out published polls (keep only drafts or undefined status)
            const draftPolls = pollsData.filter(poll => poll.status !== 'published');

            setPolls(draftPolls);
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
            // Remove from list since it is now published
            setPolls(polls.filter(p => p.id !== pollId));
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
                                onEdit={() => navigate(`/create?edit=${poll.id}`)}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CreatedPolls;
