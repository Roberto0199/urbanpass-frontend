import { useState, useEffect } from 'react';
import authService from '../services/authService';
import api from '../services/api';

function UserDashboard() {
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [rechargeAmount, setRechargeAmount] = useState({});
    const [history, setHistory] = useState({});
    const [showHistory, setShowHistory] = useState({});
    const email = authService.getEmail();

    useEffect(() => {
        loadCards();
    }, []);

    const loadCards = async () => {
        try {
            const meResponse = await api.get('/api/users/me');
            const userId = meResponse.data.id;
            const cardsResponse = await api.get(`/api/users/${userId}/cards`);
            setCards(cardsResponse.data);
        } catch (err) {
            setError('Error al cargar tarjetas.');
        } finally {
            setLoading(false);
        }
    };

    const handleRecharge = async (cardId) => {
        const amount = rechargeAmount[cardId];
        if (!amount || amount < 10) {
            setError('El monto mínimo de recarga es Q10.00');
            setTimeout(() => setError(''), 3000);
            return;
        }
        try {
            await api.post(`/api/cards/${cardId}/recharge`, { amount: parseFloat(amount) });
            setMessage(`Recarga de Q${amount} exitosa!`);
            setTimeout(() => setMessage(''), 3000);
            setRechargeAmount({ ...rechargeAmount, [cardId]: '' });
            loadCards();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al recargar.');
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
            setHistory({ ...history, [cardId]: response.data.content });
            setShowHistory({ ...showHistory, [cardId]: true });
        } catch (err) {
            setError('Error al cargar historial.');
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
                <h1 style={styles.title}>UrbanPass</h1>
                <div style={styles.headerRight}>
                    <span style={styles.emailText}>{email}</span>
                    <button style={styles.logoutButton} onClick={handleLogout}>
                        Cerrar sesión
                    </button>
                </div>
            </div>

            <div style={styles.content}>
                <h2 style={styles.sectionTitle}>Mis tarjetas</h2>

                {message && <p style={styles.success}>{message}</p>}
                {error && <p style={styles.error}>{error}</p>}
                {loading && <p>Cargando...</p>}

                {!loading && cards.length === 0 && (
                    <p style={styles.noCards}>No tienes tarjetas registradas.</p>
                )}

                <div style={styles.cardsGrid}>
                    {cards.map((card) => (
                        <div key={card.id}>
                            <div style={styles.card}>
                                <div style={styles.cardHeader}>
                  <span style={styles.cardNumber}>
                    **** **** **** {card.cardNumber.slice(-4)}
                  </span>
                                    <span style={{
                                        ...styles.statusBadge,
                                        backgroundColor: card.status === 'ACTIVE' ? '#2dc653' : '#e63946'
                                    }}>
                    {card.status === 'ACTIVE' ? 'Activa' : 'Bloqueada'}
                  </span>
                                </div>

                                <div style={styles.cardBalance}>
                                    <span style={styles.balanceLabel}>Saldo disponible</span>
                                    <span style={styles.balanceAmount}>Q{card.balance.toFixed(2)}</span>
                                </div>

                                {card.status === 'ACTIVE' && (
                                    <div style={styles.rechargeSection}>
                                        <input
                                            style={styles.rechargeInput}
                                            type="number"
                                            placeholder="Monto (Q10 - Q500)"
                                            value={rechargeAmount[card.id] || ''}
                                            onChange={(e) => setRechargeAmount({
                                                ...rechargeAmount,
                                                [card.id]: e.target.value
                                            })}
                                        />
                                        <button
                                            style={styles.rechargeButton}
                                            onClick={() => handleRecharge(card.id)}
                                        >
                                            Recargar
                                        </button>
                                    </div>
                                )}

                                <button
                                    style={styles.historyButton}
                                    onClick={() => handleShowHistory(card.id)}
                                >
                                    {showHistory[card.id] ? 'Ocultar historial' : 'Ver historial'}
                                </button>
                            </div>

                            {showHistory[card.id] && history[card.id] && (
                                <div style={styles.historyContainer}>
                                    <h4 style={styles.historyTitle}>Historial de transacciones</h4>
                                    {history[card.id].length === 0 && (
                                        <p style={styles.noHistory}>No hay transacciones aún.</p>
                                    )}
                                    {history[card.id].map((tx) => (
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
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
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
    headerRight: { display: 'flex', alignItems: 'center', gap: '16px' },
    emailText: { color: '#aaa', fontSize: '14px' },
    logoutButton: {
        backgroundColor: '#e63946', color: 'white', border: 'none',
        padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600',
    },
    content: { padding: '32px' },
    sectionTitle: { color: '#1a1a2e', marginBottom: '24px' },
    cardsGrid: {
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px',
    },
    card: {
        backgroundColor: '#1a1a2e', borderRadius: '16px', padding: '24px',
        color: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
    },
    cardHeader: {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: '24px',
    },
    cardNumber: { fontSize: '16px', letterSpacing: '2px' },
    statusBadge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
    cardBalance: { display: 'flex', flexDirection: 'column', marginBottom: '20px' },
    balanceLabel: { fontSize: '12px', color: '#aaa', marginBottom: '4px' },
    balanceAmount: { fontSize: '28px', fontWeight: '700' },
    rechargeSection: { display: 'flex', gap: '8px', marginBottom: '12px' },
    rechargeInput: {
        flex: 1, padding: '8px 12px', borderRadius: '8px', border: 'none',
        fontSize: '14px', backgroundColor: '#ffffff20', color: 'white', outline: 'none',
    },
    rechargeButton: {
        backgroundColor: '#4361ee', color: 'white', border: 'none',
        padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px',
    },
    historyButton: {
        width: '100%', backgroundColor: '#ffffff15', color: 'white', border: 'none',
        padding: '8px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', marginTop: '8px',
    },
    historyContainer: {
        backgroundColor: 'white', borderRadius: '12px', padding: '16px',
        marginTop: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
    },
    historyTitle: { color: '#1a1a2e', marginBottom: '12px', marginTop: 0 },
    noHistory: { color: '#666', fontSize: '14px' },
    txRow: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '10px 0', borderBottom: '1px solid #f0f0f0',
    },
    txType: { fontSize: '14px', color: '#333', display: 'block' },
    txDate: { fontSize: '12px', color: '#999' },
    txAmount: { fontSize: '14px', fontWeight: '600', display: 'block', textAlign: 'right' },
    txStatus: { fontSize: '12px' },
    noCards: { color: '#666', fontSize: '16px' },
    success: {
        color: '#2dc653', backgroundColor: '#f0fff4',
        padding: '12px', borderRadius: '8px', marginBottom: '16px',
    },
    error: {
        color: '#e63946', backgroundColor: '#fff5f5',
        padding: '12px', borderRadius: '8px', marginBottom: '16px',
    },
};

export default UserDashboard;