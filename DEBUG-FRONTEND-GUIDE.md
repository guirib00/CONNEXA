# Orientações para debug do frontend

## 🔍 PASSOS PARA IDENTIFICAR O PROBLEMA:

### 1. **Abra o navegador em:** `http://localhost:3002`

### 2. **Faça login com:**
   - Email: `teste.monitor@fatec.sp.gov.br`
   - Senha: `senha123`

### 3. **Após fazer login, abra as Ferramentas do Desenvolvedor:**
   - Pressione `F12` ou `Ctrl+Shift+I`
   - Vá para a aba **Console**

### 4. **Tente navegar pelas funcionalidades e observe:**

#### ✅ **O que DEVERIA acontecer após login:**
- Ser redirecionado para `/dashboard`
- Ver uma página com:
  - Cabeçalho com logo "Connexa"
  - Menu de navegação (Grupos, Notificações, Perfil)
  - Conteúdo principal com resumos e ações

#### ❌ **Possíveis problemas que podem ocorrer:**

1. **Página em branco:** 
   - ✅ Verificar console para erros JavaScript
   - ✅ Verificar Network tab para requests falhando

2. **Botões não funcionam:**
   - ✅ Verificar se há erros ao clicar
   - ✅ Verificar se as rotas estão corretas

3. **Dados não carregam:**
   - ✅ Verificar Network tab para API calls
   - ✅ Verificar se o token está sendo enviado

4. **Erro de "Cannot read property":**
   - ✅ Verificar se algum contexto não está sendo fornecido

### 5. **Teste específico para cada página:**

#### 📋 **Dashboard (`/dashboard`):**
- ✅ Deveria mostrar resumo de grupos
- ✅ Botões para criar grupo, ver grupos, etc.

#### 👥 **Grupos (`/grupos`):**
- ✅ Lista de grupos disponíveis
- ✅ Filtros de busca
- ✅ Botão "Criar Grupo"

#### 🔔 **Notificações (`/notificacoes`):**
- ✅ Lista de notificações
- ✅ Contador de não lidas

#### 👤 **Perfil (`/perfil`):**
- ✅ Dados do usuário
- ✅ Formulário de edição

### 6. **Me informe:**

**EXATAMENTE o que acontece quando você:**
1. Faz login ✅
2. Tenta ir para "Grupos" ❓
3. Tenta criar um grupo ❓
4. Clica em qualquer link/botão ❓

**E se há ERROS no console do navegador** 🔍

---

## 🚀 **STATUS ATUAL:**
- ✅ Backend funcionando 100%
- ✅ Login funcionando
- ✅ Todos os endpoints testados e OK
- ❓ Frontend: precisamos identificar o problema específico

## 📱 **URLs para testar:**
- Login: `http://localhost:3002/login`
- Dashboard: `http://localhost:3002/dashboard`
- Grupos: `http://localhost:3002/grupos`
- Criar Grupo: `http://localhost:3002/grupos/criar`
- Notificações: `http://localhost:3002/notificacoes`
- Perfil: `http://localhost:3002/perfil`