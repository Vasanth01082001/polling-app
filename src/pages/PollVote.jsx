import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { doc, getDoc, runTransaction, collection, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

const PollVote = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [pollData, setPollData] = useState(null);
    const [selectedOption, setSelectedOption] = useState(null);
    const [loading, setLoading] = useState(true);
    const [voting, setVoting] = useState(false);
    const [hasVoted, setHasVoted] = useState(false);

    useEffect(() => {
        const fetchPollAndStatus = async () => {
            try {
                // Fetch Poll Data
                const docRef = doc(db, "polls", id);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setPollData({ id: docSnap.id, ...docSnap.data() });
                } else {
                    console.log("No such document!");
                    // Handle 404
                }

                // Check if user has voted
                if (currentUser) {
                    const votesQ = query(
                        collection(db, "votes"),
                        where("pollId", "==", id),
                        where("userId", "==", currentUser.uid)
                    );
                    const voteSnap = await getDocs(votesQ);
                    if (!voteSnap.empty) {
                        setHasVoted(true);
                        const voteData = voteSnap.docs[0].data();
                        setSelectedOption(voteData.optionId);
                    }
                }
            } catch (error) {
                console.error("Error fetching poll details:", error);
            }
            setLoading(false);
        };

        fetchPollAndStatus();
    }, [id, currentUser]);

    const handleVote = async () => {
        if (!selectedOption || !currentUser || hasVoted) return;

        setVoting(true);
        try {
            await runTransaction(db, async (transaction) => {
                const sfDocRef = doc(db, "polls", id);
                const sfDoc = await transaction.get(sfDocRef);
                if (!sfDoc.exists()) {
                    throw "Document does not exist!";
                }

                const data = sfDoc.data();
                const newOptions = data.options.map(opt => {
                    if (opt.id === selectedOption) {
                        return { ...opt, voteCount: (opt.voteCount || 0) + 1 };
                    }
                    return opt;
                });

                const newTotalVotes = (data.totalVotes || 0) + 1;

                // Update Poll
                transaction.update(sfDocRef, {
                    options: newOptions,
                    totalVotes: newTotalVotes
                });

                // Record Vote
                const voteRef = doc(collection(db, "votes")); // Auto-ID
                transaction.set(voteRef, {
                    pollId: id,
                    userId: currentUser.uid,
                    optionId: selectedOption,
                    votedAt: new Date()
                });
            });

            // Redirect to voted page or public page
            navigate('/voted');
        } catch (e) {
            console.error("Transaction failed: ", e);
            alert("Vote failed. Please try again.");
        }
        setVoting(false);
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '2rem' }}>Loading poll...</div>;
    if (!pollData) return <div style={{ textAlign: 'center', marginTop: '2rem' }}>Poll not found.</div>;

    const isVoteDisabled = !selectedOption || hasVoted || voting || !currentUser;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <button
                onClick={() => navigate(-1)}
                className="btn"
                style={{
                    color: 'var(--text-muted)',
                    paddingLeft: 0,
                    marginBottom: '1.5rem',
                    background: 'transparent'
                }}
            >
                <ArrowLeft size={20} style={{ marginRight: '0.5rem' }} />
                Back
            </button>

            <div className="card">
                <div style={{ marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{pollData.title}</h1>
                        <button className="icon-btn" title="Share">
                            <Share2 size={20} />
                        </button>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: '1.6' }}>
                        {pollData.description}
                    </p>
                    <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        <span>Created by <strong>{pollData.creatorName}</strong></span>
                        <span>•</span>
                        <span>{pollData.totalVotes || 0} votes</span>
                    </div>
                    {hasVoted && (
                        <div style={{
                            marginTop: '1rem',
                            background: '#dcfce7',
                            color: '#166534',
                            padding: '0.5rem 1rem',
                            borderRadius: '4px',
                            display: 'inline-block'
                        }}>
                            You have already voted on this poll.
                        </div>
                    )}
                    {!currentUser && (
                        <div style={{
                            marginTop: '1rem',
                            background: '#fff7ed',
                            color: '#c2410c',
                            padding: '0.5rem 1rem',
                            borderRadius: '4px',
                            display: 'inline-block'
                        }}>
                            Please sign in to vote.
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                    {pollData.options.map((option) => (
                        <label
                            key={option.id}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '1.25rem',
                                borderRadius: 'var(--radius-md)',
                                border: `2px solid ${selectedOption === option.id ? 'var(--primary)' : 'var(--border)'}`,
                                background: selectedOption === option.id ? '#eef2ff' : 'var(--background)',
                                cursor: hasVoted ? 'default' : 'pointer',
                                transition: 'all 0.2s ease',
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                        >
                            {/* Progress Bar Background (Optional Polish) */}
                            {hasVoted && (
                                <div style={{
                                    position: 'absolute',
                                    left: 0, top: 0, bottom: 0,
                                    width: `${pollData.totalVotes > 0 ? (option.voteCount / pollData.totalVotes) * 100 : 0}%`,
                                    background: 'rgba(79, 70, 229, 0.1)',
                                    zIndex: 0
                                }}></div>
                            )}

                            <input
                                type="radio"
                                name="poll-option"
                                value={option.id}
                                checked={selectedOption === option.id}
                                onChange={() => !hasVoted && setSelectedOption(option.id)}
                                disabled={hasVoted || !currentUser}
                                style={{
                                    width: '1.25rem',
                                    height: '1.25rem',
                                    marginRight: '1rem',
                                    accentColor: 'var(--primary)',
                                    zIndex: 1
                                }}
                            />
                            <div style={{ flex: 1, zIndex: 1, display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: '1.1rem', fontWeight: selectedOption === option.id ? '500' : '400' }}>
                                    {option.text}
                                </span>
                                {hasVoted && (
                                    <span style={{ fontWeight: 600, color: 'var(--primary)' }}>
                                        {pollData.totalVotes > 0 ? Math.round((option.voteCount / pollData.totalVotes) * 100) : 0}%
                                        {/* ({option.voteCount}) */}
                                    </span>
                                )}
                            </div>
                        </label>
                    ))}
                </div>

                <button
                    className="btn btn-primary"
                    disabled={isVoteDisabled}
                    onClick={handleVote}
                    style={{
                        width: '100%',
                        padding: '1rem',
                        fontSize: '1.1rem',
                        opacity: isVoteDisabled ? 0.7 : 1,
                        cursor: isVoteDisabled ? 'not-allowed' : 'pointer'
                    }}
                >
                    {voting ? 'Submitting...' : hasVoted ? 'Voted' : 'Submit Vote'}
                </button>
            </div>
        </div>
    );
};

export default PollVote;
