import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import styled from 'styled-components';
import { api } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Container = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
`;

const VerificationCard = styled.div`
  background: white;
  padding: 3rem;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 500px;
  margin: 1rem;
  text-align: center;
`;

const Icon = styled.div`
  font-size: 4rem;
  margin-bottom: 1.5rem;
`;

const Title = styled.h2`
  color: var(--dark-color);
  margin-bottom: 1rem;
  font-size: 1.8rem;
  font-weight: 600;
`;

const Message = styled.p`
  color: var(--gray-color);
  line-height: 1.6;
  margin-bottom: 2rem;
  font-size: 1.1rem;
`;

const Button = styled(Link)`
  display: inline-block;
  background: var(--primary-color);
  color: white;
  text-decoration: none;
  padding: 0.75rem 2rem;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s ease;

  &:hover {
    background: var(--primary-dark);
    transform: translateY(-1px);
  }
`;

const ErrorMessage = styled.div`
  background: #fee;
  color: #c33;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #fcc;
  margin-bottom: 2rem;
`;

const VerifyEmailPage = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    verifyEmail();
  }, [token]);

  const verifyEmail = async () => {
    try {
      await api.post(`/auth/verify-email/${token}`);
      setStatus('success');
      setMessage('Email verificado com sucesso! Sua conta foi ativada.');
    } catch (error) {
      setStatus('error');
      setMessage(
        error.response?.data?.message || 
        'Erro ao verificar email. O link pode ter expirado ou ser inválido.'
      );
    }
  };

  if (status === 'loading') {
    return <LoadingSpinner text="Verificando email..." fullScreen />;
  }

  return (
    <Container>
      <VerificationCard>
        {status === 'success' ? (
          <>
            <Icon>✅</Icon>
            <Title>Email Verificado!</Title>
            <Message>{message}</Message>
            <Button to="/login">Fazer Login</Button>
          </>
        ) : (
          <>
            <Icon>❌</Icon>
            <Title>Erro na Verificação</Title>
            <ErrorMessage>{message}</ErrorMessage>
            <Message>
              Se o link expirou, você pode solicitar um novo email de verificação 
              ao tentar fazer login.
            </Message>
            <Button to="/login">Ir para Login</Button>
          </>
        )}
      </VerificationCard>
    </Container>
  );
};

export default VerifyEmailPage;