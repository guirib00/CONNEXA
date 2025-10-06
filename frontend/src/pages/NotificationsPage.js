import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useNotifications } from '../contexts/NotificationContext';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
`;

const Header = styled.header`
  background: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
`;

const HeaderContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Logo = styled(Link)`
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--primary-color);
  text-decoration: none;
`;

const BackButton = styled(Link)`
  color: var(--gray-color);
  text-decoration: none;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: color 0.2s ease;

  &:hover {
    color: var(--primary-color);
  }
`;

const Main = styled.main`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const PageTitle = styled.h1`
  color: var(--dark-color);
  text-align: center;
  margin-bottom: 2rem;
  font-size: 2.5rem;
`;

const NotificationsContainer = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;

const NotificationsList = styled.div`
  display: flex;
  flex-direction: column;
`;

const NotificationItem = styled.div.withConfig({
  shouldForwardProp: (prop) => !['unread'].includes(prop)
})`
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
  transition: background 0.2s ease;
  cursor: pointer;
  position: relative;
  background: ${props => props.unread ? '#f8f9ff' : 'white'};

  &:hover {
    background: var(--light-color);
  }

  &:last-child {
    border-bottom: none;
  }

  ${props => props.unread && `
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 4px;
      background: var(--primary-color);
    }
  `}
`;

const NotificationHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
`;

const NotificationIcon = styled.div`
  font-size: 1.5rem;
  margin-right: 1rem;
  flex-shrink: 0;
`;

const NotificationContent = styled.div`
  flex: 1;
`;

const NotificationTitle = styled.h3`
  color: var(--dark-color);
  margin-bottom: 0.25rem;
  font-size: 1.1rem;
  font-weight: 600;
`;

const NotificationMessage = styled.p`
  color: var(--gray-color);
  line-height: 1.5;
  margin-bottom: 0.5rem;
`;

const NotificationMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  color: var(--gray-color);
`;

const NotificationTime = styled.span`
  white-space: nowrap;
`;

const NotificationActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button`
  background: transparent;
  border: none;
  color: var(--primary-color);
  cursor: pointer;
  font-size: 0.8rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  transition: background 0.2s ease;

  &:hover {
    background: var(--light-color);
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: var(--gray-color);

  h3 {
    margin-bottom: 1rem;
    font-size: 1.5rem;
  }

  p {
    margin-bottom: 2rem;
    line-height: 1.6;
  }
`;

const FilterTabs = styled.div`
  display: flex;
  background: white;
  border-radius: 12px 12px 0 0;
  border-bottom: 1px solid var(--border-color);
`;

const FilterTab = styled.button.withConfig({
  shouldForwardProp: (prop) => !['first', 'last', 'active'].includes(prop)
})`
  flex: 1;
  padding: 1rem;
  border: none;
  background: ${props => props.active ? 'var(--primary-color)' : 'transparent'};
  color: ${props => props.active ? 'white' : 'var(--gray-color)'};
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: ${props => props.first ? '12px 0 0 0' : props.last ? '0 12px 0 0' : '0'};

  &:hover {
    background: ${props => props.active ? 'var(--primary-dark)' : 'var(--light-color)'};
  }
`;

