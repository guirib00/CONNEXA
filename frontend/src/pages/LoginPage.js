import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';

const Container = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: var(--gradient-hero);
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 20% 80%, var(--primary-600) 0%, transparent 50%),
                radial-gradient(circle at 80% 20%, var(--accent-blue-500) 0%, transparent 50%),
                radial-gradient(circle at 40% 40%, var(--accent-cyan-500) 0%, transparent 50%);
    opacity: 0.1;
    pointer-events: none;
  }
`;

const LoginCard = styled.div`
  background: var(--gradient-card);
  padding: 2.5rem;
  border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-2xl);
  width: 100%;
  max-width: 420px;
  margin: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  position: relative;
  z-index: 10;
`;

const Title = styled.h2`
  text-align: center;
  margin-bottom: 2rem;
  color: var(--text-primary);
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-bold);
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: var(--font-weight-medium);
  color: var(--text-primary);
  font-size: var(--font-size-sm);
`;

const Input = styled.input`
  padding: var(--spacing-3);
  border: 2px solid var(--border-light);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-base);
  color: var(--text-primary);
  background-color: var(--background-white);
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: var(--border-primary);
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }

  &::placeholder {
    color: var(--text-tertiary);
  }

  &:hover {
    border-color: var(--border-medium);
  }
`;

const Button = styled.button`
  background: var(--gradient-primary);
  color: var(--text-white);
  border: none;
  padding: var(--spacing-4);
  border-radius: var(--radius-xl);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: var(--spacing-2);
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

  &:active {
    transform: translateY(0);
    box-shadow: var(--shadow-primary);
  }

  &:disabled {
    background: var(--secondary-400);
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const ErrorMessage = styled.div`
  background: var(--error-50);
  color: var(--text-error);
  padding: var(--spacing-3);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-error);
  font-size: var(--font-size-sm);
  text-align: center;
  font-weight: var(--font-weight-medium);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  animation: slideIn 0.3s ease-out;

  &::before {
    content: '⚠️';
    font-size: 1rem;
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const Footer = styled.div`
  text-align: center;
  margin-top: var(--spacing-6);
  color: var(--text-secondary);

  a {
    color: var(--primary-600);
    text-decoration: none;
    font-weight: var(--font-weight-medium);
    transition: color 0.2s ease;

    &:hover {
      color: var(--primary-700);
      text-decoration: underline;
    }

    &:focus {
      color: var(--primary-700);
      outline: 2px solid var(--primary-500);
      outline-offset: 2px;
      border-radius: var(--radius-sm);
    }
  }
`;

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Limpa erro quando usuário começa a digitar
    if (error) {
      setError('');
    }
  };

  const validateForm = () => {
    if (!formData.email.trim()) {
      return 'Email é obrigatório';
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      return 'Formato de email inválido';
    }

    if (!formData.password) {
      return 'Senha é obrigatória';
    }

    if (formData.password.length < 6) {
      return 'Senha deve ter pelo menos 6 caracteres';
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar formulário antes de enviar
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await login(formData.email.trim(), formData.password);
    } catch (err) {
      setError(err.message || 'Erro ao fazer login. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container>
      <LoginCard>
        <Title>Entrar no Connexa</Title>
        
        <Form onSubmit={handleSubmit}>
          {error && (
            <ErrorMessage>
              <strong>❌ Erro no Login:</strong><br />
              {error}
            </ErrorMessage>
          )}
          
          <FormGroup>
            <Label htmlFor="email">Email</Label>
            <Input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Seu email"
              required
              disabled={isLoading}
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="password">Senha</Label>
            <Input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Sua senha"
              required
              disabled={isLoading}
            />
          </FormGroup>

          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Entrando...' : 'Entrar'}
          </Button>
        </Form>

        <Footer>
          <p>
            Não tem uma conta? <Link to="/cadastro">Criar conta</Link>
          </p>
          {/* TODO: Implementar funcionalidade de recuperação de senha */}
          {/* <p>
            <Link to="/forgot-password">Esqueceu sua senha?</Link>
          </p> */}
        </Footer>
      </LoginCard>
    </Container>
  );
};

export default LoginPage;