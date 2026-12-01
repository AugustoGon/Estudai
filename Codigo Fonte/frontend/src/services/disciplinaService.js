import api from './api';

export const disciplinaService = {
  async listar() {
    const response = await api.get('/disciplinas');
    return response.data;
  },

  async buscar(id) {
    const response = await api.get(`/disciplinas/${id}`);
    return response.data;
  },

  async criar(dados) {
    const response = await api.post('/disciplinas', dados);
    return response.data;
  },

  async atualizar(id, dados) {
    const response = await api.put(`/disciplinas/${id}`, dados);
    return response.data;
  },

  async excluir(id) {
    const response = await api.delete(`/disciplinas/${id}`);
    return response.data;
  },
};

export default disciplinaService;