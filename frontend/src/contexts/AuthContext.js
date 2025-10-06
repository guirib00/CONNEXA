import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI, getCurrentUser, isAuthenticated } from '../services/api';

// Estado inicial
const initialState = {
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
  error: null
};

// Actions
const AuthActions = {
  SET_LOADING: 'SET_LOADING',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_ERROR: 'LOGIN_ERROR',
  LOGOUT: 'LOGOUT',
  UPDATE_USER: 'UPDATE_USER',
  CLEAR_ERROR: 'CLEAR_ERROR'
};

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AuthActions.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload
      };
    
    case AuthActions.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null
      };
    
    case AuthActions.LOGIN_ERROR:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload
      };
    
    case AuthActions.LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      };
    
    case AuthActions.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      };
    
    case AuthActions.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
    
    default:
      return state;
  }
};

// Context
const AuthContext = createContext();

// Provider Component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Verificar autenticação no carregamento
  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (isAuthenticated()) {
          const user = getCurrentUser();
          const token = localStorage.getItem('connexa_token');
          
          if (user && token) {
            // Verificar se o token ainda é válido
            try {
              const response = await authAPI.verificarToken();
              dispatch({
                type: AuthActions.LOGIN_SUCCESS,
                payload: {
                  user: response.data.usuario,
                  token
                }
              });
            } catch (error) {
              // Token inválido, fazer logout
              logout();
            }
          }
        }
      } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
        logout();
      } finally {
        dispatch({ type: AuthActions.SET_LOADING, payload: false });
      }
    };

    checkAuth();
  }, []);

  // Função de login
  const login = async (email, password) => {
    try {
      dispatch({ type: AuthActions.SET_LOADING, payload: true });
      dispatch({ type: AuthActions.CLEAR_ERROR });

      const response = await authAPI.login({ email, password });
      const { token, usuario } = response.data;

      // Salvar no localStorage
      localStorage.setItem('connexa_token', token);
      localStorage.setItem('connexa_user', JSON.stringify(usuario));

      dispatch({
        type: AuthActions.LOGIN_SUCCESS,
        payload: {
          user: usuario,
          token
        }
      });

      console.log('Login realizado com sucesso!');
      return { success: true };

    } catch (error) {
      dispatch({ type: AuthActions.SET_LOADING, payload: false });
      
      let errorMessage = 'Erro ao fazer login';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.codigo === 'EMAIL_NAO_VERIFICADO') {
        errorMessage = 'Email não verificado. Verifique sua caixa de entrada e clique no link de confirmação.';
      } else if (error.response?.status === 401) {
        errorMessage = 'Email ou senha incorretos. Verifique suas credenciais e tente novamente.';
      } else if (error.response?.status === 400) {
        errorMessage = 'Dados inválidos. Verifique o formato do email.';
      } else if (error.response?.status >= 500) {
        errorMessage = 'Erro no servidor. Tente novamente em alguns minutos.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      dispatch({
        type: AuthActions.LOGIN_ERROR,
        payload: errorMessage
      });

      console.error('Erro no login:', errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Função de cadastro
  const register = async (userData) => {
    try {
      console.log('🔄 AuthContext: register iniciado com dados:', userData);
      
      dispatch({ type: AuthActions.SET_LOADING, payload: true });
      dispatch({ type: AuthActions.CLEAR_ERROR });

      console.log('📡 Fazendo requisição para authAPI.cadastrar...');
      const response = await authAPI.cadastrar(userData);
      
      console.log('✅ Resposta recebida:', response.data);
      
      dispatch({ type: AuthActions.SET_LOADING, payload: false });
      
      console.log('✅ Cadastro realizado com sucesso! Verifique seu email.');
      return { success: true, message: response.data.message };

    } catch (error) {
      console.log('❌ Erro capturado no AuthContext register:', error);
      console.log('❌ Status do erro:', error.response?.status);
      console.log('❌ Dados do erro:', error.response?.data);
      
      dispatch({ type: AuthActions.SET_LOADING, payload: false });
      
      let errorMessage = 'Erro ao fazer cadastro';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.detalhes) {
        // Tratar erros de validação do backend
        const detalhes = error.response.data.detalhes;
        errorMessage = detalhes.map(err => err.msg).join(', ');
      } else if (error.response?.status === 409) {
        errorMessage = 'Este email já está cadastrado. Tente fazer login ou use outro email.';
      } else if (error.response?.status === 400) {
        errorMessage = 'Dados inválidos. Verifique as informações e tente novamente.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      dispatch({
        type: AuthActions.LOGIN_ERROR,
        payload: errorMessage
      });

      console.error('❌ Mensagem final do erro:', errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Função de logout
  const logout = () => {
    localStorage.removeItem('connexa_token');
    localStorage.removeItem('connexa_user');
    
    dispatch({ type: AuthActions.LOGOUT });
    console.log('Logout realizado com sucesso');
  };

  // Função para atualizar dados do usuário
  const updateUser = (userData) => {
    const updatedUser = { ...state.user, ...userData };
    localStorage.setItem('connexa_user', JSON.stringify(updatedUser));
    
    dispatch({
      type: AuthActions.UPDATE_USER,
      payload: userData
    });
  };

  // Função para verificar email
  const verifyEmail = async (token) => {
    try {
      const response = await authAPI.verificarEmail(token);
      console.log('Email verificado:', response.data.message);
      return { success: true, message: response.data.message };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Erro ao verificar email';
      console.error('Erro ao verificar email:', errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Função para reenviar verificação
  const resendVerification = async (email) => {
    try {
      const response = await authAPI.reenviarVerificacao(email);
      console.log('Verificação reenviada:', response.data.message);
      return { success: true, message: response.data.message };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Erro ao reenviar verificação';
      console.error('Erro ao reenviar verificação:', errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Limpar erro
  const clearError = () => {
    dispatch({ type: AuthActions.CLEAR_ERROR });
  };

  const value = {
    // State
    user: state.user,
    token: state.token,
    isLoading: state.isLoading,
    isAuthenticated: state.isAuthenticated,
    error: state.error,
    
    // Actions
    login,
    register,
    logout,
    updateUser,
    verifyEmail,
    resendVerification,
    clearError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para usar o contexto
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  
  return context;
};

export default AuthContext;