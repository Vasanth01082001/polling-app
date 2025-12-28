import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, X, ListPlus } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

const CreatePoll = () => {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [searchParams] = useSearchParams();
    const editId = searchParams.get('edit');

    // State initialization
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [options, setOptions] = useState([]);
    const [currentOption, setCurrentOption] = useState('');
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(!!editId);

    useEffect(() => {
        if (!editId || !currentUser) return;

        const fetchPoll = async () => {
            try {
                const docRef = doc(db, "polls", editId);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    if (data.creatorId !== currentUser.uid) {
                        alert("You can only edit your own polls.");
                        navigate('/created');
                        return;
                    }
                    if (data.status === 'published') {
                        alert("Cannot edit published polls.");
                        navigate('/published');
                        return;
                    }
                    setTitle(data.title);
                    setDescription(data.description);
                    setOptions(data.options || []);
                } else {
                    alert("Poll not found");
                    navigate('/created');
                }
            } catch (error) {
                console.error("Error fetching poll:", error);
            }
            setFetching(false);
        };
        fetchPoll();
    }, [editId, currentUser, navigate]);

    // Drag and Drop Logic (Simplified for brevity, reusing existing state)
    const [draggedItemIndex, setDraggedItemIndex] = useState(null);

    // Validation
    const isValid = title.trim().length > 0 && options.length >= 2;

    const handleAddOption = (e) => {
        e.preventDefault();
        if (!currentOption.trim()) return;

        setOptions([...options, { id: crypto.randomUUID(), text: currentOption.trim() }]);
        setCurrentOption('');
    };

    const handleRemoveOption = (id) => {
        setOptions(options.filter(opt => opt.id !== id));
    };

    // Drag handlers
    const handleDragStart = (index) => setDraggedItemIndex(index);
    const handleDragEnter = (index) => {
        if (draggedItemIndex === null || draggedItemIndex === index) return;
        const newOptions = [...options];
        const draggedItem = newOptions[draggedItemIndex];
        newOptions.splice(draggedItemIndex, 1);
        newOptions.splice(index, 0, draggedItem);
        setDraggedItemIndex(index);
        setOptions(newOptions);
    };
    const handleDragEnd = () => setDraggedItemIndex(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isValid || !currentUser) return;

        setLoading(true);
        try {
            const pollData = {
                title,
                description,
                options: options.map(opt => ({
                    id: opt.id,
                    text: opt.text,
                    voteCount: opt.voteCount || 0
                })),
                creatorId: currentUser.uid,
                creatorName: currentUser.displayName || 'Anonymous',
                creatorPhoto: currentUser.photoURL || null,
                totalVotes: editId ? undefined : 0, // Don't reset votes on edit (though drafts usually have 0)
                status: 'draft',
                updatedAt: serverTimestamp()
            };

            if (editId) {
                // Update existing
                const pollRef = doc(db, "polls", editId);
                // Remove undefined fields
                if (pollData.totalVotes === undefined) delete pollData.totalVotes;

                await updateDoc(pollRef, pollData);
            } else {
                // Create new
                pollData.createdAt = serverTimestamp();
                pollData.totalVotes = 0;
                await addDoc(collection(db, "polls"), pollData);
            }

            navigate('/created');
        } catch (error) {
            console.error("Error saving poll: ", error);
            alert("Failed to save poll.");
        }
        setLoading(false);
    };

    if (!currentUser) {
        return (
            <div style={{ textAlign: 'center', marginTop: '4rem' }}>
                <h2>Please sign in to create a poll.</h2>
            </div>
        );
    }

    if (fetching) return <div style={{ textAlign: 'center', padding: '2rem' }}>Loading poll details...</div>;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <ListPlus size={32} color="var(--primary)" />
                    {editId ? 'Edit Poll' : 'Create New Poll'}
                </h1>
                <p style={{ color: 'var(--text-muted)' }}>Set up your poll questions and options.</p>
            </div>

            <div className="card">
                <form onSubmit={handleSubmit}>
                    {/* Title Section */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                            Poll Title <span style={{ color: 'var(--danger)' }}>*</span>
                        </label>
                        <input
                            type="text"
                            className="input-field"
                            placeholder="e.g., What is your favorite programming language?"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    {/* Description Section */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                            Description <span style={{ color: 'var(--text-muted)', fontWeight: 'normal' }}>(Optional)</span>
                        </label>
                        <textarea
                            className="input-field"
                            rows="3"
                            placeholder="Provide some context for your poll..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            style={{ resize: 'vertical' }}
                        />
                    </div>

                    {/* Options Section */}
                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                            Poll Options <span style={{ color: 'var(--danger)' }}>*</span>
                        </label>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            Add at least 2 options for people to vote on. Drag items to reorder.
                        </p>

                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                            <input
                                type="text"
                                className="input-field"
                                style={{ marginBottom: 0 }}
                                placeholder="Enter an option..."
                                value={currentOption}
                                onChange={(e) => setCurrentOption(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleAddOption(e);
                                }}
                            />
                            <button
                                type="button"
                                onClick={handleAddOption}
                                className="btn"
                                style={{
                                    background: 'var(--surface)',
                                    border: '1px solid var(--border)',
                                    whiteSpace: 'nowrap'
                                }}
                                disabled={!currentOption.trim()}
                            >
                                <Plus size={20} />
                                Add
                            </button>
                        </div>

                        {/* Options List with DnD */}
                        {options.length > 0 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {options.map((opt, index) => (
                                    <div
                                        key={opt.id}
                                        draggable
                                        onDragStart={() => handleDragStart(index)}
                                        onDragEnter={() => handleDragEnter(index)}
                                        onDragEnd={handleDragEnd}
                                        onDragOver={(e) => e.preventDefault()}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '0.75rem 1rem',
                                            background: draggedItemIndex === index ? '#f1f5f9' : '#f8fafc',
                                            borderRadius: 'var(--radius-sm)',
                                            border: `1px solid ${draggedItemIndex === index ? 'var(--primary)' : 'var(--border)'}`,
                                            cursor: 'grab',
                                            opacity: draggedItemIndex === index ? 0.5 : 1,
                                            transition: 'all 0.2s ease'
                                        }}
                                    >
                                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                                            <div style={{ color: 'var(--text-muted)', cursor: 'grab' }}>
                                                <ListPlus size={16} />
                                            </div>
                                            <span style={{ color: 'var(--text-muted)', fontWeight: '500', minWidth: '1.5rem' }}>{index + 1}.</span>
                                            <span>{opt.text}</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveOption(opt.id)}
                                            style={{ color: 'var(--text-muted)', background: 'transparent', padding: '0.25rem' }}
                                            className="icon-btn"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={!isValid || loading}
                            style={{
                                paddingLeft: '2rem',
                                paddingRight: '2rem',
                                opacity: (!isValid || loading) ? 0.6 : 1,
                                cursor: (!isValid || loading) ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {loading ? 'Saving...' : (editId ? 'Save Changes' : 'Create Poll')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreatePoll;
