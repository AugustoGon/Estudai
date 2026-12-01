import api from './api';

export const agendamentoService = {
  async listar() {
    const response = await api.get('/agendamentos');
    return response.data;
  },

  async buscar(id) {
    const response = await api.get(`/agendamentos/${id}`);
    return response.data;
  },

  async criar(dados) {
    const response = await api.post('/agendamentos', dados);
    return response.data;
  },

  async atualizar(id, dados) {
    const response = await api.put(`/agendamentos/${id}`, dados);
    return response.data;
  },

  async excluir(id) {
    const response = await api.delete(`/agendamentos/${id}`);
    return response.data;
  },
};

export default agendamentoService;