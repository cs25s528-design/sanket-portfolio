export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--border)',
      padding: '24px 20px',
      backgroundColor: '#fff',
      textAlign: 'center',
      marginTop: 'auto'
    }}>
      <p style={{
        fontSize: '0.9rem',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-body)'
      }}>
        &copy; {new Date().getFullYear()} Sanket Sandip Kumbhar. All rights reserved.
      </p>
      <p style={{
        fontSize: '0.75rem',
        color: 'var(--text-muted)',
        marginTop: '6px'
      }}>
        Thank You
      </p>
    </footer>
  );
}
