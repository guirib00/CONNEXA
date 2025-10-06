import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { io } from 'socket.io-client';
import { notificationAPI } from '../services/api';
import { useAuth } from './AuthContext';

// Estado inicial
const initialState = {
  notifications: [],
  unreadCount: 0,
  invites: [],
  counters: {
    total_nao_lidas: 0,
    convites_pendentes: 0,
    solicitacoes_pendentes: 0
  },
  isLoading: false,
  socket: null
};

// Actions
const NotificationActions = {
  SET_LOADING: 'SET_LOADING',
  SET_NOTIFICATIONS: 'SET_NOTIFICATIONS',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  MARK_AS_READ: 'MARK_AS_READ',
  MARK_ALL_AS_READ: 'MARK_ALL_AS_READ',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  SET_COUNTERS: 'SET_COUNTERS',
  SET_INVITES: 'SET_INVITES',
  REMOVE_INVITE: 'REMOVE_INVITE',
  SET_SOCKET: 'SET_SOCKET',
  DISCONNECT_SOCKET: 'DISCONNECT_SOCKET'
};

// Reducer
const notificationReducer = (state, action) => {
  switch (action.type) {
    case NotificationActions.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload
      };
    
    case NotificationActions.SET_NOTIFICATIONS:
      return {
        ...state,
        notifications: action.payload.notificacoes || [],
        unreadCount: action.payload.total_nao_lidas || 0
      };
    
    case NotificationActions.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
        unreadCount: state.unreadCount + 1
      };
    
    case NotificationActions.MARK_AS_READ:
      return {
        ...state,
        notifications: state.notifications.map(notif =>
          notif.id === action.payload ? { ...notif, lida: true } : notif
        ),
        unreadCount: Math.max(0, state.unreadCount - 1)
      };
    
    case NotificationActions.MARK_ALL_AS_READ:
      return {
        ...state,
        notifications: state.notifications.map(notif => ({ ...notif, lida: true })),
        unreadCount: 0
      };
    
    case NotificationActions.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.filter(notif => notif.id !== action.payload)
      };
    
    case NotificationActions.SET_COUNTERS:
      return {
        ...state,
        counters: action.payload
      };
    
    case NotificationActions.SET_INVITES:
      return {
        ...state,
        invites: action.payload
      };
    
    case NotificationActions.REMOVE_INVITE:
      return {
        ...state,
        invites: state.invites.filter(invite => invite.id !== action.payload)
      };
    
    case NotificationActions.SET_SOCKET:
      return {
        ...state,
        socket: action.payload
      };
    
    case NotificationActions.DISCONNECT_SOCKET:
      if (state.socket) {
        state.socket.disconnect();
      }
      return {
        ...state,
        socket: null
      };
    
    default:
      return state;
  }
};

// Context
const NotificationContext = createContext();

