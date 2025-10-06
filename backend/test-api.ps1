# Script de teste da API Connexa
Write-Host "🧪 Iniciando testes da API Connexa" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green

$baseUrl = "http://localhost:3001/api"

# Teste 1: Health Check
Write-Host "1️⃣ Testando Health Check..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/health" -Method Get
    Write-Host "✅ Health Check OK: $($response.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro no Health Check: $($_.Exception.Message)" -ForegroundColor Red
}

# Teste 2: Registro de usuário
Write-Host "`n2️⃣ Testando Registro de Usuário..." -ForegroundColor Yellow
$userData = @{
    nome = "João da Silva Teste"
    email = "joao.teste@fatec.sp.gov.br"
    curso = "Análise e Desenvolvimento de Sistemas"
    semestre = "4º Semestre"
    password = "senha123"
    materias = @("Programação Web", "Banco de Dados", "Engenharia de Software")
} | ConvertTo-Json

try {
    $headers = @{
        "Content-Type" = "application/json"
    }
    $response = Invoke-RestMethod -Uri "$baseUrl/auth/cadastro" -Method Post -Body $userData -Headers $headers
    Write-Host "✅ Registro OK: $($response.message)" -ForegroundColor Green
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    if ($errorResponse.error -eq "Este email já está cadastrado") {
        Write-Host "⚠️  Email já cadastrado (esperado se já testado antes)" -ForegroundColor Yellow
    } else {
        Write-Host "❌ Erro no registro: $($errorResponse.error)" -ForegroundColor Red
    }
}

# Teste 3: Login
Write-Host "`n3️⃣ Testando Login..." -ForegroundColor Yellow
$loginData = @{
    email = "joao.teste@fatec.sp.gov.br"
    password = "senha123"
} | ConvertTo-Json

try {
    $headers = @{
        "Content-Type" = "application/json"
    }
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $loginData -Headers $headers
    $token = $loginResponse.token
    Write-Host "✅ Login OK: Token recebido" -ForegroundColor Green
    
    # Teste 4: Verificar Token
    Write-Host "`n4️⃣ Testando Verificação de Token..." -ForegroundColor Yellow
    $authHeaders = @{
        "Content-Type" = "application/json"
        "Authorization" = "Bearer $token"
    }
    $tokenResponse = Invoke-RestMethod -Uri "$baseUrl/auth/verificar-token" -Method Get -Headers $authHeaders
    Write-Host "✅ Token válido: $($tokenResponse.usuario.nome)" -ForegroundColor Green
    
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    Write-Host "❌ Erro no login: $($errorResponse.error)" -ForegroundColor Red
}

# Teste 5: Listar grupos (requer autenticação)
Write-Host "`n5️⃣ Testando Busca de Grupos..." -ForegroundColor Yellow
try {
    if ($token) {
        $authHeaders = @{
            "Authorization" = "Bearer $token"
        }
        $groupsResponse = Invoke-RestMethod -Uri "$baseUrl/grupos/buscar" -Method Get -Headers $authHeaders
        Write-Host "✅ Busca de grupos OK: $($groupsResponse.grupos.Count) grupos encontrados" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Token não disponível para buscar grupos" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Erro ao buscar grupos: $($_.Exception.Message)" -ForegroundColor Red
}

# Teste 6: Criar grupo (com token se disponível)
if ($token) {
    Write-Host "`n6️⃣ Testando Criação de Grupo..." -ForegroundColor Yellow
    $groupData = @{
        nome_grupo = "Grupo de Estudo - Programação Web"
        descricao = "Grupo para estudar desenvolvimento web com React e Node.js"
        materia = "Programação Web"
        objetivo = "projeto"
        local = "online"
        limite_participantes = 15
    } | ConvertTo-Json
    
    try {
        $createGroupResponse = Invoke-RestMethod -Uri "$baseUrl/grupos/cadastro" -Method Post -Body $groupData -Headers $authHeaders
        Write-Host "✅ Grupo criado: $($createGroupResponse.message)" -ForegroundColor Green
    } catch {
        $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
        Write-Host "❌ Erro ao criar grupo: $($errorResponse.error)" -ForegroundColor Red
    }
}

# Teste 7: Notificações
Write-Host "`n7️⃣ Testando Notificações..." -ForegroundColor Yellow
try {
    if ($token) {
        $notifResponse = Invoke-RestMethod -Uri "$baseUrl/notificacoes" -Method Get -Headers $authHeaders
        Write-Host "✅ Notificações carregadas: $($notifResponse.notificacoes.Count) notificações" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Token não disponível para teste de notificações" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Erro ao carregar notificações: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 Testes concluídos!" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green