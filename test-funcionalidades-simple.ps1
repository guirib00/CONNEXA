# Teste simples das funcionalidades
Write-Host "========================================"
Write-Host "TESTE DAS FUNCIONALIDADES"
Write-Host "========================================"

$baseUrl = "http://localhost:3001/api"

# Login para obter token
$loginData = @{
    email = "teste.monitor@fatec.sp.gov.br"
    password = "senha123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method POST -Body $loginData -ContentType "application/json"
    $loginResult = $loginResponse.Content | ConvertFrom-Json
    $token = $loginResult.token
    $headers = @{ "Authorization" = "Bearer $token" }
    
    Write-Host "1. Login: OK" -ForegroundColor Green
    
    # Buscar grupos
    try {
        $gruposResponse = Invoke-WebRequest -Uri "$baseUrl/grupos/buscar" -Headers $headers
        Write-Host "2. Buscar grupos: OK" -ForegroundColor Green
    } catch {
        Write-Host "2. Buscar grupos: ERRO" -ForegroundColor Red
        Write-Host "   $($_.Exception.Message)"
    }
    
    # Meus grupos
    try {
        $meusGruposResponse = Invoke-WebRequest -Uri "$baseUrl/users/grupos" -Headers $headers
        Write-Host "3. Meus grupos: OK" -ForegroundColor Green
    } catch {
        Write-Host "3. Meus grupos: ERRO" -ForegroundColor Red
        Write-Host "   $($_.Exception.Message)"
    }
    
    # Criar grupo
    $novoGrupo = @{
        nome_grupo = "Teste Grupo"
        descricao = "Teste"
        materia = "Web"
        objetivo = "estudo"
        local = "online"
        limite_participantes = 5
    } | ConvertTo-Json
    
    try {
        $criarResponse = Invoke-WebRequest -Uri "$baseUrl/grupos/cadastro" -Method POST -Body $novoGrupo -ContentType "application/json" -Headers $headers
        Write-Host "4. Criar grupo: OK" -ForegroundColor Green
    } catch {
        Write-Host "4. Criar grupo: ERRO" -ForegroundColor Red
        Write-Host "   $($_.Exception.Message)"
    }
    
    # Notificacoes
    try {
        $notifResponse = Invoke-WebRequest -Uri "$baseUrl/notificacoes" -Headers $headers
        Write-Host "5. Notificacoes: OK" -ForegroundColor Green
    } catch {
        Write-Host "5. Notificacoes: ERRO" -ForegroundColor Red
        Write-Host "   $($_.Exception.Message)"
    }
    
} catch {
    Write-Host "Login falhou: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "========================================"