// Provider Component
export const NotificationProvider = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, initialState);
  const { user, isAuthenticated } = useAuth();

  // Conectar WebSocket quando autenticado
  useEffect(() => {
    if (isAuthenticated && user) {
      const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:3001');
      
      socket.on('connect', () => {
        console.log('Conectado ao WebSocket');
        socket.emit('join-user', user.id);
      });

      socket.on('nova-notificacao', (data) => {
        console.log('Nova notificação recebida:', data);
        
        // Adicionar notificação ao estado
        const notification = {
          id: Date.now(), // ID temporário
          tipo: data.tipo,
          titulo: data.tipo === 'convite' ? 'Novo convite' : 'Nova solicitação',
          conteudo: data.tipo === 'convite' 
            ? `${data.criador_nome} convidou você para o grupo "${data.grupo_nome}"`
            : `${data.solicitante_nome} solicitou entrada no grupo "${data.grupo_nome}"`,
          lida: false,
          data_criacao: new Date().toISOString(),
          grupo: {
            id: data.grupo_id,
            nome: data.grupo_nome
          }
        };

        dispatch({
          type: NotificationActions.ADD_NOTIFICATION,
          payload: notification
        });

        // Exibir notificação no console
        if (data.tipo === 'convite') {
          console.log(`${data.criador_nome} convidou você para um grupo!`);
        } else if (data.tipo === 'solicitacao') {
          console.log(`Nova solicitação para o grupo "${data.grupo_nome}"`);
        }

        // Atualizar contadores
        loadCounters();
      });

      socket.on('disconnect', () => {
        console.log('Desconectado do WebSocket');
      });

      dispatch({
        type: NotificationActions.SET_SOCKET,
        payload: socket
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [isAuthenticated, user]);

  // Desconectar socket quando não autenticado
  useEffect(() => {
    if (!isAuthenticated) {
      dispatch({ type: NotificationActions.DISCONNECT_SOCKET });
    }
  }, [isAuthenticated]);

  // Carregar notificações
  const loadNotifications = async (filters = {}) => {
    try {
      dispatch({ type: NotificationActions.SET_LOADING, payload: true });
      
      const response = await notificationAPI.listar(filters);
      
      dispatch({
        type: NotificationActions.SET_NOTIFICATIONS,
        payload: response.data
      });
    } catch (error) {
      console.error('Erro ao carregar notificações:', error);
    } finally {
      dispatch({ type: NotificationActions.SET_LOADING, payload: false });
    }
  };

  // Carregar contadores
  const loadCounters = async () => {
    try {
      const response = await notificationAPI.obterContadores();
      
      dispatch({
        type: NotificationActions.SET_COUNTERS,
        payload: response.data.contadores
      });
    } catch (error) {
      console.error('Erro ao carregar contadores:', error);
    }
  };

  // Carregar convites
  const loadInvites = async () => {
    try {
      const response = await notificationAPI.listarConvites();
      
      dispatch({
        type: NotificationActions.SET_INVITES,
        payload: response.data.convites
      });
    } catch (error) {
      console.error('Erro ao carregar convites:', error);
    }
  };

  // Marcar como lida
  const markAsRead = async (notificationId) => {
    try {
      await notificationAPI.marcarComoLida(notificationId);
      
      dispatch({
        type: NotificationActions.MARK_AS_READ,
        payload: notificationId
      });
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
    }
  };

  // Marcar todas como lidas
  const markAllAsRead = async () => {
    try {
      await notificationAPI.marcarTodasComoLidas();
      
      dispatch({ type: NotificationActions.MARK_ALL_AS_READ });
      
      console.log('Todas as notificações foram marcadas como lidas');
    } catch (error) {
      console.error('Erro ao marcar todas como lidas:', error);
    }
  };

  // Excluir notificação
  const deleteNotification = async (notificationId) => {
    try {
      await notificationAPI.excluir(notificationId);
      
      dispatch({
        type: NotificationActions.REMOVE_NOTIFICATION,
        payload: notificationId
      });
      
      console.log('Notificação excluída');
    } catch (error) {
      console.error('Erro ao excluir notificação:', error);
    }
  };

  // Aceitar convite
  const acceptInvite = async (inviteId) => {
    try {
      await notificationAPI.aceitarConvite(inviteId);
      
      dispatch({
        type: NotificationActions.REMOVE_INVITE,
        payload: inviteId
      });
      
      console.log('Convite aceito com sucesso!');
      
      // Recarregar contadores
      loadCounters();
      
      return { success: true };
    } catch (error) {
      console.error('Erro ao aceitar convite:', error);
      const errorMessage = error.response?.data?.error || 'Erro ao aceitar convite';
      console.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Recusar convite
  const declineInvite = async (inviteId) => {
    try {
      await notificationAPI.recusarConvite(inviteId);
      
      dispatch({
        type: NotificationActions.REMOVE_INVITE,
        payload: inviteId
      });
      
      console.log('Convite recusado');
      
      // Recarregar contadores
      loadCounters();
      
      return { success: true };
    } catch (error) {
      console.error('Erro ao recusar convite:', error);
      const errorMessage = error.response?.data?.error || 'Erro ao recusar convite';
      console.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Entrar em grupo via socket
  const joinGroup = (groupId) => {
    if (state.socket) {
      state.socket.emit('join-group', groupId);
    }
  };

  const value = {
    // State
    notifications: state.notifications,
    unreadCount: state.unreadCount,
    invites: state.invites,
    counters: state.counters,
    isLoading: state.isLoading,
    
    // Actions
    loadNotifications,
    loadCounters,
    loadInvites,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    acceptInvite,
    declineInvite,
    joinGroup
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// Hook personalizado para usar o contexto
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  
  if (!context) {
    throw new Error('useNotifications deve ser usado dentro de NotificationProvider');
  }
  
  return context;
};

export default NotificationContext;