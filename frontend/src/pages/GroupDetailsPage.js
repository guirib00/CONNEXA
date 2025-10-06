import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { groupAPI, handleAPIError } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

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
    background: radial-gradient(circle at 15% 25%, var(--primary-100) 0%, transparent 70%),
                radial-gradient(circle at 85% 75%, var(--accent-cyan-100) 0%, transparent 70%);
    opacity: 0.5;
    pointer-events: none;
  }
`;

const Header = styled.header`
  background: var(--gradient-card);
  backdrop-filter: blur(10px);
  box-shadow: var(--shadow-card);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid rgba(168, 85, 247, 0.1);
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
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
  position: relative;
  z-index: 10;
`;

const GroupCard = styled.div`
  background: var(--gradient-card);
  border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-2xl);
  overflow: hidden;
  margin-bottom: 2rem;
  border: 1px solid rgba(168, 85, 247, 0.1);
  backdrop-filter: blur(5px);
  position: relative;
  z-index: 10;
`;

const GroupHeader = styled.div`
  padding: 2.5rem;
  background: var(--gradient-hero);
  color: white;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 30% 70%, rgba(255, 255, 255, 0.1) 0%, transparent 50%);
    pointer-events: none;
  }
`;

const GroupTitle = styled.h1`
  margin-bottom: 0.5rem;
  font-size: 2.5rem;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const GroupMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin: 1rem 0;
  opacity: 0.9;
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
`;

const GroupActions = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const ActionButton = styled.button.withConfig({
  shouldForwardProp: (prop) => !['variant'].includes(prop)
})`
  background: ${props => props.variant === 'primary' ? 'white' : 'transparent'};
  color: ${props => props.variant === 'primary' ? 'var(--primary-color)' : 'white'};
  border: 2px solid white;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.variant === 'primary' ? '#f8f9fa' : 'white'};
    color: var(--primary-color);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const GroupContent = styled.div`
  padding: 2rem;
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const MainContent = styled.div``;

const Sidebar = styled.div``;

const Section = styled.div`
  margin-bottom: 2rem;
`;

const SectionTitle = styled.h3`
  color: var(--dark-color);
  margin-bottom: 1rem;
  font-size: 1.3rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const SectionContent = styled.div`
  color: var(--gray-color);
  line-height: 1.6;
`;

const MembersList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const MemberItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: var(--light-color);
  border-radius: 8px;
`;

const MemberAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
`;

const MemberInfo = styled.div`
  flex: 1;
`;

const MemberName = styled.div`
  font-weight: 500;
  color: var(--dark-color);
`;

const MemberRole = styled.div`
  font-size: 0.8rem;
  color: var(--gray-color);
`;

const ErrorMessage = styled.div`
  background: #fee;
  color: #c33;
  padding: 1rem;
  border-radius: 8px;
  text-align: center;
  margin: 2rem 0;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: var(--gray-color);
`;

const ManagementSection = styled.div`
  background: var(--gradient-card);
  border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-2xl);
  margin-bottom: 2rem;
  border: 1px solid rgba(168, 85, 247, 0.1);
  backdrop-filter: blur(5px);
`;

const ManagementHeader = styled.div`
  padding: 1.5rem;
  border-bottom: 1px solid rgba(168, 85, 247, 0.1);
  background: var(--gradient-hero);
  color: white;
  border-radius: var(--radius-2xl) var(--radius-2xl) 0 0;
`;

const ManagementTitle = styled.h3`
  margin: 0;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ManagementContent = styled.div`
  padding: 1.5rem;
`;

const RequestItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background: var(--light-color);
  border-radius: 8px;
  margin-bottom: 1rem;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const RequestInfo = styled.div`
  flex: 1;
`;

const RequestName = styled.div`
  font-weight: 500;
  color: var(--dark-color);
  margin-bottom: 0.25rem;
`;

const RequestDetails = styled.div`
  font-size: 0.9rem;
  color: var(--gray-color);
`;

const RequestActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const RequestButton = styled.button.withConfig({
  shouldForwardProp: (prop) => !['variant'].includes(prop)
})`
  background: ${props => props.variant === 'approve' ? '#10b981' : '#ef4444'};
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.variant === 'approve' ? '#059669' : '#dc2626'};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const EmptyRequests = styled.div`
  text-align: center;
  padding: 2rem;
  color: var(--gray-color);
  
  p {
    margin: 0;
  }
`;

const GroupDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showManagement, setShowManagement] = useState(false);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [managementLoading, setManagementLoading] = useState(false);

  const loadGroupDetails = useCallback(async () => {
    try {
      setLoading(true);
      const groupResponse = await groupAPI.obterDetalhes(id);
      
      setGroup(groupResponse.data.grupo);
      setMembers(groupResponse.data.grupo.membros || []);
    } catch (err) {
      setError(handleAPIError(err));
      console.error('Erro ao carregar grupo:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadGroupDetails();
  }, [loadGroupDetails]);

  const handleJoinGroup = async () => {
    try {
      setActionLoading(true);
      await groupAPI.solicitarEntrada(id, {});
      await loadGroupDetails(); // Recarrega os dados
    } catch (err) {
      setError('Erro ao solicitar entrada no grupo.');
      console.error('Erro ao entrar no grupo:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeaveGroup = async () => {
    if (!window.confirm('Tem certeza que deseja sair do grupo?')) {
      return;
    }

    try {
      setActionLoading(true);
      await groupAPI.sairDoGrupo(id);
      navigate('/grupos');
    } catch (err) {
      setError('Erro ao sair do grupo.');
      console.error('Erro ao sair do grupo:', err);
      setActionLoading(false);
    }
  };

  const loadPendingRequests = async () => {
    try {
      setManagementLoading(true);
      const response = await groupAPI.listarSolicitacoes(id);
      setPendingRequests(response.data.solicitacoes || []);
    } catch (err) {
      console.error('Erro ao carregar solicitações:', err);
      setError('Erro ao carregar solicitações pendentes.');
    } finally {
      setManagementLoading(false);
    }
  };

  const handleManageGroup = async () => {
    setShowManagement(!showManagement);
    if (!showManagement && pendingRequests.length === 0) {
      await loadPendingRequests();
    }
  };

  const handleApproveRequest = async (solicitacaoId) => {
    try {
      await groupAPI.aprovarSolicitacao(solicitacaoId);
      await loadPendingRequests(); // Recarregar solicitações
      await loadGroupDetails(); // Recarregar detalhes do grupo
    } catch (err) {
      console.error('Erro ao aprovar solicitação:', err);
      setError('Erro ao aprovar solicitação.');
    }
  };

  const handleRejectRequest = async (solicitacaoId) => {
    try {
      await groupAPI.rejeitarSolicitacao(solicitacaoId);
      await loadPendingRequests(); // Recarregar solicitações
    } catch (err) {
      console.error('Erro ao rejeitar solicitação:', err);
      setError('Erro ao rejeitar solicitação.');
    }
  };

  const isMember = members.some(member => member.id === user?.id);
  const isCreator = group?.id_criador === user?.id;
  const canJoin = !isMember && members.length < group?.limite_participantes;

  if (loading) {
    return <LoadingSpinner text="Carregando detalhes do grupo..." fullScreen />;
  }

  if (error && !group) {
    return (
      <Container>
        <Header>
          <HeaderContent>
            <Logo to="/dashboard">Connexa</Logo>
            <BackButton to="/grupos">← Voltar para Grupos</BackButton>
          </HeaderContent>
        </Header>
        <Main>
          <ErrorMessage>{error}</ErrorMessage>
        </Main>
      </Container>
    );
  }

  if (!group) {
    return (
      <Container>
        <Header>
          <HeaderContent>
            <Logo to="/dashboard">Connexa</Logo>
            <BackButton to="/grupos">← Voltar para Grupos</BackButton>
          </HeaderContent>
        </Header>
        <Main>
          <EmptyState>
            <h3>Grupo não encontrado</h3>
            <p>O grupo que você está procurando não existe ou foi removido.</p>
          </EmptyState>
        </Main>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <HeaderContent>
          <Logo to="/dashboard">Connexa</Logo>
          <BackButton to="/grupos">← Voltar para Grupos</BackButton>
        </HeaderContent>
      </Header>

      <Main>
        <GroupCard>
          <GroupHeader>
            <GroupTitle>{group.nome}</GroupTitle>
            
            <GroupMeta>
              <MetaItem>
                <span>📚</span>
                <span>{group.materia}</span>
              </MetaItem>
              <MetaItem>
                <span>🎓</span>
                <span>{group.curso}</span>
              </MetaItem>
              <MetaItem>
                <span>👥</span>
                <span>{members.length}/{group.limite_participantes} membros</span>
              </MetaItem>
              <MetaItem>
                <span>
                  {group.tipo_encontro === 'presencial' ? '🏢' : 
                   group.tipo_encontro === 'online' ? '💻' : '🔄'}
                </span>
                <span>{group.tipo_encontro}</span>
              </MetaItem>
              <MetaItem>
                <span>🕐</span>
                <span>{group.disponibilidade_horario}</span>
              </MetaItem>
              {group.localizacao && (
                <MetaItem>
                  <span>📍</span>
                  <span>{group.localizacao}</span>
                </MetaItem>
              )}
            </GroupMeta>

            <GroupActions>
              {!isMember && canJoin && (
                <ActionButton 
                  variant="primary" 
                  onClick={handleJoinGroup}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Solicitando...' : 'Solicitar Participação'}
                </ActionButton>
              )}
              
              {isMember && !isCreator && (
                <ActionButton 
                  onClick={handleLeaveGroup}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Saindo...' : 'Sair do Grupo'}
                </ActionButton>
              )}
              
              {isCreator && (
                <ActionButton 
                  variant="primary" 
                  onClick={handleManageGroup}
                  disabled={actionLoading}
                >
                  ⚙️ {showManagement ? 'Ocultar Gerenciamento' : 'Gerenciar Grupo'}
                </ActionButton>
              )}

              {!canJoin && !isMember && (
                <ActionButton disabled>
                  Grupo Lotado
                </ActionButton>
              )}
            </GroupActions>
          </GroupHeader>

          <GroupContent>
            {error && <ErrorMessage>{error}</ErrorMessage>}
            
            {/* Seção de Gerenciamento - apenas para criadores */}
            {isCreator && showManagement && (
              <ManagementSection>
                <ManagementHeader>
                  <ManagementTitle>
                    ⚙️ Gerenciamento do Grupo
                  </ManagementTitle>
                </ManagementHeader>
                <ManagementContent>
                  {managementLoading ? (
                    <LoadingSpinner text="Carregando solicitações..." />
                  ) : pendingRequests.length === 0 ? (
                    <EmptyRequests>
                      <p>✅ Não há solicitações pendentes</p>
                    </EmptyRequests>
                  ) : (
                    <>
                      <h4 style={{ marginBottom: '1rem', color: 'var(--dark-color)' }}>
                        Solicitações Pendentes ({pendingRequests.length})
                      </h4>
                      {pendingRequests.map(request => (
                        <RequestItem key={request.id}>
                          <RequestInfo>
                            <RequestName>{request.nome_completo}</RequestName>
                            <RequestDetails>
                              {request.curso} - {request.semestre}º semestre
                              {request.mensagem && (
                                <>
                                  <br />
                                  <em>"{request.mensagem}"</em>
                                </>
                              )}
                            </RequestDetails>
                          </RequestInfo>
                          <RequestActions>
                            <RequestButton 
                              variant="approve" 
                              onClick={() => handleApproveRequest(request.id)}
                            >
                              ✅ Aprovar
                            </RequestButton>
                            <RequestButton 
                              variant="reject" 
                              onClick={() => handleRejectRequest(request.id)}
                            >
                              ❌ Rejeitar
                            </RequestButton>
                          </RequestActions>
                        </RequestItem>
                      ))}
                    </>
                  )}
                </ManagementContent>
              </ManagementSection>
            )}
            
            <ContentGrid>
              <MainContent>
                <Section>
                  <SectionTitle>📝 Descrição</SectionTitle>
                  <SectionContent>{group.descricao}</SectionContent>
                </Section>

                {group.objetivos && (
                  <Section>
                    <SectionTitle>🎯 Objetivos</SectionTitle>
                    <SectionContent>{group.objetivos}</SectionContent>
                  </Section>
                )}

                <Section>
                  <SectionTitle>📊 Informações</SectionTitle>
                  <SectionContent>
                    <p><strong>Nível:</strong> {group.nivel_dificuldade}</p>
                    <p><strong>Criado em:</strong> {new Date(group.data_criacao).toLocaleDateString('pt-BR')}</p>
                    <p><strong>Status:</strong> {group.ativo ? 'Ativo' : 'Inativo'}</p>
                  </SectionContent>
                </Section>
              </MainContent>

              <Sidebar>
                <Section>
                  <SectionTitle>👥 Membros ({members.length})</SectionTitle>
                  <MembersList>
                    {members.map(member => (
                      <MemberItem key={member.id}>
                        <MemberAvatar>
                          {member.nome_completo?.charAt(0).toUpperCase() || '?'}
                        </MemberAvatar>
                        <MemberInfo>
                          <MemberName>{member.nome_completo}</MemberName>
                          <MemberRole>
                            {member.id === group.id_criador ? 'Criador' : 'Membro'}
                          </MemberRole>
                        </MemberInfo>
                      </MemberItem>
                    ))}
                  </MembersList>
                </Section>
              </Sidebar>
            </ContentGrid>
          </GroupContent>
        </GroupCard>
      </Main>
    </Container>
  );
};

export default GroupDetailsPage;