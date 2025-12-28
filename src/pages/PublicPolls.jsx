import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PollCard from '../components/PollCard';
import { db } from '../lib/firebase';
import { collection, query, orderBy, getDocs, where, limit, startAfter } from 'firebase/firestore';

const PublicPolls = () => {
    const navigate = useNavigate();
    const [polls, setPolls] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [lastVisible, setLastVisible] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const POLLS_PER_PAGE = 10;

    const fetchPolls = async (isInitial = true) => {
        try {
            if (isInitial) setLoading(true);
            else setLoadingMore(true);

            let q;
            if (isInitial) {
                q = query(
                    collection(db, "polls"),
                    where("status", "==", "published"),
                    orderBy("createdAt", "desc"),
                    limit(POLLS_PER_PAGE)
                );
            } else {
                q = query(
                    collection(db, "polls"),
                    where("status", "==", "published"),
                    orderBy("createdAt", "desc"),
                    startAfter(lastVisible),
                    limit(POLLS_PER_PAGE)
                );
            }

            const snapshot = await getDocs(q);

            // Check if we have loaded all polls
            setHasMore(!snapshot.empty && snapshot.docs.length === POLLS_PER_PAGE);

            if (!snapshot.empty) {
                setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
                const newPolls = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                if (isInitial) {
                    setPolls(newPolls);
                } else {
                    setPolls(prev => [...prev, ...newPolls]);
                }
            } else if (isInitial) {
                setPolls([]);
            }
        } catch (error) {
            console.error("Error fetching polls:", error);
            // If error is due to missing index, it will still log clearly in console
        }
        setLoading(false);
        setLoadingMore(false);
    };

    useEffect(() => {
        fetchPolls(true);
    }, []);

    const handleLoadMore = () => {
        if (!loadingMore && hasMore) {
            fetchPolls(false);
        }
    };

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

                    {hasMore && (
                        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                            <button
                                className="btn"
                                onClick={handleLoadMore}
                                disabled={loadingMore}
                                style={{ background: 'white', border: '1px solid var(--border)' }}
                            >
                                {loadingMore ? 'Loading...' : 'Load More Polls'}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default PublicPolls;
