import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      textAlign: 'center',
      animation: 'fadeIn 0.6s ease'
    }}>
      <AlertCircle size={64} color="var(--primary)" style={{ marginBottom: '16px' }} />
      <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>404 - Page Not Found</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '24px', maxWidth: '400px' }}>
        The requested page does not exist or has been relocated within the academic archives.
      </p>
      <Link to="/" className="btn btn-primary">Return to Home Page</Link>
    </div>
  );
}
