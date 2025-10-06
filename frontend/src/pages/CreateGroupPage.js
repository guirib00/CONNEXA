import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styled from 'styled-components';
import { groupAPI, handleAPIError } from '../services/api';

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
    background: radial-gradient(circle at 20% 30%, var(--primary-100) 0%, transparent 70%),
                radial-gradient(circle at 80% 70%, var(--accent-emerald-100) 0%, transparent 70%);
    opacity: 0.5;
    pointer-events: none;
  }
`;

const Header = styled.header`
  background: var(--gradient-card);
  backdrop-filter: blur(10px);
  box-shadow: var(--shadow-card);
  padding: 1rem 0;
  border-bottom: 1px solid rgba(168, 85, 247, 0.1);
  position: relative;
  z-index: 10;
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

const FormCard = styled.div`
  background: var(--gradient-card);
  padding: 2.5rem;
  border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-2xl);
  border: 1px solid rgba(168, 85, 247, 0.1);
  backdrop-filter: blur(5px);
  position: relative;
  z-index: 10;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 600;
  color: var(--dark-color);
  font-size: 1rem;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
  }

  &::placeholder {
    color: var(--gray-color);
  }
`;

const Textarea = styled.textarea`
  padding: 0.75rem;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  font-family: inherit;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
  }

  &::placeholder {
    color: var(--gray-color);
  }
`;

const Select = styled.select`
  padding: 0.75rem;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
  }
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const SubmitButton = styled.button`
  background: var(--gradient-primary);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: var(--radius-xl);
  font-size: 1rem;
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 150px;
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

  &:disabled {
    background: var(--secondary-400);
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
    
    &::before {
      display: none;
    }
  }
`;

const CancelButton = styled(Link)`
  background: transparent;
  color: var(--gray-color);
  border: 2px solid var(--border-color);
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  text-align: center;
  transition: all 0.3s ease;
  min-width: 150px;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: var(--light-color);
    border-color: var(--gray-color);
  }
`;

const ErrorMessage = styled.div`
  background: #fee;
  color: #c33;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #fcc;
  font-size: 0.9rem;
  text-align: center;
`;

const SuccessMessage = styled.div`
  background: #efe;
  color: #262;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #cfc;
  font-size: 0.9rem;
  text-align: center;
`;

const HelpText = styled.small`
  color: var(--gray-color);
  font-size: 0.9rem;
  margin-top: 0.25rem;
