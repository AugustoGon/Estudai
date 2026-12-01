import api from './api';

export const estudanteService = {
  async listar() {
    const response = await api.get('/estudantes');
    return response.data;
  },

  async buscar(id) {
    const response = await api.get(`/estudantes/${id}`);
    return response.data;
  },

  async criar(dados) {
    const response = await api.post('/estudantes', dados);
    return response.data;
  },

  async atualizar(id, dados) {
    const response = await api.put(`/estudantes/${id}`, dados);
    return response.data;
  },

  async excluir(id) {
    const response = await api.delete(`/estudantes/${id}`);
    return response.data;
  },
};

export default estudanteService;