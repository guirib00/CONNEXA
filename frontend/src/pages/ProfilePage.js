import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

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

const ProfileCard = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;

const ProfileHeader = styled.div`
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
  color: white;
  padding: 2rem;
  text-align: center;
`;

const Avatar = styled.div`
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  font-weight: 600;
  margin: 0 auto 1rem;
  border: 4px solid rgba(255, 255, 255, 0.3);
`;

const UserName = styled.h2`
  margin-bottom: 0.5rem;
  font-size: 2rem;
`;

const UserInfo = styled.p`
  opacity: 0.9;
  font-size: 1.1rem;
`;

const ProfileContent = styled.div`
  padding: 2rem;
`;

const Section = styled.div`
  margin-bottom: 2rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h3`
  color: var(--dark-color);
  margin-bottom: 1rem;
  font-size: 1.3rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const InfoItem = styled.div`
  background: var(--light-color);
  padding: 1rem;
  border-radius: 8px;
`;

const InfoLabel = styled.div`
  font-size: 0.8rem;
  color: var(--gray-color);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.25rem;
`;

const InfoValue = styled.div`
  color: var(--dark-color);
  font-weight: 500;
`;

const EditButton = styled.button`
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background: var(--primary-dark);
    transform: translateY(-1px);
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
`;

const StatCard = styled.div`
  background: var(--light-color);
  padding: 1.5rem;
  border-radius: 8px;
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 0.25rem;
`;

const StatLabel = styled.div`
  color: var(--gray-color);
  font-size: 0.9rem;
  font-weight: 500;
`;

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    nome: user?.nome || '',
    curso: user?.curso || '',
    semestre: user?.semestre || ''
  });

  // Dados fictícios para demonstração - em produção viriam da API
  const stats = [
    { number: '5', label: 'Grupos Participando' },
    { number: '12', label: 'Estudos Realizados' },
    { number: '3', label: 'Grupos Criados' },
    { number: '28', label: 'Horas de Estudo' }
  ];

  const handleEdit = () => {
    setIsEditing(true);
    setEditData({
      nome: user?.nome || '',
      curso: user?.curso || '',
      semestre: user?.semestre || ''
    });
  };

  const handleSave = async () => {
    try {
      await updateProfile(editData);
      setIsEditing(false);
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({
      nome: user?.nome || '',
      curso: user?.curso || '',
      semestre: user?.semestre || ''
    });
  };

  if (!user) {
    return null;
  }

  return (
    <Container>
      <Header>
        <HeaderContent>
          <Logo to="/dashboard">Connexa</Logo>
          <BackButton to="/dashboard">← Voltar ao Dashboard</BackButton>
        </HeaderContent>
      </Header>

      <Main>
        <ProfileCard>
          <ProfileHeader>
            <Avatar>
              {user.nome.charAt(0).toUpperCase()}
            </Avatar>
            <UserName>{user.nome}</UserName>
            <UserInfo>{user.curso} • {user.semestre} semestre</UserInfo>
          </ProfileHeader>

          <ProfileContent>
            <Section>
              <SectionTitle>
                📊 Estatísticas
              </SectionTitle>
              <StatsGrid>
                {stats.map((stat, index) => (
                  <StatCard key={index}>
                    <StatNumber>{stat.number}</StatNumber>
                    <StatLabel>{stat.label}</StatLabel>
                  </StatCard>
                ))}
              </StatsGrid>
            </Section>

            <Section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <SectionTitle>
                  👤 Informações Pessoais
                </SectionTitle>
                {!isEditing && (
                  <EditButton onClick={handleEdit}>
                    ✏️ Editar
                  </EditButton>
                )}
              </div>

              {isEditing ? (
                <div>
                  <InfoGrid>
                    <InfoItem>
                      <InfoLabel>Nome Completo</InfoLabel>
                      <input
                        type="text"
                        value={editData.nome}
                        onChange={(e) => setEditData({...editData, nome: e.target.value})}
                        style={{ 
                          width: '100%', 
                          padding: '0.5rem', 
                          border: '1px solid var(--border-color)', 
                          borderRadius: '4px',
                          marginTop: '0.5rem'
                        }}
                      />
                    </InfoItem>
                    <InfoItem>
                      <InfoLabel>Curso</InfoLabel>
                      <input
                        type="text"
                        value={editData.curso}
                        onChange={(e) => setEditData({...editData, curso: e.target.value})}
                        style={{ 
                          width: '100%', 
                          padding: '0.5rem', 
                          border: '1px solid var(--border-color)', 
                          borderRadius: '4px',
                          marginTop: '0.5rem'
                        }}
                      />
                    </InfoItem>
                    <InfoItem>
                      <InfoLabel>Semestre</InfoLabel>
                      <input
                        type="text"
                        value={editData.semestre}
                        onChange={(e) => setEditData({...editData, semestre: e.target.value})}
                        style={{ 
                          width: '100%', 
                          padding: '0.5rem', 
                          border: '1px solid var(--border-color)', 
                          borderRadius: '4px',
                          marginTop: '0.5rem'
                        }}
                      />
                    </InfoItem>
                  </InfoGrid>
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
                    <button
                      onClick={handleSave}
                      style={{
                        background: 'var(--success-color)',
                        color: 'white',
                        border: 'none',
                        padding: '0.5rem 1rem',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Salvar
                    </button>
                    <button
                      onClick={handleCancel}
                      style={{
                        background: 'var(--gray-color)',
                        color: 'white',
                        border: 'none',
                        padding: '0.5rem 1rem',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <InfoGrid>
                  <InfoItem>
                    <InfoLabel>Nome Completo</InfoLabel>
                    <InfoValue>{user.nome}</InfoValue>
                  </InfoItem>
                  <InfoItem>
                    <InfoLabel>Email</InfoLabel>
                    <InfoValue>{user.email}</InfoValue>
                  </InfoItem>
                  <InfoItem>
                    <InfoLabel>Curso</InfoLabel>
                    <InfoValue>{user.curso}</InfoValue>
                  </InfoItem>
                  <InfoItem>
                    <InfoLabel>Semestre</InfoLabel>
                    <InfoValue>{user.semestre}</InfoValue>
                  </InfoItem>
                  <InfoItem>
                    <InfoLabel>Membro desde</InfoLabel>
                    <InfoValue>{new Date(user.data_criacao).toLocaleDateString('pt-BR')}</InfoValue>
                  </InfoItem>
                  <InfoItem>
                    <InfoLabel>Status</InfoLabel>
                    <InfoValue>{user.email_verificado ? '✅ Verificado' : '⚠️ Email não verificado'}</InfoValue>
                  </InfoItem>
                </InfoGrid>
              )}
            </Section>
          </ProfileContent>
        </ProfileCard>
      </Main>
    </Container>
  );
};

export default ProfilePage;