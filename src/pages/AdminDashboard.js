import { useState, useEffect } from 'react';
import authService from '../services/authService';
import api from '../services/api';

function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [userCards, setUserCards] = useState({});
    const [showCards, setShowCards] = useState({});
    const [cardHistory, setCardHistory] = useState({});
    const [showHistory, setShowHistory] = useState({});

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const response = await api.get('/api/users');
            setUsers(response.data.content);
        } catch (err) {
            setError('Error al cargar usuarios.');
        } finally {
            setLoading(false);
        }
    };

    const handleIssueCard = async (userId) => {
        try {
            await api.post(`/api/users/${userId}/cards`);
            setMessage(`Tarjeta emitida exitosamente al usuario ${userId}`);
            setTimeout(() => setMessage(''), 3000);
            if (showCards[userId]) {
                handleShowCards(userId);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Error al emitir tarjeta.');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleShowCards = async (userId) => {
        if (showCards[userId]) {
            setShowCards({ ...showCards, [userId]: false });
            return;
        }
        try {
            const response = await api.get(`/api/users/${userId}/cards`);
            setUserCards({ ...userCards, [userId]: response.data });
            setShowCards({ ...showCards, [userId]: true });
        } catch (err) {
            setError('Error al cargar tarjetas.');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleShowHistory = async (cardId) => {
        if (showHistory[cardId]) {
            setShowHistory({ ...showHistory, [cardId]: false });
            return;
        }
        try {
            const response = await api.get(`/api/cards/${cardId}/history`);
            setCardHistory({ ...cardHistory, [cardId]: response.data.content });
            setShowHistory({ ...showHistory, [cardId]: true });
        } catch (err) {
            setError('Error al cargar historial.');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleBlockCard = async (cardId, userId) => {
        try {
            await api.patch(`/api/cards/${cardId}/block`);
            setMessage('Tarjeta bloqueada exitosamente.');
            setTimeout(() => setMessage(''), 3000);
            const response = await api.get(`/api/users/${userId}/cards`);
            setUserCards({ ...userCards, [userId]: response.data });
        } catch (err) {
            setError(err.response?.data?.message || 'Error al bloquear tarjeta.');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleUnblockCard = async (cardId, userId) => {
        try {
            await api.patch(`/api/cards/${cardId}/unblock`);
            setMessage('Tarjeta desbloqueada exitosamente.');
            setTimeout(() => setMessage(''), 3000);
            const response = await api.get(`/api/users/${userId}/cards`);
            setUserCards({ ...userCards, [userId]: response.data });
        } catch (err) {
            setError(err.response?.data?.message || 'Error al desbloquear tarjeta.');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleLogout = () => {
        authService.logout();
        window.location.href = '/';
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>🚌 UrbanPass — Admin</h1>
                <button style={styles.logoutButton} onClick={handleLogout}>
                    Cerrar sesión
                </button>
            </div>

            <div style={styles.content}>
                <h2 style={styles.sectionTitle}>Usuarios registrados</h2>

                {message && <p style={styles.success}>{message}</p>}
                {error && <p style={styles.error}>{error}</p>}
                {loading && <p>Cargando...</p>}

                {!loading && (
                    <table style={styles.table}>
                        <thead>
                        <tr>
                            <th style={styles.th}>ID</th>
                            <th style={styles.th}>Nombre</th>
                            <th style={styles.th}>Email</th>
                            <th style={styles.th}>Teléfono</th>
                            <th style={styles.th}>Acciones</th>
                        </tr>
                        </thead>
                        <tbody>
                        {users.map((user) => (
                            <>
                                <tr key={user.id} style={styles.tr}>
                                    <td style={styles.td}>{user.id}</td>
                                    <td style={styles.td}>{user.name}</td>
                                    <td style={styles.td}>{user.email}</td>
                                    <td style={styles.td}>{user.phone}</td>
                                    <td style={styles.td}>
                                        <div style={styles.actionsContainer}>
                                            <button
                                                style={styles.issueButton}
                                                onClick={() => handleIssueCard(user.id)}
                                            >
                                                Emitir tarjeta
                                            </button>
                                            <button
                                                style={styles.viewButton}
                                                onClick={() => handleShowCards(user.id)}
                                            >
                                                {showCards[user.id] ? 'Ocultar tarjetas' : 'Ver tarjetas'}
                                            </button>
                                        </div>
                                    </td>
                                </tr>

                                {showCards[user.id] && userCards[user.id] && (
                                    <tr>
                                        <td colSpan="5" style={styles.cardsCell}>
                                            {userCards[user.id].length === 0 ? (
                                                <p style={styles.noCards}>Este usuario no tiene tarjetas.</p>
                                            ) : (
                                                userCards[user.id].map((card) => (
                                                    <div key={card.id} style={styles.cardRow}>
                                                        <div style={styles.cardInfo}>
                                <span style={styles.cardNumber}>
                                  **** **** **** {card.cardNumber.slice(-4)}
                                </span>
                                                            <span style={styles.cardBalance}>Q{card.balance.toFixed(2)}</span>
                                                            <span style={{
                                                                ...styles.statusBadge,
                                                                backgroundColor: card.status === 'ACTIVE' ? '#2dc653' : '#e63946'
                                                            }}>
                                  {card.status === 'ACTIVE' ? 'Activa' : 'Bloqueada'}
                                </span>
                                                        </div>

                                                        <div style={styles.cardActions}>
                                                            <button
                                                                style={styles.historyButton}
                                                                onClick={() => handleShowHistory(card.id)}
                                                            >
                                                                {showHistory[card.id] ? 'Ocultar historial' : 'Ver historial'}
                                                            </button>
                                                            {card.status === 'ACTIVE' ? (
                                                                <button
                                                                    style={styles.blockButton}
                                                                    onClick={() => handleBlockCard(card.id, user.id)}
                                                                >
                                                                    Bloquear
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    style={styles.unblockButton}
                                                                    onClick={() => handleUnblockCard(card.id, user.id)}
                                                                >
                                                                    Desbloquear
                                                                </button>
                                                            )}
                                                        </div>

                                                        {showHistory[card.id] && cardHistory[card.id] && (
                                                            <div style={styles.historyContainer}>
                                                                <h4 style={styles.historyTitle}>Historial</h4>
                                                                {cardHistory[card.id].length === 0 ? (
                                                                    <p style={styles.noHistory}>No hay transacciones.</p>
                                                                ) : (
                                                                    cardHistory[card.id].map((tx) => (
                                                                        <div key={tx.id} style={styles.txRow}>
                                                                            <div>
                                          <span style={styles.txType}>
                                            {tx.type === 'RECHARGE' ? '💰 Recarga' : '🚌 Validación'}
                                          </span>
                                                                                <span style={styles.txDate}>
                                            {new Date(tx.timestamp).toLocaleDateString()}
                                          </span>
                                                                            </div>
                                                                            <div>
                                          <span style={{
                                              ...styles.txAmount,
                                              color: tx.type === 'RECHARGE' ? '#2dc653' : '#e63946'
                                          }}>
                                            {tx.type === 'RECHARGE' ? '+' : '-'}Q{tx.amount.toFixed(2)}
                                          </span>
                                                                                <span style={{
                                                                                    ...styles.txStatus,
                                                                                    color: tx.status === 'SUCCESS' ? '#2dc653' : '#e63946'
                                                                                }}>
                                            {tx.status === 'SUCCESS' ? '✓' : '✗'}
                                          </span>
                                                                            </div>
                                                                        </div>
                                                                    ))
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </>
                        ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: { minHeight: '100vh', backgroundColor: '#f0f4f8' },
    header: {
        backgroundColor: '#1a1a2e', padding: '16px 32px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    },
    title: { color: 'white', margin: 0, fontSize: '20px' },
    logoutButton: {
        backgroundColor: '#e63946', color: 'white', border: 'none',
        padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600',
    },
    content: { padding: '32px' },
    sectionTitle: { color: '#1a1a2e', marginBottom: '24px' },
    table: {
        width: '100%', borderCollapse: 'collapse', backgroundColor: 'white',
        borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
    },
    th: {
        backgroundColor: '#4361ee', color: 'white',
        padding: '14px 16px', textAlign: 'left', fontSize: '14px',
    },
    tr: { borderBottom: '1px solid #f0f0f0' },
    td: { padding: '14px 16px', fontSize: '14px', color: '#333' },
    actionsContainer: { display: 'flex', gap: '8px' },
    issueButton: {
        backgroundColor: '#2dc653', color: 'white', border: 'none',
        padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '12px',
    },
    viewButton: {
        backgroundColor: '#4361ee', color: 'white', border: 'none',
        padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '12px',
    },
    cardsCell: { padding: '16px', backgroundColor: '#f8f9fa' },
    noCards: { color: '#666', fontSize: '14px' },
    cardRow: {
        backgroundColor: 'white', borderRadius: '8px', padding: '16px',
        marginBottom: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
    },
    cardInfo: { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' },
    cardNumber: { fontSize: '14px', fontWeight: '600', color: '#1a1a2e', letterSpacing: '1px' },
    cardBalance: { fontSize: '14px', color: '#4361ee', fontWeight: '700' },
    statusBadge: {
        padding: '3px 8px', borderRadius: '20px', fontSize: '11px',
        fontWeight: '600', color: 'white',
    },
    cardActions: { display: 'flex', gap: '8px' },
    historyButton: {
        backgroundColor: '#6c757d', color: 'white', border: 'none',
        padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px',
    },
    blockButton: {
        backgroundColor: '#e63946', color: 'white', border: 'none',
        padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '12px',
    },
    unblockButton: {
        backgroundColor: '#2dc653', color: 'white', border: 'none',
        padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '12px',
    },
    historyContainer: {
        marginTop: '12px', backgroundColor: '#f8f9fa',
        borderRadius: '8px', padding: '12px',
    },
    historyTitle: { color: '#1a1a2e', marginBottom: '8px', marginTop: 0, fontSize: '14px' },
    noHistory: { color: '#666', fontSize: '13px' },
    txRow: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '8px 0', borderBottom: '1px solid #eee',
    },
    txType: { fontSize: '13px', color: '#333', display: 'block' },
    txDate: { fontSize: '11px', color: '#999' },
    txAmount: { fontSize: '13px', fontWeight: '600', display: 'block', textAlign: 'right' },
    txStatus: { fontSize: '11px' },
    success: {
        color: '#2dc653', backgroundColor: '#f0fff4',
        padding: '12px', borderRadius: '8px', marginBottom: '16px',
    },
    error: {
        color: '#e63946', backgroundColor: '#fff5f5',
        padding: '12px', borderRadius: '8px', marginBottom: '16px',
    },
};

export default AdminDashboard;