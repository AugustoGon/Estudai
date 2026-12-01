import api from './api';

export const tarefaService = {
  async listar() {
    const response = await api.get('/tarefas');
    return response.data;
  },

  async buscar(id) {
    const response = await api.get(`/tarefas/${id}`);
    return response.data;
  },

  async criar(dados) {
    const response = await api.post('/tarefas', dados);
    return response.data;
  },

  async atualizar(id, dados) {
    const response = await api.put(`/tarefas/${id}`, dados);
    return response.data;
  },

  async excluir(id) {
    const response = await api.delete(`/tarefas/${id}`);
    return response.data;
  },
};

export default tarefaService;