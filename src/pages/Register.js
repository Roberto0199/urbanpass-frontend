import { useState } from 'react';
import authService from '../services/authService';

function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await authService.register(name, email, password, phone);
            window.location.href = '/dashboard';
        } catch (err) {
            setError(err.response?.data?.message || 'Error al registrarse.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.title}>UrbanPass</h1>
                <p style={styles.subtitle}>Crear cuenta</p>

                <form onSubmit={handleRegister}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Nombre</label>
                        <input
                            style={styles.input}
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Tu nombre completo"
                            required
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Email</label>
                        <input
                            style={styles.input}
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="tu@email.com"
                            required
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Contraseña</label>
                        <input
                            style={styles.input}
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Mínimo 8 caracteres"
                            required
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Teléfono</label>
                        <input
                            style={styles.input}
                            type="text"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="55551234"
                            required
                        />
                    </div>

                    {error && <p style={styles.error}>{error}</p>}

                    <button style={styles.button} type="submit" disabled={loading}>
                        {loading ? 'Registrando...' : 'Crear cuenta'}
                    </button>

                    <p style={styles.loginLink}>
                        ¿Ya tienes cuenta?{' '}
                        <a href="/" style={styles.link}>Ingresar</a>
                    </p>
                </form>
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f0f4f8',
    },
    card: {
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        width: '100%',
        maxWidth: '400px',
    },
    title: {
        textAlign: 'center',
        color: '#1a1a2e',
        marginBottom: '8px',
    },
    subtitle: {
        textAlign: 'center',
        color: '#666',
        marginBottom: '32px',
        fontSize: '14px',
    },
    inputGroup: {
        marginBottom: '20px',
    },
    label: {
        display: 'block',
        marginBottom: '6px',
        color: '#333',
        fontWeight: '500',
        fontSize: '14px',
    },
    input: {
        width: '100%',
        padding: '12px',
        borderRadius: '8px',
        border: '1px solid #ddd',
        fontSize: '14px',
        boxSizing: 'border-box',
        outline: 'none',
    },
    button: {
        width: '100%',
        padding: '12px',
        backgroundColor: '#4361ee',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '16px',
        fontWeight: '600',
        cursor: 'pointer',
        marginTop: '8px',
    },
    error: {
        color: '#e63946',
        fontSize: '14px',
        textAlign: 'center',
        marginBottom: '12px',
    },
    loginLink: {
        textAlign: 'center',
        marginTop: '16px',
        fontSize: '14px',
        color: '#666',
    },
    link: {
        color: '#4361ee',
        textDecoration: 'none',
        fontWeight: '600',
    },
};

export default Register;