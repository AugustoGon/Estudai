import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token JWT automaticamente
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('estudai_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para tratar erros de autenticação
// NÃO limpa o token automaticamente - deixa o AuthContext/PublicRoute/ProtectedRoute tratarem
// Isso evita dessincronização entre o estado do React e o sessionStorage
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Apenas repassa o erro - a limpeza de token e redirecionamento
    // são tratados pelos componentes React (AuthContext, ProtectedRoute, PublicRoute)
    return Promise.reject(error);
  }
);

export default api;