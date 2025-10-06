import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { groupAPI, userAPI, handleAPIError } from '../services/api';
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
  border-radius: var(--radius-lg);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.1), transparent);
    transition: left 0.5s;
  }

  &:hover {
    background: rgba(168, 85, 247, 0.1);
    color: var(--primary-600);
    transform: translateY(-1px);
    
    &::before {
      left: 100%;
    }
  }
`;

const Main = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--spacing-8) var(--spacing-4);
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-8);

  @media (max-width: 768px) {
    flex-direction: column;
    gap: var(--spacing-4);
    align-items: stretch;
  }
`;

const PageTitle = styled.h1`
  color: var(--text-primary);
  font-size: var(--font-size-4xl);
  font-weight: var(--font-weight-bold);
  margin: 0;

  @media (max-width: 768px) {
    font-size: var(--font-size-3xl);
    text-align: center;
  }
`;

const CreateButton = styled(Link)`
  background: var(--gradient-primary);
  color: var(--text-white);
  text-decoration: none;
  padding: var(--spacing-3) var(--spacing-6);
  border-radius: var(--radius-xl);
  font-weight: var(--font-weight-semibold);
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-2);
  box-shadow: var(--shadow-primary);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: left 0.5s;
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-xl);
    
    &::before {
      left: 100%;
    }
  }
`;

const FiltersCard = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
`;

const FiltersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 500;
  color: var(--dark-color);
  font-size: 0.9rem;
`;

const Input = styled.input`
  padding: 0.5rem;
  border: 2px solid var(--border-color);
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: var(--primary-color);
  }
`;

const Select = styled.select`
  padding: 0.5rem;
  border: 2px solid var(--border-color);
  border-radius: 6px;
  font-size: 1rem;
  background: white;
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: var(--primary-color);
  }
`;

const FilterActions = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;

  @media (max-width: 768px) {
    justify-content: stretch;
  }
`;

const FilterButton = styled.button`
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover {
    background: var(--primary-dark);
  }
`;

const ClearButton = styled.button`
  background: transparent;
  color: var(--gray-color);
  border: 1px solid var(--border-color);
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: var(--light-color);
    border-color: var(--gray-color);
  }
`;

const GroupsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
`;

const GroupCard = styled.div.withConfig({
  shouldForwardProp: (prop) => !['isClickable'].includes(prop)
})`
  background: var(--gradient-card);
  border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-card);
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: ${props => props.isClickable ? 'pointer' : 'default'};
  border: 1px solid rgba(168, 85, 247, 0.1);
  backdrop-filter: blur(5px);

  &:hover {
    transform: translateY(-8px);
    box-shadow: var(--shadow-2xl);
    border-color: rgba(168, 85, 247, 0.2);
  }
`;

const ClickableGroupCard = styled(GroupCard).attrs({ as: Link })`
  text-decoration: none;
  color: inherit;
  display: block;
`;

const GroupHeader = styled.div`
  padding: 1.5rem 1.5rem 1rem;
`;

const GroupTitle = styled.h3`
  color: var(--dark-color);
  margin-bottom: 0.5rem;
  font-size: 1.3rem;
`;

const GroupDescription = styled.p`
  color: var(--gray-color);
  line-height: 1.5;
  margin-bottom: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const GroupMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const MetaTag = styled.span`
  background: var(--light-color);
  color: var(--primary-color);
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
`;

const GroupFooter = styled.div`
  padding: 0 1.5rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const MembersInfo = styled.div`
  color: var(--gray-color);
  font-size: 0.9rem;
`;

const JoinButton = styled.button`
  background: var(--gradient-success);
  color: white;
  border: none;
  padding: 0.75rem 1.25rem;
  border-radius: var(--radius-lg);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-success);
  font-size: var(--font-size-sm);

  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-lg);
  }

  &:disabled {
    background: var(--secondary-400);
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const ViewButton = styled(Link)`
  background: var(--gradient-primary);
  color: white;
  text-decoration: none;
  padding: 0.75rem 1.25rem;
  border-radius: var(--radius-lg);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  box-shadow: var(--shadow-primary);
  font-size: var(--font-size-sm);

  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-lg);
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

