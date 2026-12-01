import { useState, useEffect, useCallback } from 'react';
import AuthContext from './AuthContext';
import api from '../services/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const log = (event, data) => {
    console.log(`[AuthProvider] ${event}:`, { 
      ...data, 
      user: user?.id_estudante,
      loading, 
      isAuthenticated: !!user,
      timestamp: Date.now()
    });
  };

  // Verificar token salvo ao carregar a aplicação
  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      const token = sessionStorage.getItem('estudai_token');
      log('initAuth start', { hasToken: !!token });

      if (!token) {
        if (mounted) setLoading(false);
        log('initAuth: no token, setting loading=false');
        return;
      }

      try {
        // Verificar se o token ainda é válido chamando /me
        log('initAuth: calling /auth/me');
        const response = await api.get('/auth/me');
        log('initAuth: /auth/me response', { status: response.data.status });
        if (mounted && response.data.status === 'ok') {
          const userData = response.data.data;
          setUser(userData);
          sessionStorage.setItem('estudai_user', JSON.stringify(userData));
          log('initAuth: user set from /me', { userId: userData.id_estudante });
        } else if (response.data.status === 'error') {
          log('initAuth: /me returned error status, clearing auth');
          clearAuth();
        }
      } catch (err) {
        if (!mounted) return;
        
        // Erro de rede (não 401/403): NÃO limpa usuário, mantém sessão
        // 401/403 real: limpa auth
        if (err.response?.status === 401 || err.response?.status === 403) {
          log('initAuth: 401/403 from /me, clearing auth');
          clearAuth();
        } else {
          console.warn('Auth check failed, keeping session:', err.message);
        }
      } finally {
        if (mounted) {
          setLoading(false);
          log('initAuth: finished, loading=false');
        }
      }
    };

    initAuth();

    return () => {
      mounted = false;
    };
  }, []);

  const clearAuth = () => {
    log('clearAuth called');
    sessionStorage.removeItem('estudai_token');
    sessionStorage.removeItem('estudai_user');
    setUser(null);
  };

  const login = useCallback(async (email, senha) => {
    log('login attempt', { email });
    setError(null);
    try {
      const response = await api.post('/auth/login', { email, senha });
      log('login response', { status: response.data.status });
      if (response.data.status === 'ok') {
        const { user, token } = response.data.data;
        sessionStorage.setItem('estudai_token', token);
        sessionStorage.setItem('estudai_user', JSON.stringify(user));
        setUser(user);
        log('login success, user set', { userId: user.id_estudante });
        return { success: true };
      }
      return { success: false, message: response.data.message || 'Erro ao fazer login' };
    } catch (err) {
      const message = err.response?.data?.message || err.response?.data?.errors?.[0] || 'Erro ao fazer login';
      setError(message);
      log('login error', { message });
      return { success: false, message };
    }
  }, []);

  const register = useCallback(async (dados) => {
    setError(null);
    try {
      const response = await api.post('/auth/register', dados);
      if (response.data.status === 'ok') {
        const { user, token } = response.data.data;
        sessionStorage.setItem('estudai_token', token);
        sessionStorage.setItem('estudai_user', JSON.stringify(user));
        setUser(user);
        return { success: true };
      }
      return { success: false, message: response.data.message || response.data.errors?.[0] || 'Erro ao cadastrar' };
    } catch (err) {
      const message = err.response?.data?.message || err.response?.data?.errors?.[0] || 'Erro ao cadastrar';
      setError(message);
      return { success: false, message };
    }
  }, []);

  const logout = useCallback(async () => {
    log('logout called');
    try {
      await api.post('/auth/logout');
    } catch (err) {
      // Ignorar erro de logout
    } finally {
      sessionStorage.removeItem('estudai_token');
      sessionStorage.removeItem('estudai_user');
      setUser(null);
      log('logout finished, user cleared');
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    clearError,
    isAuthenticated: !!user,
  };

  // Log user state changes
  useEffect(() => {
    log('user state changed', { user: user?.id_estudante, isAuthenticated: !!user });
  }, [user]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;