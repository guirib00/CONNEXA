import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
`;

const ErrorCard = styled.div`
  background: white;
  padding: 3rem;
  border-radius: 16px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
  text-align: center;
  max-width: 500px;
  width: 100%;
`;

const ErrorIcon = styled.div`
  font-size: 6rem;
  margin-bottom: 1.5rem;
  animation: bounce 2s infinite;

  @keyframes bounce {
    0%, 20%, 50%, 80%, 100% {
      transform: translateY(0);
    }
    40% {
      transform: translateY(-10px);
    }
    60% {
      transform: translateY(-5px);
    }
  }
`;

const ErrorCode = styled.h1`
  font-size: 4rem;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 1rem;
  line-height: 1;
`;

const ErrorTitle = styled.h2`
  color: var(--dark-color);
  margin-bottom: 1rem;
  font-size: 1.8rem;
  font-weight: 600;
`;

const ErrorMessage = styled.p`
  color: var(--gray-color);
  line-height: 1.6;
  margin-bottom: 2.5rem;
  font-size: 1.1rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
`;

const HomeButton = styled(Link)`
  background: var(--primary-color);
  color: white;
  text-decoration: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background: var(--primary-dark);
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(52, 152, 219, 0.3);
  }
`;

const BackButton = styled.button`
  background: transparent;
  color: var(--gray-color);
  border: 2px solid var(--border-color);
  padding: 1rem 2rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background: var(--light-color);
    border-color: var(--gray-color);
    transform: translateY(-2px);
  }
`;

const SuggestionsList = styled.div`
  text-align: left;
  margin: 2rem 0;
  padding: 1.5rem;
  background: var(--light-color);
  border-radius: 8px;
`;

const SuggestionTitle = styled.h4`
  color: var(--dark-color);
  margin-bottom: 1rem;
  font-size: 1.1rem;
`;

const SuggestionItem = styled.div`
  margin-bottom: 0.5rem;
  color: var(--gray-color);
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const NotFoundPage = () => {
  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <Container>
      <ErrorCard>
        <ErrorIcon>🔍</ErrorIcon>
        <ErrorCode>404</ErrorCode>
        <ErrorTitle>Página não encontrada</ErrorTitle>
        <ErrorMessage>
          Oops! A página que você está procurando não existe ou foi removida. 
          Mas não se preocupe, você pode encontrar o que precisa através dos links abaixo.
        </ErrorMessage>

        <SuggestionsList>
          <SuggestionTitle>O que você pode fazer:</SuggestionTitle>
          <SuggestionItem>
            🏠 Voltar para a página inicial
          </SuggestionItem>
          <SuggestionItem>
            👥 Explorar grupos de estudo disponíveis
          </SuggestionItem>
          <SuggestionItem>
            📊 Acessar seu dashboard
          </SuggestionItem>
          <SuggestionItem>
            🔍 Verificar se o endereço foi digitado corretamente
          </SuggestionItem>
        </SuggestionsList>

        <ButtonGroup>
          <HomeButton to="/">
            🏠 Página Inicial
          </HomeButton>
          <BackButton onClick={handleGoBack}>
            ← Voltar
          </BackButton>
        </ButtonGroup>
      </ErrorCard>
    </Container>
  );
};

export default NotFoundPage;