import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          minHeight: '60vh', padding: '2rem', textAlign: 'center',
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>😵</div>
          <h1 style={{ fontSize: '1.5rem', color: '#0f172a', marginBottom: '0.5rem' }}>
            Oups ! Quelque chose s'est mal passé
          </h1>
          <p style={{ color: '#64748b', marginBottom: '1.5rem', maxWidth: 420 }}>
            Une erreur inattendue est survenue. Essayez de rafraîchir la page ou de retourner à l'accueil.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="g-btn" onClick={() => window.location.reload()}>
              🔄 Rafraîchir
            </button>
            <button className="g-btn g-btn-primary" onClick={this.handleReset}>
              🏠 Retour à l'accueil
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
