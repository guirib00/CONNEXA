/**
 * Serviço de API robusto com retry logic, timeout e validação
 * Para ser usado no frontend React/JS
 */

class RobustApiService {
  constructor(baseURL = 'http://localhost:3001/api') {
    this.baseURL = baseURL;
    this.defaultTimeout = 10000; // 10 segundos
    this.maxRetries = 3;
    this.retryDelay = 1000; // 1 segundo
  }

  /**
   * Valida JSON antes de enviar
   */
  validateJSON(data) {
    try {
      const jsonString = JSON.stringify(data);
      JSON.parse(jsonString); // Testa se consegue fazer parse
      return { valid: true, json: jsonString };
    } catch (error) {
      return { 
        valid: false, 
        error: `JSON inválido: ${error.message}`,
        data: data 
      };
    }
  }

  /**
   * Delay para retry
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Executa requisição com retry automático
   */
  async makeRequest(url, options = {}, retryCount = 0) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.defaultTimeout);

    try {
      // Validar JSON se for POST/PUT
      if ((options.method === 'POST' || options.method === 'PUT') && options.body) {
        const validation = this.validateJSON(options.body);
        if (!validation.valid) {
          throw new Error(validation.error);
        }
        options.body = validation.json;
      }

      const response = await fetch(`${this.baseURL}${url}`, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        }
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        
        // Se o erro indica que é possível retry
        if (errorData.retry && retryCount < this.maxRetries) {
          console.warn(`Tentativa ${retryCount + 1} falhou, tentando novamente...`);
          await this.delay(this.retryDelay * (retryCount + 1)); // Backoff exponencial
          return this.makeRequest(url, options, retryCount + 1);
        }

        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);

      // Tratar diferentes tipos de erro
      if (error.name === 'AbortError') {
        throw new Error('Requisição cancelada por timeout. Verifique sua conexão.');
      }

      // Retry para erros de rede
      if ((error.message.includes('fetch') || error.message.includes('network')) && 
          retryCount < this.maxRetries) {
        console.warn(`Erro de rede, tentativa ${retryCount + 1} de ${this.maxRetries}`);
        await this.delay(this.retryDelay * (retryCount + 1));
        return this.makeRequest(url, options, retryCount + 1);
      }

      throw error;
    }
  }

  /**
   * GET request
   */
  async get(url, headers = {}) {
    return this.makeRequest(url, { method: 'GET', headers });
  }

  /**
   * POST request com validação
   */
  async post(url, data, headers = {}) {
    return this.makeRequest(url, {
      method: 'POST',
      body: data,
      headers
    });
  }

  /**
   * PUT request com validação
   */
  async put(url, data, headers = {}) {
    return this.makeRequest(url, {
      method: 'PUT',
      body: data,
      headers
    });
  }

  /**
   * DELETE request
   */
  async delete(url, headers = {}) {
    return this.makeRequest(url, { method: 'DELETE', headers });
  }

  // ========== Métodos específicos da API ==========

  /**
   * Login com retry automático
   */
  async login(email, password) {
    // Validação prévia dos dados
    if (!email || !email.includes('@')) {
      throw new Error('Email inválido');
    }
    if (!password || password.length < 6) {
      throw new Error('Senha deve ter pelo menos 6 caracteres');
    }

    try {
      const response = await this.post('/auth/login', { email, password });
      
      // Salvar token se login bem-sucedido
      if (response.token) {
        localStorage.setItem('connexa_token', response.token);
        localStorage.setItem('connexa_user', JSON.stringify(response.usuario));
      }
      
      return response;
    } catch (error) {
      console.error('Erro no login:', error.message);
      throw error;
    }
  }

  /**
   * Registro com validação
   */
  async register(userData) {
    // Validações prévias
    const requiredFields = ['nome', 'email', 'curso', 'semestre', 'password'];
    for (const field of requiredFields) {
      if (!userData[field]) {
        throw new Error(`Campo ${field} é obrigatório`);
      }
    }

    if (!userData.email.includes('@')) {
      throw new Error('Email inválido');
    }

    if (userData.password.length < 6) {
      throw new Error('Senha deve ter pelo menos 6 caracteres');
    }

    return this.post('/auth/cadastro', userData);
  }

  /**
   * Requisições autenticadas
   */
  async authenticatedRequest(url, options = {}) {
    const token = localStorage.getItem('connexa_token');
    if (!token) {
      throw new Error('Token de autenticação não encontrado');
    }

    return this.makeRequest(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${token}`,
        ...options.headers
      }
    });
  }

  /**
   * Criar grupo
   */
  async createGroup(groupData) {
    return this.authenticatedRequest('/grupos/cadastro', {
      method: 'POST',
      body: groupData
    });
  }

  /**
   * Buscar grupos
   */
  async searchGroups(filters = {}) {
    const params = new URLSearchParams(filters).toString();
    return this.authenticatedRequest(`/grupos/buscar${params ? `?${params}` : ''}`);
  }

  /**
   * Obter notificações
   */
  async getNotifications() {
    return this.authenticatedRequest('/notificacoes');
  }
}

// Instância singleton para uso global
const apiService = new RobustApiService();

// Export para diferentes ambientes
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { RobustApiService, apiService };
} else if (typeof window !== 'undefined') {
  window.RobustApiService = RobustApiService;
  window.apiService = apiService;
}

// ========== Exemplos de uso ==========

/*
// Uso básico
try {
  const response = await apiService.login('user@email.com', 'password123');
  console.log('Login realizado:', response.usuario.nome);
} catch (error) {
  console.error('Erro no login:', error.message);
  // Mostrar mensagem de erro para o usuário
}

// Registro
try {
  await apiService.register({
    nome: 'João Silva',
    email: 'joao@fatec.sp.gov.br',
    curso: 'ADS',
    semestre: '4º',
    password: 'senha123',
    materias: ['Programação Web', 'Banco de Dados']
  });
} catch (error) {
  console.error('Erro no registro:', error.message);
}

// Criar grupo
try {
  const group = await apiService.createGroup({
    nome_grupo: 'Estudo React',
    descricao: 'Grupo para estudar React',
    materia: 'Programação Web',
    objetivo: 'projeto',
    local: 'online',
    limite_participantes: 15
  });
} catch (error) {
  console.error('Erro ao criar grupo:', error.message);
}
*/