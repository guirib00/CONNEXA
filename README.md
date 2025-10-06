# 🎓 Connexa - Plataforma de Grupos de Estudo Universitários

Uma plataforma web moderna para conectar alunos universitários através de grupos de estudo estruturados e organizados.

## 📋 Sobre o Projeto

**Connexa** é uma solução inovadora para o problema comum de alunos universitários que têm dificuldade em encontrar colegas para formar grupos de estudo. Nossa plataforma substitui métodos desorganizados (grupos de WhatsApp, murais físicos) por um sistema estruturado e eficiente.

### 🎯 Características Principais

- **Sistema de Usuários**: Cadastro com validação de email institucional
- **Grupos de Estudo**: Criação, busca e participação em grupos
- **Filtros Inteligentes**: Busca por matéria, objetivo e local
- **Sistema de Solicitações**: Entrada em grupos mediante aprovação
- **Notificações em Tempo Real**: WebSockets para comunicação instantânea
- **Design Responsivo**: Interface adaptável para todos os dispositivos
- **Sistema de Recomendações**: Sugestões personalizadas de grupos

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **SQLite** - Banco de dados
- **Socket.IO** - Comunicação em tempo real
- **JWT** - Autenticação
- **bcryptjs** - Criptografia de senhas

### Frontend  
- **React.js** - Biblioteca de interface
- **React Router** - Roteamento
- **Styled Components** - Estilização
- **Axios** - Cliente HTTP
- **Socket.IO Client** - WebSocket client
- **React Hook Form** - Gerenciamento de formulários

## 📁 Estrutura do Projeto

```
CONNEXA/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Controladores da API
│   │   ├── models/         # Modelos de dados
│   │   ├── routes/         # Rotas da API
│   │   ├── middleware/     # Middlewares
│   │   ├── services/       # Serviços de negócio
│   │   ├── database/       # Configuração do banco
│   │   └── server.js       # Arquivo principal
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Componentes React
│   │   ├── pages/         # Páginas da aplicação
│   │   ├── services/      # Serviços de API
│   │   ├── contexts/      # Contextos React
│   │   ├── hooks/         # Hooks customizados
│   │   └── styles/        # Estilos globais
│   └── package.json
└── README.md
```

## 🚀 Como Executar

### Pré-requisitos
- Node.js 16+ instalado
- npm ou yarn

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd CONNEXA
```

### 2. Configure o Backend
```bash
cd backend
npm install
cp .env.example .env
# Edite o arquivo .env com suas configurações
npm run migrate  # Cria as tabelas do banco
npm run dev      # Inicia o servidor em modo desenvolvimento
```

### 3. Configure o Frontend
```bash
cd ../frontend
npm install
npm start        # Inicia a aplicação React
```

### 4. Acesse a aplicação
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api

## 📊 Funcionalidades Implementadas

### ✅ Core Features
- [x] Sistema de cadastro e login
- [x] Validação de email institucional
- [x] Criação de grupos de estudo
- [x] Busca e filtros de grupos
- [x] Sistema de solicitações
- [x] Notificações em tempo real
- [x] Interface responsiva

### 🔄 Em Desenvolvimento
- [ ] Chat interno dos grupos
- [ ] Compartilhamento de arquivos
- [ ] Sistema de chamadas de vídeo
- [ ] Agendamento de encontros
- [ ] Forms de questões de provas

## 🔒 Regras de Negócio

- **Email Institucional**: Apenas emails de universidades cadastradas
- **Senha Segura**: Mínimo 8 caracteres com complexidade
- **Aprovação de Entrada**: Usuários precisam de aprovação para entrar em grupos
- **Limite de Participantes**: Máximo 40 alunos por grupo
- **Validação de Conteúdo**: Filtro de nomes ofensivos

## 🧪 Testes

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

## 📝 API Endpoints

### Autenticação
- `POST /api/auth/register` - Cadastro de usuário
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Renovar token

### Usuários
- `GET /api/users/profile` - Perfil do usuário
- `PUT /api/users/profile` - Atualizar perfil

### Grupos
- `POST /api/grupos/cadastro` - Criar grupo
- `GET /api/grupos/buscar` - Buscar grupos
- `POST /api/grupos/:id/solicitar-entrada` - Solicitar entrada
- `GET /api/grupos/:id` - Detalhes do grupo

### Notificações
- `GET /api/notificacoes` - Listar notificações
- `PUT /api/notificacoes/:id/lida` - Marcar como lida

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.

## 👥 Equipe

- **Desenvolvimento Full Stack**: Equipe Connexa
- **Design UX/UI**: Equipe Connexa
- **Gestão de Projeto**: Equipe Connexa

## 📞 Contato

Para dúvidas, sugestões ou suporte:
- Email: contato@connexa.edu.br
- LinkedIn: [Connexa](https://linkedin.com/company/connexa)

---

**Connexa** - Conectando estudantes, construindo conhecimento! 🎓✨