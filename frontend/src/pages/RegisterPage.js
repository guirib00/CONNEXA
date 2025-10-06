import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';

const Container = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, var(--primary-500) 0%, var(--primary-700) 100%);
`;

const RegisterCard = styled.div`
  background: var(--background-white);
  padding: 2rem;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  width: 100%;
  max-width: 450px;
  margin: 1rem;
  border: 1px solid var(--border-light);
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

const Select = styled.select`
  padding: var(--spacing-3);
  border: 2px solid var(--border-light);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-base);
  color: var(--text-primary);
  background: var(--background-white);
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: var(--border-primary);
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }

  &:hover {
    border-color: var(--border-medium);
  }
`;

const Button = styled.button`
  background: var(--primary-500);
  color: var(--text-white);
  border: none;
  padding: var(--spacing-3);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: var(--spacing-2);
  box-shadow: var(--shadow-sm);

  &:hover {
    background: var(--primary-600);
    transform: translateY(-1px);
    box-shadow: var(--shadow-md);
  }

  &:active {
    background: var(--primary-700);
    transform: translateY(0);
    box-shadow: var(--shadow-sm);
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

const SuccessMessage = styled.div`
  background: var(--success-50);
  color: var(--text-success);
  padding: var(--spacing-3);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-success);
  font-size: var(--font-size-sm);
  text-align: center;
  font-weight: var(--font-weight-medium);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  animation: slideIn 0.3s ease-out;

  &::before {
    content: '✅';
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
  }
`;

const PasswordRequirements = styled.div`
  font-size: 0.8rem;
  color: var(--text-tertiary);
  margin-top: 0.25rem;
  
  ul {
    margin: 0.5rem 0;
    padding-left: 1rem;
  }
  
  li {
    margin: 0.25rem 0;
  }
`;

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    password: '',
    confirmPassword: '',
    curso: '',
    semestre: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();

  const cursos = [
    'Análise e Desenvolvimento de Sistemas',
    'Desenvolvimento de Software Multiplataforma',
    'Gestão da Tecnologia da Informação',
    'Sistemas de Informação',
    'Ciência da Computação',
    'Engenharia de Software',
    'Redes de Computadores',
    'Banco de Dados',
    'Segurança da Informação',
    'Inteligência Artificial',
    'Outro'
  ];

  const semestres = ['1º', '2º', '3º', '4º', '5º', '6º', '7º', '8º'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Limpa mensagens quando usuário começa a digitar
    if (error) setError('');
    if (success) setSuccess('');
  };

  const validateForm = () => {
    // Validar nome
    if (!formData.nome.trim()) {
      return 'Nome é obrigatório';
    }
    if (formData.nome.trim().length < 2) {
      return 'Nome deve ter pelo menos 2 caracteres';
    }
    if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(formData.nome.trim())) {
      return 'Nome deve conter apenas letras e espaços';
    }

    // Validar email
    if (!formData.email.trim()) {
      return 'Email é obrigatório';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      return 'Formato de email inválido';
    }

    // Validar senha
    if (!formData.password) {
      return 'Senha é obrigatória';
    }
    if (formData.password.length < 6) {
      return 'Senha deve ter pelo menos 6 caracteres';
    }

    // Confirmar senha
    if (!formData.confirmPassword) {
      return 'Confirmação de senha é obrigatória';
    }
    if (formData.password !== formData.confirmPassword) {
      return 'As senhas não coincidem. Digite novamente.';
    }

    // Validar curso e semestre
    if (!formData.curso) {
      return 'Curso é obrigatório';
    }
    if (!formData.semestre) {
      return 'Semestre é obrigatório';
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('🔄 RegisterPage: handleSubmit iniciado');
    
    const validationError = validateForm();
    if (validationError) {
      console.log('❌ Erro de validação:', validationError);
      setError(validationError);
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('📤 Enviando dados para register:', formData);
      await register(formData);
      
      console.log('✅ Cadastro realizado com sucesso');
      setSuccess('Conta criada com sucesso! Verifique seu email para ativar sua conta.');
      setFormData({
        nome: '',
        email: '',
        password: '',
        confirmPassword: '',
        curso: '',
        semestre: ''
      });
    } catch (err) {
      console.log('❌ Erro capturado no handleSubmit:', err);
      console.log('❌ Mensagem do erro:', err.message);
      const errorMsg = err.message || 'Erro ao criar conta. Tente novamente.';
      setError(errorMsg);
      console.log('❌ Error state definido como:', errorMsg);
    } finally {
      setIsLoading(false);
      console.log('🔄 RegisterPage: handleSubmit finalizado');
    }
  };

  return (
    <Container>
      <RegisterCard>
        <Title>Criar Conta no Connexa</Title>
        
        <Form onSubmit={handleSubmit}>
          {error && (
            <ErrorMessage>
              <strong>❌ Erro no Cadastro:</strong><br />
              {error}
            </ErrorMessage>
          )}
          {success && (
            <SuccessMessage>
              <strong>✅ Sucesso:</strong><br />
              {success}
            </SuccessMessage>
          )}
          
          <FormGroup>
            <Label htmlFor="nome">Nome Completo</Label>
            <Input
              type="text"
              id="nome"
              name="nome"
              value={formData.nome}
              onChange={handleChange}
              placeholder="Seu nome completo"
              required
              disabled={isLoading}
            />
          </FormGroup>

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
            <Label htmlFor="curso">Curso</Label>
            <Select
              id="curso"
              name="curso"
              value={formData.curso}
              onChange={handleChange}
              required
              disabled={isLoading}
            >
              <option value="">Selecione seu curso</option>
              {cursos.map(curso => (
                <option key={curso} value={curso}>{curso}</option>
              ))}
            </Select>
          </FormGroup>

          <FormGroup>
            <Label htmlFor="semestre">Semestre</Label>
            <Select
              id="semestre"
              name="semestre"
              value={formData.semestre}
              onChange={handleChange}
              required
              disabled={isLoading}
            >
              <option value="">Selecione seu semestre</option>
              {semestres.map(semestre => (
                <option key={semestre} value={semestre}>{semestre}</option>
              ))}
            </Select>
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
            <PasswordRequirements>
              <strong>Requisitos da senha:</strong>
              <ul>
                <li>Mínimo de 6 caracteres</li>
                <li>Recomendado: números, letras maiúsculas e minúsculas</li>
              </ul>
            </PasswordRequirements>
          </FormGroup>

          <FormGroup>
            <Label htmlFor="confirmPassword">Confirmar Senha</Label>
            <Input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirme sua senha"
              required
              disabled={isLoading}
            />
          </FormGroup>

          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Criando conta...' : 'Criar Conta'}
          </Button>
        </Form>

        <Footer>
          <p>
            Já tem uma conta? <Link to="/login">Fazer login</Link>
          </p>
        </Footer>
      </RegisterCard>
    </Container>
  );
};

export default RegisterPage;