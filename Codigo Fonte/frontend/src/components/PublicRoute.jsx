import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';

function PublicRoute({ children }) {
  const { isAuthenticated, loading, user } = useAuth();

  useEffect(() => {
    console.log('[PublicRoute] Render:', { 
      isAuthenticated, 
      loading, 
      user: user?.id_estudante,
      timestamp: Date.now()
    });
  }, [isAuthenticated, loading, user]);

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Carregando...</span>
          </div>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    console.log('[PublicRoute] REDIRECTING to /estudantes:', { 
      isAuthenticated, 
      loading,
      timestamp: Date.now()
    });
    return <Navigate to="/estudantes" replace />;
  }

  return children;
}

export default PublicRoute;