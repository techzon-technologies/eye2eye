import { useEffect, useState } from 'react';

const ConnectionStatus = () => {
    const [status, setStatus] = useState<'checking' | 'connected' | 'error'>('checking');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const checkHealth = async () => {
            try {
                const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3020';
                const res = await fetch(`${apiUrl}/api/health`);
                const data = await res.json();

                if (data.success) {
                    setStatus('connected');
                    setMessage(data.message);
                } else {
                    setStatus('error');
                    setMessage('Backend returned error');
                }
            } catch (err) {
                setStatus('error');
                setMessage(err instanceof Error ? err.message : 'Connection failed');
            }
        };

        checkHealth();

        // Poll every 30 seconds
        const interval = setInterval(checkHealth, 30000);
        return () => clearInterval(interval);
    }, []);

    // if (status === 'connected') return null; // Hide if all good, or maybe show a small dot?

    // For this verification task, let's always show it
    return (
        <div style={{
            position: 'fixed',
            bottom: '10px',
            right: '10px',
            padding: '10px',
            borderRadius: '5px',
            backgroundColor: status === 'connected' ? '#d4edda' : '#f8d7da',
            color: status === 'connected' ? '#155724' : '#721c24',
            border: `1px solid ${status === 'connected' ? '#c3e6cb' : '#f5c6cb'}`,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: 'system-ui, sans-serif',
            boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
        }}>
            <div style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: status === 'connected' ? '#28a745' : '#dc3545'
            }} />
            <span style={{ fontSize: '12px', fontWeight: 600 }}>
                {status === 'checking' ? 'Connecting...' :
                    status === 'connected' ? 'Backend Connected' : 'Backend Disconnected'}
            </span>
        </div>
    );
};

export default ConnectionStatus;
