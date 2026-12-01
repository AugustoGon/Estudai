import api from './api';

export const monitoriaService = {
  async listar() {
    const response = await api.get('/monitorias');
    return response.data;
  },

  async buscar(id) {
    const response = await api.get(`/monitorias/${id}`);
    return response.data;
  },

  async criar(dados) {
    const response = await api.post('/monitorias', dados);
    return response.data;
  },

  async atualizar(id, dados) {
    const response = await api.put(`/monitorias/${id}`, dados);
    return response.data;
  },

  async excluir(id) {
    const response = await api.delete(`/monitorias/${id}`);
    return response.data;
  },
};

export default monitoriaService;