# Teste das funcionalidades após login
Write-Host "========================================"
Write-Host "TESTE DAS FUNCIONALIDADES PÓS LOGIN"
Write-Host "========================================"

$baseUrl = "http://localhost:3001/api"

# Primeiro, fazer login para obter token
Write-Host "1. Fazendo login para obter token..."
$loginData = @{
    email = "teste.monitor@fatec.sp.gov.br"
    password = "senha123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method POST -Body $loginData -ContentType "application/json"
    $loginResult = $loginResponse.Content | ConvertFrom-Json
    $token = $loginResult.token
    $headers = @{ "Authorization" = "Bearer $token" }
    
    Write-Host "   ✅ Login OK - Token obtido" -ForegroundColor Green
    Write-Host "   Usuario: $($loginResult.usuario.nome)" -ForegroundColor Cyan
    
    # Teste 2: Buscar grupos
    Write-Host "`n2. Testando busca de grupos..."
    try {
        $gruposResponse = Invoke-WebRequest -Uri "$baseUrl/grupos/buscar" -Headers $headers
        $grupos = $gruposResponse.Content | ConvertFrom-Json
        Write-Host "   ✅ Busca de grupos OK - Encontrados: $($grupos.Count) grupos" -ForegroundColor Green
    } catch {
        $error = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
        $errorMsg = if ($error.error) { $error.error } else { $_.Exception.Message }
        Write-Host "   Erro na busca: $errorMsg" -ForegroundColor Red
    }
    
    # Teste 3: Obter grupos do usuário
    Write-Host "`n3. Testando grupos do usuário..."
    try {
        $meusGruposResponse = Invoke-WebRequest -Uri "$baseUrl/users/grupos" -Headers $headers
        $meusGrupos = $meusGruposResponse.Content | ConvertFrom-Json
        Write-Host "   ✅ Meus grupos OK - Participando de: $($meusGrupos.Count) grupos" -ForegroundColor Green
    } catch {
        $error = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
        Write-Host "   ❌ Erro nos meus grupos: $($error.error ?? $_.Exception.Message)" -ForegroundColor Red
    }
    
    # Teste 4: Criar grupo
    Write-Host "`n4. Testando criação de grupo..."
    $novoGrupo = @{
        nome_grupo = "Grupo Teste Funcionalidades"
        descricao = "Teste das funcionalidades do sistema"
        materia = "Programação Web"
        objetivo = "estudo"
        local = "online"
        limite_participantes = 8
    } | ConvertTo-Json
    
    try {
        $criarGrupoResponse = Invoke-WebRequest -Uri "$baseUrl/grupos/cadastro" -Method POST -Body $novoGrupo -ContentType "application/json" -Headers $headers
        $grupoCreated = $criarGrupoResponse.Content | ConvertFrom-Json
        Write-Host "   ✅ Criação de grupo OK - ID: $($grupoCreated.grupo.id)" -ForegroundColor Green
        
        # Salvar ID do grupo para testes seguintes
        $grupoId = $grupoCreated.grupo.id
        
        # Teste 5: Detalhes do grupo
        Write-Host "`n5. Testando detalhes do grupo..."
        try {
            $detalhesResponse = Invoke-WebRequest -Uri "$baseUrl/grupos/$grupoId" -Headers $headers
            $detalhes = $detalhesResponse.Content | ConvertFrom-Json
            Write-Host "   ✅ Detalhes do grupo OK - Nome: $($detalhes.nome_grupo)" -ForegroundColor Green
        } catch {
            $error = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
            Write-Host "   ❌ Erro nos detalhes: $($error.error ?? $_.Exception.Message)" -ForegroundColor Red
        }
        
    } catch {
        $error = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
        Write-Host "   ❌ Erro na criação: $($error.error ?? $_.Exception.Message)" -ForegroundColor Red
    }
    
    # Teste 6: Notificações
    Write-Host "`n6. Testando notificações..."
    try {
        $notifResponse = Invoke-WebRequest -Uri "$baseUrl/notificacoes" -Headers $headers
        $notificacoes = $notifResponse.Content | ConvertFrom-Json
        Write-Host "   ✅ Notificações OK - Total: $($notificacoes.Count)" -ForegroundColor Green
    } catch {
        $error = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
        Write-Host "   ❌ Erro nas notificações: $($error.error ?? $_.Exception.Message)" -ForegroundColor Red
    }
    
    # Teste 7: Perfil do usuário
    Write-Host "`n7. Testando perfil do usuário..."
    try {
        $perfilResponse = Invoke-WebRequest -Uri "$baseUrl/users/perfil" -Headers $headers
        $perfil = $perfilResponse.Content | ConvertFrom-Json
        Write-Host "   ✅ Perfil OK - Nome: $($perfil.nome)" -ForegroundColor Green
    } catch {
        $error = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
        Write-Host "   ❌ Erro no perfil: $($error.error ?? $_.Exception.Message)" -ForegroundColor Red
    }
    
} catch {
    $error = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
    Write-Host "   ❌ Erro no login: $($error.error ?? $_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n========================================"
Write-Host "RESUMO DOS TESTES"
Write-Host "========================================"
Write-Host "Se algum teste falhou, vamos investigar cada endpoint específico."
Write-Host "========================================"