const GroupsPage = () => {
  const location = useLocation();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    curso: '',
    materia: '',
    tipo_encontro: '',
    disponibilidade_horario: ''
  });

  // Detectar se é "meus grupos"
  const searchParams = new URLSearchParams(location.search);
  const isMeusGrupos = searchParams.get('meus') === 'true';

  const cursos = [
    'Análise e Desenvolvimento de Sistemas',
    'Desenvolvimento de Software Multiplataforma',
    'Gestão da Tecnologia da Informação',
    'Sistemas de Informação',
    'Ciência da Computação',
    'Engenharia de Software'
  ];

  const tiposEncontro = ['presencial', 'online', 'híbrido'];
  const horarios = ['manhã', 'tarde', 'noite', 'flexível'];

  useEffect(() => {
    loadGroups();
  }, [isMeusGrupos]);

  const loadGroups = async () => {
    try {
      setLoading(true);
      let response;
      
      if (isMeusGrupos) {
        // Carregar grupos do usuário
        response = await userAPI.listarGrupos();
        setGroups(response.data.grupos || []);
      } else {
        // Carregar todos os grupos (busca)
        response = await groupAPI.buscar({});
        setGroups(response.data.grupos || []);
      }
    } catch (err) {
      setError(handleAPIError(err));
      console.error('Erro ao carregar grupos:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const response = await groupAPI.buscar(filters);
      setGroups(response.data.grupos || []);
    } catch (err) {
      setError(handleAPIError(err));
      console.error('Erro na busca:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      curso: '',
      materia: '',
      tipo_encontro: '',
      disponibilidade_horario: ''
    });
    loadGroups();
  };

  const handleJoinGroup = async (groupId) => {
    try {
      await groupAPI.solicitarEntrada(groupId, {});
      loadGroups(); // Recarrega a lista para atualizar contadores
    } catch (err) {
      setError(handleAPIError(err));
      console.error('Erro ao entrar no grupo:', err);
    }
  };

  if (loading && groups.length === 0) {
    return <LoadingSpinner text="Carregando grupos..." />;
  }

  return (
    <Container>
      <Header>
        <HeaderContent>
          <Logo to="/dashboard">Connexa</Logo>
          
          <Nav>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/grupos">Grupos</NavLink>
            <NavLink to="/grupos?meus=true">Meus Grupos</NavLink>
          </Nav>
        </HeaderContent>
      </Header>

      <Main>
        <PageHeader>
          <PageTitle>{isMeusGrupos ? 'Meus Grupos' : 'Grupos de Estudo'}</PageTitle>
          <CreateButton to="/grupos/criar">
            ➕ Criar Grupo
          </CreateButton>
        </PageHeader>

        {!isMeusGrupos && (
        <FiltersCard>
          <FiltersGrid>
            <FilterGroup>
              <Label>Buscar</Label>
              <Input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Nome do grupo ou matéria"
              />
            </FilterGroup>

            <FilterGroup>
              <Label>Curso</Label>
              <Select
                name="curso"
                value={filters.curso}
                onChange={handleFilterChange}
              >
                <option value="">Todos os cursos</option>
                {cursos.map(curso => (
                  <option key={curso} value={curso}>{curso}</option>
                ))}
              </Select>
            </FilterGroup>

            <FilterGroup>
              <Label>Matéria</Label>
              <Input
                type="text"
                name="materia"
                value={filters.materia}
                onChange={handleFilterChange}
                placeholder="Ex: Matemática, História..."
              />
            </FilterGroup>

            <FilterGroup>
              <Label>Tipo de Encontro</Label>
              <Select
                name="tipo_encontro"
                value={filters.tipo_encontro}
                onChange={handleFilterChange}
              >
                <option value="">Todos os tipos</option>
                {tiposEncontro.map(tipo => (
                  <option key={tipo} value={tipo}>
                    {tipo.charAt(0).toUpperCase() + tipo.slice(1)}
                  </option>
                ))}
              </Select>
            </FilterGroup>

            <FilterGroup>
              <Label>Horário</Label>
              <Select
                name="disponibilidade_horario"
                value={filters.disponibilidade_horario}
                onChange={handleFilterChange}
              >
                <option value="">Todos os horários</option>
                {horarios.map(horario => (
                  <option key={horario} value={horario}>
                    {horario.charAt(0).toUpperCase() + horario.slice(1)}
                  </option>
                ))}
              </Select>
            </FilterGroup>
          </FiltersGrid>

          <FilterActions>
            <ClearButton onClick={handleClearFilters}>
              Limpar Filtros
            </ClearButton>
            <FilterButton onClick={handleSearch}>
              🔍 Buscar
            </FilterButton>
          </FilterActions>
        </FiltersCard>
        )}

        {error && (
          <div style={{ 
            background: '#fee', 
            color: '#c33', 
            padding: '1rem', 
            borderRadius: '8px', 
            marginBottom: '2rem',
            textAlign: 'center' 
          }}>
            {error}
          </div>
        )}

        {loading ? (
          <LoadingSpinner text="Carregando grupos..." />
        ) : groups.length === 0 ? (
          <EmptyState>
            <h3>Nenhum grupo encontrado</h3>
            <p>
              Não encontramos grupos com os filtros selecionados.
              Que tal criar o primeiro grupo para sua matéria?
            </p>
            <CreateButton to="/grupos/criar">
              ➕ Criar Primeiro Grupo
            </CreateButton>
          </EmptyState>
        ) : (
          <GroupsGrid>
            {groups.map(group => {
              const CardComponent = isMeusGrupos ? ClickableGroupCard : GroupCard;
              const cardProps = isMeusGrupos ? { to: `/grupos/${group.id}` } : {};
              
              return (
                <CardComponent key={group.id} {...cardProps}>
                  <GroupHeader>
                    <GroupTitle>{group.nome_grupo || group.nome}</GroupTitle>
                    <GroupDescription>{group.objetivo || group.descricao}</GroupDescription>
                    
                    <GroupMeta>
                      <MetaTag>📚 {group.materia}</MetaTag>
                      {group.curso && <MetaTag>🎓 {group.curso}</MetaTag>}
                      {group.tipo_encontro && (
                        <MetaTag>
                          {group.tipo_encontro === 'presencial' ? '🏢' : 
                           group.tipo_encontro === 'online' ? '💻' : '🔄'} 
                          {group.tipo_encontro}
                        </MetaTag>
                      )}
                      {group.disponibilidade_horario && <MetaTag>🕐 {group.disponibilidade_horario}</MetaTag>}
                      {(group.local || group.localizacao) && (
                        <MetaTag>📍 {group.local || group.localizacao}</MetaTag>
                      )}
                      {isMeusGrupos && group.papel && (
                        <MetaTag>👤 {group.papel}</MetaTag>
                      )}
                    </GroupMeta>
                  </GroupHeader>

                  <GroupFooter>
                    <MembersInfo>
                      👥 {group.participantes_atual || group.membros_count || 0}/{group.limite_participantes || group.limite_membros} membros
                    </MembersInfo>
                    
                    {isMeusGrupos ? (
                      <ViewButton to={`/grupos/${group.id}`} onClick={(e) => e.stopPropagation()}>
                        👁️ Ver Detalhes
                      </ViewButton>
                    ) : (
                      <JoinButton
                        onClick={() => handleJoinGroup(group.id)}
                        disabled={group.membros_count >= group.limite_membros}
                      >
                        {group.membros_count >= group.limite_membros ? 'Lotado' : 'Participar'}
                      </JoinButton>
                    )}
                  </GroupFooter>
                </CardComponent>
              );
            })}
          </GroupsGrid>
        )}
      </Main>
    </Container>
  );
};

export default GroupsPage;