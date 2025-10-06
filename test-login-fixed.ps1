# Teste do login corrigido
Write-Host "======================================="
Write-Host "TESTE DO LOGIN CORRIGIDO"
Write-Host "======================================="

$baseUrl = "http://localhost:3001/api"

# Teste 1: Login com dados corretos em formato JSON
Write-Host "1. Testando login com JSON correto..."
$loginData = @{
    email = "teste.monitor@fatec.sp.gov.br"
    password = "senha123"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method POST -Body $loginData -ContentType "application/json"
    $data = $response.Content | ConvertFrom-Json
    Write-Host "   ✅ Login OK - Token recebido" -ForegroundColor Green
    Write-Host "   👤 Usuario: $($data.usuario.nome)" -ForegroundColor Cyan
} catch {
    $errorContent = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
    if ($errorContent.error) {
        Write-Host "   ❌ Erro: $($errorContent.error)" -ForegroundColor Red
    } else {
        Write-Host "   ❌ Erro: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Teste 2: Verificar se o cadastro anterior foi feito corretamente
Write-Host "2. Testando cadastro novamente para confirmar..."
$cadastroData = @{
    nome = "Teste Monitor Corrigido"
    email = "teste.corrigido@fatec.sp.gov.br"
    curso = "ADS"
    semestre = "4º"
    password = "senha123"
    materias = @("Programação Web")
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/cadastro" -Method POST -Body $cadastroData -ContentType "application/json"
    $data = $response.Content | ConvertFrom-Json
    Write-Host "   ✅ Cadastro OK" -ForegroundColor Green
    Write-Host "   👤 Usuario: $($data.usuario.nome)" -ForegroundColor Cyan
} catch {
    $errorContent = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
    if ($errorContent.error -like "*já existe*") {
        Write-Host "   ✅ Validação funcionando - Email já existe" -ForegroundColor Green
    } else {
        Write-Host "   ❌ Erro: $($errorContent.error)" -ForegroundColor Red
    }
}

# Teste 3: Login com o usuário recém criado
Write-Host "3. Testando login com usuário novo..."
$loginData2 = @{
    email = "teste.corrigido@fatec.sp.gov.br"
    password = "senha123"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method POST -Body $loginData2 -ContentType "application/json"
    $data = $response.Content | ConvertFrom-Json
    Write-Host "   ✅ Login OK - Token recebido" -ForegroundColor Green
    Write-Host "   👤 Usuario: $($data.usuario.nome)" -ForegroundColor Cyan
} catch {
    $errorContent = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
    if ($errorContent.error) {
        Write-Host "   ❌ Erro: $($errorContent.error)" -ForegroundColor Red
    } else {
        Write-Host "   ❌ Erro: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "======================================="
Write-Host "TESTE CONCLUÍDO"
Write-Host "======================================="