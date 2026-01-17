
import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, onSnapshot, getDocs } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

export default function StudentDashboard({ isOpen, onClose, onImportCircuit }) {
    const [challenges, setChallenges] = useState([]);
    const { currentUser } = useAuth();
    const [notification, setNotification] = useState({ message: '', type: 'info', show: false });

    useEffect(() => {
        if (!isOpen) return;

        const q = query(collection(db, "challenges"));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedChallenges = [];
            snapshot.forEach((doc) => {
                fetchedChallenges.push({ id: doc.id, ...doc.data() });
            });

            // Client-side sort by createdAt descending
            fetchedChallenges.sort((a, b) => {
                const dateA = new Date(a.createdAt || 0);
                const dateB = new Date(b.createdAt || 0);
                return dateB - dateA;
            });

            setChallenges(fetchedChallenges);
        }, (error) => {
            console.error("Error fetching challenges: ", error);
            setNotification({ show: true, message: 'Error loading challenges: ' + error.message, type: 'error' });
        });

        return () => unsubscribe();
    }, [isOpen]);

    const loadChallenge = (challenge) => {
        onImportCircuit(challenge);
        onClose();
    };

    // Manual refresh function
    const handleRefresh = async () => {
        try {
            setNotification({ show: true, message: 'Refreshing challenges...', type: 'info' });
            const q = query(collection(db, "challenges"));
            const snapshot = await getDocs(q);
            const fetchedChallenges = [];
            snapshot.forEach((doc) => {
                fetchedChallenges.push({ id: doc.id, ...doc.data() });
            });

            // Client-side sort by createdAt descending
            fetchedChallenges.sort((a, b) => {
                const dateA = new Date(a.createdAt || 0);
                const dateB = new Date(b.createdAt || 0);
                return dateB - dateA;
            });

            setChallenges(fetchedChallenges);
            setNotification({ show: true, message: `Found ${fetchedChallenges.length} challenges.`, type: 'success' });

            // Auto hide notification
            setTimeout(() => setNotification(prev => ({ ...prev, show: false })), 3000);
        } catch (error) {
            console.error("Error refreshing challenges: ", error);
            setNotification({ show: true, message: 'Error refreshing: ' + error.message, type: 'error' });
        }
    };

    if (!isOpen) return null;

    return (
        <div className="teacher-dashboard-overlay">
            <div className="teacher-dashboard">
                <div className="teacher-dashboard-header">
                    <h2>🎒 Student Dashboard</h2>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                            className="action-btn small"
                            onClick={handleRefresh}
                            title="Refresh List"
                        >
                            🔄 Refresh
                        </button>
                        <button className="close-button" onClick={onClose}>
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="teacher-dashboard-content">
                    <div className="challenges-list">
                        {challenges.length === 0 ? (
                            <div className="empty-state">
                                <p>No challenges available right now.</p>
                                <p style={{ fontSize: '0.9em', color: '#94a3b8' }}>
                                    (If you are a student, ask your teacher to create one.)
                                </p>
                                <button className="action-btn small" onClick={handleRefresh} style={{ marginTop: '10px' }}>
                                    🔄 Try Refreshing
                                </button>
                            </div>
                        ) : (
                            challenges.map(challenge => (
                                <div key={challenge.id} className="challenge-card">
                                    <div className="challenge-header">
                                        <h4>{challenge.name}</h4>
                                        <span className={`difficulty-badge ${challenge.difficulty}`}>
                                            {challenge.difficulty}
                                        </span>
                                    </div>
                                    <p className="challenge-description">{challenge.description}</p>
                                    <div className="challenge-meta">
                                        <span>⏱️ {challenge.timeLimit} min</span>
                                        <span>👤 {challenge.authorName || 'Teacher'}</span>
                                    </div>
                                    <button
                                        onClick={() => loadChallenge(challenge)}
                                        className="action-btn load-btn"
                                        style={{ marginTop: '10px', width: '100%' }}
                                    >
                                        🚀 Start Challenge
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Debug Info Section - Hidden if no errors/issues to keep UI clean, but kept logic slightly visible if notification error */}
                {notification.show && (
                    <div className={`notification ${notification.type}`} style={{ position: 'absolute', bottom: '20px', left: '20px', right: '20px' }}>
                        {notification.message}
                        <button
                            style={{ background: 'none', border: 'none', float: 'right', cursor: 'pointer' }}
                            onClick={() => setNotification(prev => ({ ...prev, show: false }))}
                        >✕</button>
                    </div>
                )}
            </div>
        </div>
    );

}
