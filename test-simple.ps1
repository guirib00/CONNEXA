# Teste das melhorias do backend
$ErrorActionPreference = "Continue"
$baseUrl = "http://localhost:3001/api"

Write-Host "======================================"
Write-Host "TESTE DAS MELHORIAS DO BACKEND"
Write-Host "======================================"

# Função para requisições
function Test-Endpoint {
    param($Uri, $Method = "GET", $Body = $null)
    try {
        $params = @{
            Uri = $Uri
            Method = $Method
            TimeoutSec = 30
        }
        if ($Body) {
            $params.Body = $Body
            $params.ContentType = "application/json"
        }
        return Invoke-RestMethod @params
    }
    catch {
        return @{ error = $_.Exception.Message }
    }
}

# 1. Teste do endpoint de monitoramento
Write-Host "1. Testando endpoint de monitoramento..."
$result = Test-Endpoint -Uri "$baseUrl/monitoring/json-errors"
if ($result.error) {
    Write-Host "   Erro: $($result.error)" -ForegroundColor Red
} else {
    Write-Host "   OK - Total erros: $($result.total)" -ForegroundColor Green
}

# 2. Teste rate limiting
Write-Host "2. Testando rate limiting..."
for ($i = 1; $i -le 15; $i++) {
    $result = Test-Endpoint -Uri "$baseUrl/monitoring/json-errors"
    if ($result.error -like "*rate limit*") {
        Write-Host "   Rate limit ativado na requisicao $i" -ForegroundColor Yellow
        break
    }
    Start-Sleep -Milliseconds 100
}

# 3. Teste JSON inválido
Write-Host "3. Testando validacao JSON..."
$invalidJson = '{"email": ""test@test.com"", "password": "123"}'
$result = Test-Endpoint -Uri "$baseUrl/auth/login" -Method "POST" -Body $invalidJson
if ($result.error) {
    Write-Host "   Erro capturado: $($result.error)" -ForegroundColor Green
} else {
    Write-Host "   Nenhum erro (pode estar OK)" -ForegroundColor Yellow
}

# 4. Teste cadastro válido
Write-Host "4. Testando cadastro..."
$validUser = @{
    nome = "Teste Monitor"
    email = "teste@fatec.sp.gov.br"
    curso = "ADS"
    semestre = "4"
    password = "senha123"
    materias = @("Web")
} | ConvertTo-Json

$result = Test-Endpoint -Uri "$baseUrl/auth/cadastro" -Method "POST" -Body $validUser
if ($result.error) {
    Write-Host "   Erro: $($result.error)" -ForegroundColor Red
} else {
    Write-Host "   Cadastro OK" -ForegroundColor Green
}

Write-Host "======================================"
Write-Host "TESTE FINALIZADO"
Write-Host "======================================"