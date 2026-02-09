import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../Navbar/Navbar';
import './SocialNetwork.css';
import API_BASE_URL from '../../config';

const SocialNetwork = ({ token, isAuthenticated, onLogout }) => {
    const [posts, setPosts] = useState([]);
    const [friends, setFriends] = useState([]);
    const [messages, setMessages] = useState([]);
    const [newPost, setNewPost] = useState('');
    const [activeTab, setActiveTab] = useState('posts');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [friendRequests, setFriendRequests] = useState([]);
    const [selectedFriend, setSelectedFriend] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [currentUserId, setCurrentUserId] = useState(null);
    const messagesEndRef = useRef(null);

    // Decoder le user id depuis le JWT token
    useEffect(() => {
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                setCurrentUserId(payload.user_id);
            } catch (e) {
                console.error('Erreur decodage token:', e);
            }
        }
    }, [token]);

    // Headers pour les requetes API
    const getHeaders = () => ({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    });

    // --- Chargement des donnees ---

    const loadPosts = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await fetch(`${API_BASE_URL}/api/social/posts/`, {
                headers: getHeaders()
            });
            if (response.ok) {
                const data = await response.json();
                setPosts(data);
            } else if (response.status === 401) {
                setError('Session expiree. Veuillez vous reconnecter.');
            }
        } catch (err) {
            setError('Erreur lors du chargement des posts');
        } finally {
            setLoading(false);
        }
    };

    const loadFriends = async () => {
        try {
            setError('');
            const response = await fetch(`${API_BASE_URL}/api/social/friends/`, {
                headers: getHeaders()
            });
            if (response.ok) {
                const data = await response.json();
                setFriends(data);
            }
        } catch (err) {
            setError('Erreur lors du chargement des amis');
        }
    };

    const loadFriendRequests = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/social/friend-requests/`, {
                headers: getHeaders()
            });
            if (response.ok) {
                const data = await response.json();
                setFriendRequests(data);
            }
        } catch (err) {
            console.error('Erreur chargement demandes:', err);
        }
    };

    const loadMessages = async (friendId) => {
        try {
            setError('');
            const response = await fetch(`${API_BASE_URL}/api/social/messages/${friendId}/`, {
                headers: getHeaders()
            });
            if (response.ok) {
                const data = await response.json();
                setMessages(data);
                // Scroll vers le bas
                setTimeout(() => {
                    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
            }
        } catch (err) {
            setError('Erreur lors du chargement des messages');
        }
    };

    // --- Actions ---

    const handleCreatePost = async (e) => {
        e.preventDefault();
        if (!newPost.trim()) return;
        try {
            setError('');
            const response = await fetch(`${API_BASE_URL}/api/social/posts/`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ content: newPost })
            });
            if (response.ok) {
                setNewPost('');
                loadPosts();
            } else {
                const data = await response.json();
                setError(data.detail || 'Erreur lors de la creation du post');
            }
        } catch (err) {
            setError('Erreur lors de la creation du post');
        }
    };

    const handleLikePost = async (postId) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/social/posts/${postId}/like/`, {
                method: 'POST',
                headers: getHeaders()
            });
            if (response.ok) {
                loadPosts();
            }
        } catch (err) {
            console.error('Erreur like:', err);
        }
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        try {
            setError('');
            const response = await fetch(`${API_BASE_URL}/api/social/search/users/?q=${encodeURIComponent(searchQuery)}`, {
                headers: getHeaders()
            });
            if (response.ok) {
                const data = await response.json();
                setSearchResults(data);
            }
        } catch (err) {
            setError('Erreur lors de la recherche');
        }
    };

    const handleSearchKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const sendFriendRequest = async (userId) => {
        try {
            setError('');
            const response = await fetch(`${API_BASE_URL}/api/social/friend-requests/send/${userId}/`, {
                method: 'POST',
                headers: getHeaders()
            });
            if (response.ok) {
                setSearchResults(searchResults.filter(user => user.id !== userId));
                alert('Demande d\'ami envoyee !');
            } else {
                const data = await response.json();
                setError(data.error || 'Erreur lors de l\'envoi');
            }
        } catch (err) {
            setError('Erreur lors de l\'envoi de la demande');
        }
    };

    const respondFriendRequest = async (friendshipId, accept) => {
        try {
            setError('');
            const url = accept
                ? `${API_BASE_URL}/api/social/friend-requests/${friendshipId}/accept/`
                : `${API_BASE_URL}/api/social/friend-requests/${friendshipId}/decline/`;
            const response = await fetch(url, {
                method: 'POST',
                headers: getHeaders()
            });
            if (response.ok) {
                loadFriendRequests();
                if (accept) loadFriends();
            }
        } catch (err) {
            setError('Erreur lors de la reponse');
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedFriend) return;
        try {
            setError('');
            const response = await fetch(`${API_BASE_URL}/api/social/messages/send/${selectedFriend.id}/`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ content: newMessage })
            });
            if (response.ok) {
                setNewMessage('');
                loadMessages(selectedFriend.id);
            } else {
                const data = await response.json();
                setError(data.error || 'Erreur lors de l\'envoi du message');
            }
        } catch (err) {
            setError('Erreur lors de l\'envoi du message');
        }
    };

    // --- Effets ---

    useEffect(() => {
        if (activeTab === 'posts') {
            loadPosts();
        } else if (activeTab === 'friends') {
            loadFriends();
            loadFriendRequests();
        } else if (activeTab === 'messages') {
            loadFriends();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab]);

    useEffect(() => {
        if (selectedFriend) {
            loadMessages(selectedFriend.id);
            // Rafraichir les messages toutes les 5 secondes
            const interval = setInterval(() => {
                loadMessages(selectedFriend.id);
            }, 5000);
            return () => clearInterval(interval);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedFriend]);

    return (
        <div className="social-network">
            <Navbar isAuthenticated={isAuthenticated} onLogout={onLogout} />

            <div className="social-container">
                <div className="social-header">
                    <h1>Reseau Social</h1>
                    <div className="tab-navigation">
                        <button
                            className={activeTab === 'posts' ? 'active' : ''}
                            onClick={() => setActiveTab('posts')}
                        >
                            📝 Posts
                        </button>
                        <button
                            className={activeTab === 'friends' ? 'active' : ''}
                            onClick={() => setActiveTab('friends')}
                        >
                            👥 Amis
                        </button>
                        <button
                            className={activeTab === 'messages' ? 'active' : ''}
                            onClick={() => setActiveTab('messages')}
                        >
                            💬 Messages
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="error-message">
                        {error}
                        <button onClick={() => setError('')} style={{ marginLeft: 10, cursor: 'pointer', background: 'none', border: 'none', color: 'inherit', fontWeight: 'bold' }}>✕</button>
                    </div>
                )}

                {/* === POSTS === */}
                {activeTab === 'posts' && (
                    <div className="posts-section">
                        <form onSubmit={handleCreatePost} className="create-post">
                            <textarea
                                value={newPost}
                                onChange={(e) => setNewPost(e.target.value)}
                                placeholder="Que voulez-vous partager ?"
                                rows="3"
                            />
                            <button type="submit" disabled={!newPost.trim()}>
                                Publier
                            </button>
                        </form>

                        <div className="posts-list">
                            {posts.length === 0 && !loading && (
                                <p style={{ textAlign: 'center', color: '#888', padding: 20 }}>
                                    Aucun post pour le moment. Publiez quelque chose !
                                </p>
                            )}
                            {posts.map(post => (
                                <div key={post.id} className="post-card">
                                    <div className="post-header">
                                        <strong>{post.author?.username || 'Utilisateur'}</strong>
                                        <span className="post-date">
                                            {new Date(post.created_at).toLocaleDateString('fr-FR', {
                                                day: 'numeric', month: 'long', year: 'numeric',
                                                hour: '2-digit', minute: '2-digit'
                                            })}
                                        </span>
                                    </div>
                                    <div className="post-content">{post.content}</div>
                                    <div className="post-actions">
                                        <button onClick={() => handleLikePost(post.id)}>
                                            {post.user_liked ? '❤️' : '🤍'} {post.likes_count || 0}
                                        </button>
                                        <span>💬 {post.comments_count || 0}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* === AMIS === */}
                {activeTab === 'friends' && (
                    <div className="friends-section">
                        <div className="search-users">
                            <div className="search-form">
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyPress={handleSearchKeyPress}
                                    placeholder="Rechercher des utilisateurs..."
                                />
                                <button onClick={handleSearch}>Rechercher</button>
                            </div>

                            {searchResults.length > 0 && (
                                <div className="search-results">
                                    <h3>Resultats de recherche</h3>
                                    {searchResults.map(user => (
                                        <div key={user.id} className="user-card">
                                            <span>{user.username}</span>
                                            <button onClick={() => sendFriendRequest(user.id)}>
                                                ➕ Ajouter
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {friendRequests.length > 0 && (
                            <div className="friend-requests">
                                <h3>Demandes d'amis ({friendRequests.length})</h3>
                                {friendRequests.map(req => (
                                    <div key={req.id} className="request-card">
                                        <span>{req.sender?.username || 'Utilisateur'}</span>
                                        <div className="request-actions">
                                            <button className="accept-btn" onClick={() => respondFriendRequest(req.id, true)}>
                                                ✅ Accepter
                                            </button>
                                            <button className="decline-btn" onClick={() => respondFriendRequest(req.id, false)}>
                                                ❌ Refuser
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="friends-list">
                            <h3>Mes amis ({friends.length})</h3>
                            {friends.length === 0 && (
                                <p style={{ color: '#888', padding: 10 }}>
                                    Vous n'avez pas encore d'amis. Recherchez des utilisateurs !
                                </p>
                            )}
                            {friends.map(friend => (
                                <div key={friend.id} className="friend-card">
                                    <span>👤 {friend.username}</span>
                                    <button onClick={() => {
                                        setSelectedFriend(friend);
                                        setActiveTab('messages');
                                    }}>
                                        💬 Message
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* === MESSAGES === */}
                {activeTab === 'messages' && (
                    <div className="messages-section">
                        <div className="messages-container">
                            <div className="friends-sidebar">
                                <h3>Conversations</h3>
                                {friends.length === 0 && (
                                    <p style={{ color: '#888', padding: 10, fontSize: '0.9rem' }}>
                                        Ajoutez des amis pour commencer a discuter
                                    </p>
                                )}
                                {friends.map(friend => (
                                    <div
                                        key={friend.id}
                                        className={`friend-item ${selectedFriend?.id === friend.id ? 'active' : ''}`}
                                        onClick={() => setSelectedFriend(friend)}
                                    >
                                        👤 {friend.username}
                                    </div>
                                ))}
                            </div>

                            <div className="chat-area">
                                {selectedFriend ? (
                                    <>
                                        <div className="chat-header">
                                            <h3>Conversation avec {selectedFriend.username}</h3>
                                        </div>
                                        <div className="messages-list">
                                            {messages.length === 0 && (
                                                <p style={{ textAlign: 'center', color: '#888', padding: 20 }}>
                                                    Aucun message. Envoyez le premier !
                                                </p>
                                            )}
                                            {messages.map(message => (
                                                <div
                                                    key={message.id}
                                                    className={`message ${
                                                        message.sender?.id === currentUserId ||
                                                        String(message.sender?.id) === String(currentUserId)
                                                            ? 'sent' : 'received'
                                                    }`}
                                                >
                                                    <div className="message-content">{message.content}</div>
                                                    <div className="message-time">
                                                        {new Date(message.created_at).toLocaleTimeString('fr-FR', {
                                                            hour: '2-digit', minute: '2-digit'
                                                        })}
                                                    </div>
                                                </div>
                                            ))}
                                            <div ref={messagesEndRef} />
                                        </div>
                                        <form onSubmit={handleSendMessage} className="message-form">
                                            <input
                                                type="text"
                                                value={newMessage}
                                                onChange={(e) => setNewMessage(e.target.value)}
                                                placeholder="Tapez votre message..."
                                                autoFocus
                                            />
                                            <button type="submit" disabled={!newMessage.trim()}>
                                                Envoyer
                                            </button>
                                        </form>
                                    </>
                                ) : (
                                    <div className="no-chat-selected">
                                        <p>💬 Selectionnez un ami pour commencer une conversation</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {loading && <div className="loading">Chargement...</div>}
            </div>
        </div>
    );
};

export default SocialNetwork;