const NotificationsPage = () => {
  const { notifications, markAsRead, markAllAsRead, loadNotifications, isLoading } = useNotifications();
  const [filter, setFilter] = React.useState('all'); // all, unread, read

  // Carregar notificações quando a página carrega
  React.useEffect(() => {
    loadNotifications();
  }, []);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'convite_grupo':
        return '📩';
      case 'solicitacao_grupo':
        return '✋';
      case 'membro_aceito':
        return '✅';
      case 'membro_rejeitado':
        return '❌';
      case 'grupo_atualizado':
        return '📝';
      case 'lembrete':
        return '⏰';
      default:
        return '🔔';
    }
  };

  const getNotificationTitle = (notification) => {
    switch (notification.tipo) {
      case 'convite_grupo':
        return 'Convite para Grupo';
      case 'solicitacao_grupo':
        return 'Solicitação de Participação';
      case 'membro_aceito':
        return 'Participação Aceita';
      case 'membro_rejeitado':
        return 'Participação Rejeitada';
      case 'grupo_atualizado':
        return 'Grupo Atualizado';
      case 'lembrete':
        return 'Lembrete';
      default:
        return 'Notificação';
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Agora';
    if (diffInMinutes < 60) return `${diffInMinutes}min atrás`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h atrás`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d atrás`;
    
    return date.toLocaleDateString('pt-BR');
  };

  const filteredNotifications = (notifications || []).filter(notification => {
    if (filter === 'unread') return !notification.lida;
    if (filter === 'read') return notification.lida;
    return true;
  });

  const unreadCount = (notifications || []).filter(n => !n.lida).length;

  const handleNotificationClick = (notification) => {
    if (!notification.lida) {
      markAsRead(notification.id);
    }
    
    // Aqui você pode adicionar navegação baseada no tipo de notificação
    // Por exemplo, redirecionar para o grupo específico
  };

  return (
    <Container>
      <Header>
        <HeaderContent>
          <Logo to="/dashboard">Connexa</Logo>
          <BackButton to="/dashboard">← Voltar ao Dashboard</BackButton>
        </HeaderContent>
      </Header>

      <Main>
        <PageTitle>
          Notificações
          {unreadCount > 0 && (
            <span style={{ 
              marginLeft: '1rem', 
              fontSize: '1rem', 
              background: 'var(--danger-color)', 
              color: 'white', 
              padding: '0.25rem 0.5rem', 
              borderRadius: '12px' 
            }}>
              {unreadCount}
            </span>
          )}
        </PageTitle>

        <NotificationsContainer>
          <FilterTabs>
            <FilterTab 
              first 
              active={filter === 'all'} 
              onClick={() => setFilter('all')}
            >
              Todas ({(notifications || []).length})
            </FilterTab>
            <FilterTab 
              active={filter === 'unread'} 
              onClick={() => setFilter('unread')}
            >
              Não lidas ({unreadCount})
            </FilterTab>
            <FilterTab 
              last 
              active={filter === 'read'} 
              onClick={() => setFilter('read')}
            >
              Lidas ({(notifications || []).length - unreadCount})
            </FilterTab>
          </FilterTabs>

          {isLoading ? (
            <EmptyState>
              <h3>Carregando notificações...</h3>
              <p>Aguarde um momento</p>
            </EmptyState>
          ) : filteredNotifications.length === 0 ? (
            <EmptyState>
              <h3>
                {filter === 'unread' ? 'Nenhuma notificação não lida' : 
                 filter === 'read' ? 'Nenhuma notificação lida' : 
                 'Nenhuma notificação'}
              </h3>
              <p>
                {filter === 'all' 
                  ? 'Você receberá notificações sobre atividades dos seus grupos aqui.'
                  : 'Não há notificações nesta categoria no momento.'
                }
              </p>
            </EmptyState>
          ) : (
            <NotificationsList>
              {unreadCount > 0 && filter !== 'read' && (
                <div style={{ 
                  padding: '1rem', 
                  borderBottom: '1px solid var(--border-color)', 
                  background: 'var(--light-color)',
                  textAlign: 'center'
                }}>
                  <ActionButton onClick={markAllAsRead}>
                    ✓ Marcar todas como lidas
                  </ActionButton>
                </div>
              )}
              
              {filteredNotifications.map(notification => (
                <NotificationItem 
                  key={notification.id}
                  unread={!notification.lida}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <NotificationHeader>
                    <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                      <NotificationIcon>
                        {getNotificationIcon(notification.tipo)}
                      </NotificationIcon>
                      <NotificationContent>
                        <NotificationTitle>
                          {getNotificationTitle(notification)}
                        </NotificationTitle>
                        <NotificationMessage>
                          {notification.conteudo}
                        </NotificationMessage>
                      </NotificationContent>
                    </div>
                  </NotificationHeader>
                  
                  <NotificationMeta>
                    <NotificationTime>
                      {formatTime(notification.data_criacao)}
                    </NotificationTime>
                    <NotificationActions>
                      {!notification.lida && (
                        <ActionButton onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(notification.id);
                        }}>
                          Marcar como lida
                        </ActionButton>
                      )}
                    </NotificationActions>
                  </NotificationMeta>
                </NotificationItem>
              ))}
            </NotificationsList>
          )}
        </NotificationsContainer>
      </Main>
    </Container>
  );
};

export default NotificationsPage;