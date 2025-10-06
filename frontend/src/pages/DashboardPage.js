import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';

const Container = styled.div`
  min-height: 100vh;
  background: var(--gradient-background);
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 10% 20%, var(--primary-100) 0%, transparent 70%),
                radial-gradient(circle at 90% 80%, var(--accent-blue-100) 0%, transparent 70%);
    opacity: 0.5;
    pointer-events: none;
  }
`;

const Header = styled.header`
  background: var(--gradient-card);
  backdrop-filter: blur(10px);
  box-shadow: var(--shadow-card);
  padding: var(--spacing-4) 0;
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid rgba(168, 85, 247, 0.1);
`;

const HeaderContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--spacing-4);
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Logo = styled(Link)`
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-bold);
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-decoration: none;
  transition: all 0.3s ease;
  
  &:hover {
    transform: scale(1.05);
  }
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: 2rem;

  @media (max-width: 768px) {
    gap: 1rem;
  }
`;

const NavLink = styled(Link)`
  color: var(--text-secondary);
  text-decoration: none;
  font-weight: var(--font-weight-medium);
  padding: var(--spacing-2) var(--spacing-4);
  border-radius: var(--border-radius-md);
  transition: all 0.2s ease;

  &:hover {
    background: var(--gray-100);
    color: var(--primary-600);
  }
`;

const UserMenu = styled.div`
  display: flex;
  align-items: center;
  gap: var(--spacing-4);
`;

const UserName = styled.span`
  font-weight: var(--font-weight-medium);
  color: var(--text-primary);

  @media (max-width: 768px) {
    display: none;
  }
`;

const NotificationBadge = styled.div.withConfig({
  shouldForwardProp: (prop) => !['count'].includes(prop)
})`
  position: relative;
  cursor: pointer;
  padding: var(--spacing-2);
  border-radius: 50%;
  transition: background 0.2s ease;

  &:hover {
    background: var(--gray-100);
  }

  &::after {
    content: '${props => props.count}';
    position: absolute;
    top: -5px;
    right: -5px;
    background: var(--error-500);
    color: var(--text-white);
    border-radius: 50%;
    width: 20px;
    height: 20px;
    display: ${props => props.count > 0 ? 'flex' : 'none'};
    align-items: center;
    justify-content: center;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
  }
`;

const LogoutButton = styled.button`
  background: transparent;
  border: 1px solid var(--border-primary);
  color: var(--text-primary);
  padding: var(--spacing-2) var(--spacing-4);
  border-radius: var(--border-radius-md);
  cursor: pointer;
  font-weight: var(--font-weight-medium);
  transition: all 0.2s ease;

  &:hover {
    background: var(--error-500);
    color: var(--text-white);
    border-color: var(--error-500);
  }
`;

const Main = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const WelcomeCard = styled.div`
  background: var(--background-white);
  padding: var(--spacing-8);
  border-radius: var(--border-radius-xl);
  box-shadow: var(--shadow-lg);
  margin-bottom: var(--spacing-8);
  border: 1px solid var(--border-secondary);
`;

const WelcomeTitle = styled.h1`
  color: var(--text-primary);
  margin-bottom: var(--spacing-2);
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-bold);
`;

const WelcomeSubtitle = styled.p`
  color: var(--text-secondary);
  font-size: var(--font-size-lg);
  margin-bottom: var(--spacing-6);
`;

const QuickActions = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const ActionCard = styled(Link)`
  background: var(--background-white);
  padding: var(--spacing-8);
  border-radius: var(--border-radius-xl);
  box-shadow: var(--shadow-lg);
  text-decoration: none;
  transition: all 0.3s ease;
  border: 2px solid var(--border-secondary);

  &:hover {
    transform: translateY(-5px);
    box-shadow: var(--shadow-xl);
    border-color: var(--primary-500);
  }
`;

const ActionIcon = styled.div`
  font-size: var(--font-size-5xl);
  margin-bottom: var(--spacing-4);
`;

const ActionTitle = styled.h3`
  color: var(--text-primary);
  margin-bottom: var(--spacing-2);
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
`;

const ActionDescription = styled.p`
  color: var(--text-secondary);
  line-height: 1.5;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
`;

const StatCard = styled.div`
  background: var(--background-white);
  padding: var(--spacing-6);
  border-radius: var(--border-radius-xl);
  box-shadow: var(--shadow-lg);
  text-align: center;
  border: 1px solid var(--border-secondary);
`;

const StatNumber = styled.div`
  font-size: var(--font-size-4xl);
  font-weight: var(--font-weight-bold);
  color: var(--primary-600);
  margin-bottom: var(--spacing-2);
`;

const StatLabel = styled.div`
  color: var(--text-secondary);
  font-weight: var(--font-weight-medium);
`;

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const { notifications } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  const unreadNotifications = (notifications || []).filter(n => !n.lida).length;

  const quickActions = [
    {
      icon: '🔍',
      title: 'Buscar Grupos',
      description: 'Encontre grupos de estudo por curso, matéria ou localização',
      link: '/grupos'
    },
    {
      icon: '➕',
      title: 'Criar Grupo',
      description: 'Crie um novo grupo de estudo e convide outros estudantes',
      link: '/grupos/criar'
    },
    {
      icon: '👥',
      title: 'Meus Grupos',
      description: 'Gerencie os grupos que você criou ou participa',
      link: '/grupos?meus=true'
    },
    {
      icon: '📊',
      title: 'Estatísticas',
      description: 'Veja suas estatísticas de participação e atividades',
      link: '/dashboard'
    }
  ];

  // Dados fictícios para demonstração - em produção viriam da API
  const stats = [
    { number: '5', label: 'Grupos Participando' },
    { number: '12', label: 'Estudos Realizados' },
    { number: '3', label: 'Grupos Criados' },
    { number: '28', label: 'Horas de Estudo' }
  ];

  return (
    <Container>
      <Header>
        <HeaderContent>
          <Logo to="/dashboard">Connexa</Logo>
          
          <Nav>
            <NavLink to="/grupos">Grupos</NavLink>
            <NavLink to="/grupos?meus=true">Meus Grupos</NavLink>
          </Nav>

          <UserMenu>
            <UserName>Olá, {user?.nome}</UserName>
            
            <NotificationBadge as={Link} to="/notificacoes" count={unreadNotifications}>
              🔔
            </NotificationBadge>
            
            <LogoutButton onClick={handleLogout}>
              Sair
            </LogoutButton>
          </UserMenu>
        </HeaderContent>
      </Header>

      <Main>
        <WelcomeCard>
          <WelcomeTitle>Bem-vindo de volta, {user?.nome}!</WelcomeTitle>
          <WelcomeSubtitle>
            Curso: {user?.curso} • {user?.semestre} semestre
          </WelcomeSubtitle>
        </WelcomeCard>

        <QuickActions>
          {quickActions.map((action, index) => (
            <ActionCard key={index} to={action.link}>
              <ActionIcon>{action.icon}</ActionIcon>
              <ActionTitle>{action.title}</ActionTitle>
              <ActionDescription>{action.description}</ActionDescription>
            </ActionCard>
          ))}
        </QuickActions>

        <StatsGrid>
          {stats.map((stat, index) => (
            <StatCard key={index}>
              <StatNumber>{stat.number}</StatNumber>
              <StatLabel>{stat.label}</StatLabel>
            </StatCard>
          ))}
        </StatsGrid>
      </Main>
    </Container>
  );
};

export default DashboardPage;