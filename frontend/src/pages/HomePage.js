import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, var(--primary-500) 0%, var(--primary-700) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
`;

const Hero = styled.div`
  text-align: center;
  color: var(--text-white);
  max-width: 800px;
`;

const Title = styled.h1`
  font-size: var(--font-size-5xl);
  font-weight: var(--font-weight-bold);
  margin-bottom: var(--spacing-4);
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);

  @media (max-width: 768px) {
    font-size: var(--font-size-4xl);
  }
`;

const Subtitle = styled.p`
  font-size: var(--font-size-xl);
  margin-bottom: var(--spacing-12);
  opacity: 0.95;
  line-height: 1.6;
  font-weight: var(--font-weight-normal);

  @media (max-width: 768px) {
    font-size: var(--font-size-lg);
    margin-bottom: var(--spacing-8);
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 4rem;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
  }
`;

const Button = styled(Link)`
  display: inline-block;
  padding: 1rem 2rem;
  border-radius: 50px;
  text-decoration: none;
  font-weight: 600;
  font-size: 1.1rem;
  transition: all 0.3s ease;
  min-width: 150px;
  text-align: center;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  }
`;

const PrimaryButton = styled(Button)`
  background: white;
  color: var(--primary-color);

  &:hover {
    background: #f8f9fa;
  }
`;

const SecondaryButton = styled(Button)`
  background: transparent;
  color: white;
  border: 2px solid white;

  &:hover {
    background: white;
    color: var(--primary-color);
  }
`;

const Features = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  max-width: 1000px;
  margin: 0 auto;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
`;

const FeatureCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 2rem;
  border-radius: 16px;
  text-align: center;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    background: rgba(255, 255, 255, 0.15);
  }
`;

const FeatureIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
`;

const FeatureTitle = styled.h3`
  font-size: 1.4rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: white;
`;

const FeatureDescription = styled.p`
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.6;
  font-size: 1rem;
`;

const HomePage = () => {
  const features = [
    {
      icon: '👥',
      title: 'Grupos de Estudo',
      description: 'Crie ou participe de grupos de estudo colaborativos com colegas do seu curso e semestre.'
    },
    {
      icon: '🎯',
      title: 'Busca Inteligente',
      description: 'Encontre grupos por curso, matéria, horário e localização usando filtros avançados.'
    },
    {
      icon: '🔔',
      title: 'Notificações',
      description: 'Receba alertas sobre novos grupos, convites e atividades em tempo real.'
    },
    {
      icon: '📱',
      title: 'Responsivo',
      description: 'Acesse de qualquer dispositivo - desktop, tablet ou smartphone com total facilidade.'
    }
  ];

  return (
    <Container>
      <Hero>
        <Title>Connexa</Title>
        <Subtitle>
          A plataforma que conecta estudantes universitários para formar grupos de estudo colaborativos.
          Encontre colegas, compartilhe conhecimento e alcance seus objetivos acadêmicos juntos.
        </Subtitle>
        
        <ButtonContainer>
          <PrimaryButton to="/cadastro">Criar Conta</PrimaryButton>
          <SecondaryButton to="/login">Entrar</SecondaryButton>
        </ButtonContainer>

        <Features>
          {features.map((feature, index) => (
            <FeatureCard key={index}>
              <FeatureIcon>{feature.icon}</FeatureIcon>
              <FeatureTitle>{feature.title}</FeatureTitle>
              <FeatureDescription>{feature.description}</FeatureDescription>
            </FeatureCard>
          ))}
        </Features>
      </Hero>
    </Container>
  );
};

export default HomePage;