import React, { useState } from 'react';
import { Share2, User } from 'lucide-react';
import './PollCard.css';

const PollCard = ({ title, description, votes, onVote, creatorName }) => {
    const [showPreview, setShowPreview] = useState(false);

    return (
        <div className={`poll-card ${showPreview ? 'show-preview' : ''}`}>
            <div className="poll-content-wrapper">
                <div className="poll-main">
                    <h3 className="poll-title">{title}</h3>
                    <p className="poll-description">{description}</p>
                </div>
                <div
                    className="poll-creator-container"
                    onMouseEnter={() => setShowPreview(true)}
                    onMouseLeave={() => setShowPreview(false)}
                    onClick={() => setShowPreview(!showPreview)}
                >
                    <div className="creator-avatar">
                        <User size={18} />
                    </div>

                    {showPreview && (
                        <div className="user-preview-card">
                            <div className="preview-avatar">
                                <User size={64} strokeWidth={1.5} />
                            </div>
                            <div className="preview-info">
                                <span className="preview-label">Creator</span>
                                <span className="preview-name">{creatorName || 'Unknown User'}</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="poll-footer">
                <span className="poll-votes">{votes} votes</span>
                <div className="poll-actions">
                    <button className="icon-btn" title="Share poll">
                        <Share2 size={18} />
                    </button>
                    <button className="vote-button" onClick={onVote}>
                        Vote
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PollCard;