`;

const CreateGroupPage = () => {
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    materia: '',
    curso: '',
    tipo_encontro: 'presencial',
    disponibilidade_horario: 'flexível',
    localizacao: '',
    limite_membros: 5,
    nivel_dificuldade: 'intermediário',
    objetivos: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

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
    'Inteligência Artificial'
  ];

  const tiposEncontro = [
    { value: 'presencial', label: 'Presencial' },
    { value: 'online', label: 'Online' },
    { value: 'híbrido', label: 'Híbrido' }
  ];

  const horarios = [
    { value: 'manhã', label: 'Manhã (06:00 - 12:00)' },
    { value: 'tarde', label: 'Tarde (12:00 - 18:00)' },
    { value: 'noite', label: 'Noite (18:00 - 24:00)' },
    { value: 'flexível', label: 'Flexível' }
  ];

  const niveis = [
    { value: 'iniciante', label: 'Iniciante' },
    { value: 'intermediário', label: 'Intermediário' },
    { value: 'avançado', label: 'Avançado' }
  ];

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) : value
    }));
    // Limpa mensagens quando usuário começa a digitar
    if (error) setError('');
    if (success) setSuccess('');
  };

  const validateForm = () => {
    if (!formData.nome.trim()) {
      return 'Nome do grupo é obrigatório';
    }
    if (!formData.descricao.trim()) {
      return 'Descrição é obrigatória';
    }
    if (!formData.materia.trim()) {
      return 'Matéria é obrigatória';
    }
    if (!formData.curso) {
      return 'Curso é obrigatório';
    }
    if (!formData.objetivos.trim()) {
      return 'Objetivos do grupo são obrigatórios';
    }
    if (formData.limite_membros < 2 || formData.limite_membros > 40) {
      return 'Limite de membros deve ser entre 2 e 40';
    }
    if (formData.tipo_encontro === 'presencial' && !formData.localizacao.trim()) {
      return 'Localização é obrigatória para encontros presenciais';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      // Mapear dados para o formato esperado pelo backend
      const dadosParaBackend = {
        nome_grupo: formData.nome,
        descricao: formData.descricao,
        materia: formData.materia,
        objetivo: formData.objetivos,
        local: formData.tipo_encontro === 'híbrido' ? 'hibrido' : formData.tipo_encontro,
        endereco: formData.localizacao || '',
        limite_participantes: parseInt(formData.limite_membros) || 5
      };

      console.log('Dados enviados para backend:', JSON.stringify(dadosParaBackend, null, 2));
      const response = await groupAPI.criar(dadosParaBackend);
      console.log('Resposta do backend após criar:', response.data);
      setSuccess('Grupo criado com sucesso!');
      
      // Redireciona após 2 segundos
      setTimeout(() => {
        navigate(`/grupos/${response.data.grupo.id}`);
      }, 2000);
    } catch (err) {
      console.error('Erro completo:', err);
      console.error('Resposta do backend:', err.response?.data);
      setError(handleAPIError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container>
      <Header>
        <HeaderContent>
          <Logo to="/dashboard">Connexa</Logo>
          <BackButton to="/grupos">
            ← Voltar para Grupos
          </BackButton>
        </HeaderContent>
      </Header>

      <Main>
        <PageTitle>Criar Novo Grupo de Estudo</PageTitle>
        
        <FormCard>
          <Form onSubmit={handleSubmit}>
            {error && <ErrorMessage>{error}</ErrorMessage>}
            {success && <SuccessMessage>{success}</SuccessMessage>}
            
            <FormGroup>
              <Label htmlFor="nome">Nome do Grupo *</Label>
              <Input
                type="text"
                id="nome"
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                placeholder="Ex: Grupo de Cálculo I"
                required
                disabled={isLoading}
              />
              <HelpText>Escolha um nome claro e descritivo para seu grupo</HelpText>
            </FormGroup>

            <FormGroup>
              <Label htmlFor="descricao">Descrição *</Label>
              <Textarea
                id="descricao"
                name="descricao"
                value={formData.descricao}
                onChange={handleChange}
                placeholder="Descreva os objetivos e dinâmica do grupo..."
                required
                disabled={isLoading}
              />
              <HelpText>Explique o que vocês vão estudar e como será a dinâmica</HelpText>
            </FormGroup>

            <FormRow>
              <FormGroup>
                <Label htmlFor="materia">Matéria/Disciplina *</Label>
                <Input
                  type="text"
                  id="materia"
                  name="materia"
                  value={formData.materia}
                  onChange={handleChange}
                  placeholder="Ex: Cálculo I, História do Brasil..."
                  required
                  disabled={isLoading}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="curso">Curso *</Label>
                <Select
                  id="curso"
                  name="curso"
                  value={formData.curso}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                >
                  <option value="">Selecione o curso</option>
                  {cursos.map(curso => (
                    <option key={curso} value={curso}>{curso}</option>
                  ))}
                </Select>
              </FormGroup>
            </FormRow>

            <FormRow>
              <FormGroup>
                <Label htmlFor="tipo_encontro">Tipo de Encontro</Label>
                <Select
                  id="tipo_encontro"
                  name="tipo_encontro"
                  value={formData.tipo_encontro}
                  onChange={handleChange}
                  disabled={isLoading}
                >
                  {tiposEncontro.map(tipo => (
                    <option key={tipo.value} value={tipo.value}>
                      {tipo.label}
                    </option>
                  ))}
                </Select>
              </FormGroup>

              <FormGroup>
                <Label htmlFor="disponibilidade_horario">Horário Preferido</Label>
                <Select
                  id="disponibilidade_horario"
                  name="disponibilidade_horario"
                  value={formData.disponibilidade_horario}
                  onChange={handleChange}
                  disabled={isLoading}
                >
                  {horarios.map(horario => (
                    <option key={horario.value} value={horario.value}>
                      {horario.label}
                    </option>
                  ))}
                </Select>
              </FormGroup>
            </FormRow>

            {formData.tipo_encontro !== 'online' && (
              <FormGroup>
                <Label htmlFor="localizacao">
                  Localização {formData.tipo_encontro === 'presencial' ? '*' : ''}
                </Label>
                <Input
                  type="text"
                  id="localizacao"
                  name="localizacao"
                  value={formData.localizacao}
                  onChange={handleChange}
                  placeholder="Ex: Biblioteca Central, Sala 201..."
                  required={formData.tipo_encontro === 'presencial'}
                  disabled={isLoading}
                />
              </FormGroup>
            )}

            <FormRow>
              <FormGroup>
                <Label htmlFor="limite_membros">Limite de Membros</Label>
                <Input
                  type="number"
                  id="limite_membros"
                  name="limite_membros"
                  value={formData.limite_membros}
                  onChange={handleChange}
                  min="2"
                  max="20"
                  disabled={isLoading}
                />
                <HelpText>Entre 2 e 20 membros</HelpText>
              </FormGroup>

              <FormGroup>
                <Label htmlFor="nivel_dificuldade">Nível de Dificuldade</Label>
                <Select
                  id="nivel_dificuldade"
                  name="nivel_dificuldade"
                  value={formData.nivel_dificuldade}
                  onChange={handleChange}
                  disabled={isLoading}
                >
                  {niveis.map(nivel => (
                    <option key={nivel.value} value={nivel.value}>
                      {nivel.label}
                    </option>
                  ))}
                </Select>
              </FormGroup>
            </FormRow>

            <FormGroup>
              <Label htmlFor="objetivos">Objetivos do Grupo</Label>
              <Textarea
                id="objetivos"
                name="objetivos"
                value={formData.objetivos}
                onChange={handleChange}
                placeholder="Ex: Preparar para a prova final, resolver exercícios, tirar dúvidas..."
                disabled={isLoading}
              />
              <HelpText>Descreva os objetivos específicos do grupo (opcional)</HelpText>
            </FormGroup>

            <ButtonGroup>
              <CancelButton to="/grupos">
                Cancelar
              </CancelButton>
              <SubmitButton type="submit" disabled={isLoading}>
                {isLoading ? 'Criando...' : 'Criar Grupo'}
              </SubmitButton>
            </ButtonGroup>
          </Form>
        </FormCard>
      </Main>
    </Container>
  );
};

export default CreateGroupPage;