import axios from 'axios';

// Configuração base do Axios
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Interceptor para incluir token de autenticação
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('connexa_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para lidar com respostas e erros
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { response } = error;
    
    // Token expirado - redirecionar para login
    if (response?.status === 401 && response?.data?.code === 'TOKEN_EXPIRED') {
      localStorage.removeItem('connexa_token');
      localStorage.removeItem('connexa_user');
      window.location.href = '/login';
      return Promise.reject(error);
    }
    
    // Tratar outros erros
    if (response?.data?.error) {
      error.message = response.data.error;
    }
    
    return Promise.reject(error);
  }
);

// Serviços de API

// Serviços de Autenticação
export const authAPI = {
  cadastrar: (dados) => api.post('/auth/cadastro', dados),
  login: (dados) => api.post('/auth/login', dados),
  verificarEmail: (token) => api.get(`/auth/verificar-email/${token}`),
  reenviarVerificacao: (email) => api.post('/auth/reenviar-verificacao', { email_institucional: email }),
  verificarToken: () => api.get('/auth/verificar-token'),
  refreshToken: () => api.post('/auth/refresh-token')
};

// Serviços de Usuário
export const userAPI = {
  obterPerfil: () => api.get('/users/perfil'),
  atualizarPerfil: (dados) => api.put('/users/perfil', dados),
  buscarParaConvite: (termo) => api.get(`/users/buscar?q=${encodeURIComponent(termo)}`),
  obterEstatisticas: () => api.get('/users/estatisticas'),
  listarGrupos: () => api.get('/users/grupos')
};

// Serviços de Grupos
export const groupAPI = {
  criar: (dados) => api.post('/grupos/cadastro', dados),
  buscar: (filtros) => {
    const params = new URLSearchParams();
    Object.keys(filtros).forEach(key => {
      if (filtros[key] !== undefined && filtros[key] !== null && filtros[key] !== '') {
        params.append(key, filtros[key]);
      }
    });
    return api.get(`/grupos/buscar?${params.toString()}`);
  },
  obterDetalhes: (id) => api.get(`/grupos/${id}`),
  solicitarEntrada: (id, dados) => api.post(`/grupos/${id}/solicitar-entrada`, dados),
  obterRecomendacoes: (limite = 10) => api.get(`/grupos/recomendacoes?limite=${limite}`),
  ocultarRecomendacao: (id) => api.put(`/grupos/${id}/ocultar-recomendacao`),
  listarSolicitacoes: (id) => api.get(`/grupos/${id}/solicitacoes`),
  aprovarSolicitacao: (solicitacaoId) => api.put(`/grupos/solicitacoes/${solicitacaoId}/aprovar`),
  rejeitarSolicitacao: (solicitacaoId) => api.put(`/grupos/solicitacoes/${solicitacaoId}/rejeitar`)
};

// Serviços de Notificações
export const notificationAPI = {
  listar: (filtros = {}) => {
    const params = new URLSearchParams();
    Object.keys(filtros).forEach(key => {
      if (filtros[key] !== undefined && filtros[key] !== null && filtros[key] !== '') {
        params.append(key, filtros[key]);
      }
    });
    return api.get(`/notificacoes?${params.toString()}`);
  },
  obterContadores: () => api.get('/notificacoes/contadores'),
  marcarComoLida: (id) => api.put(`/notificacoes/${id}/lida`),
  marcarTodasComoLidas: () => api.put('/notificacoes/marcar-todas-lidas'),
  excluir: (id) => api.delete(`/notificacoes/${id}`),
  listarConvites: () => api.get('/notificacoes/convites'),
  aceitarConvite: (conviteId) => api.put(`/notificacoes/convites/${conviteId}/aceitar`),
  recusarConvite: (conviteId) => api.put(`/notificacoes/convites/${conviteId}/recusar`)
};

// Serviço utilitário para lidar com erros de API
export const handleAPIError = (error) => {
  console.error('API Error:', error);
  
  if (error.response) {
    // Erro de resposta do servidor
    const { data, status } = error.response;
    
    switch (status) {
      case 400:
        return data.error || 'Dados inválidos';
      case 401:
        return 'Não autorizado. Faça login novamente.';
      case 403:
        return 'Acesso negado';
      case 404:
        return 'Recurso não encontrado';
      case 409:
        return data.error || 'Conflito de dados';
      case 422:
        return data.error || 'Dados não processáveis';
      case 429:
        return 'Muitas requisições. Tente novamente em alguns minutos.';
      case 500:
        return 'Erro interno do servidor';
      default:
        return data.error || 'Erro desconhecido';
    }
  } else if (error.request) {
    // Erro de rede
    return 'Erro de conexão. Verifique sua internet.';
  } else {
    // Erro na configuração da requisição
    return 'Erro na requisição';
  }
};

// Função para validar se o usuário está autenticado
export const isAuthenticated = () => {
  const token = localStorage.getItem('connexa_token');
  const user = localStorage.getItem('connexa_user');
  return !!(token && user);
};

// Função para obter dados do usuário do localStorage
export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem('connexa_user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Erro ao obter usuário atual:', error);
    return null;
  }
};

// Função para fazer logout
export const logout = () => {
  localStorage.removeItem('connexa_token');
  localStorage.removeItem('connexa_user');
  window.location.href = '/login';
};

// Exportar a instância do api também como named export
export { api };

export default api;