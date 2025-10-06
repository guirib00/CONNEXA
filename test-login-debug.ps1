# Teste do que realmente está sendo enviado no login
Write-Host "========================================"
Write-Host "TESTE DETALHADO DO LOGIN - DEBUG"
Write-Host "========================================"

$baseUrl = "http://localhost:3001/api"

# Teste 1: O que deveria funcionar (objeto completo)
Write-Host "1. Testando com objeto JSON correto..."
$loginCorreto = @{
    email = "teste.monitor@fatec.sp.gov.br"
    password = "senha123"
} | ConvertTo-Json

Write-Host "   JSON enviado: $loginCorreto"

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method POST -Body $loginCorreto -ContentType "application/json"
    $data = $response.Content | ConvertFrom-Json
    Write-Host "   ✅ SUCESSO - Login OK" -ForegroundColor Green
    Write-Host "   Token: $($data.token.Substring(0,20))..." -ForegroundColor Cyan
} catch {
    $errorContent = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
    $errorMsg = if ($errorContent.error) { $errorContent.error } else { $_.Exception.Message }
    Write-Host "   ❌ ERRO: $errorMsg" -ForegroundColor Red
}

# Teste 2: O que parece estar acontecendo (só email)
Write-Host "`n2. Reproduzindo o erro atual (só email)..."
$emailSomente = "teste.monitor@fatec.sp.gov.br" | ConvertTo-Json

Write-Host "   JSON enviado: $emailSomente"

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method POST -Body $emailSomente -ContentType "application/json"
    Write-Host "   ⚠️  Funcionou (não deveria)" -ForegroundColor Yellow
} catch {
    $errorContent = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
    $errorMsg = if ($errorContent.error) { $errorContent.error } else { $_.Exception.Message }
    Write-Host "   ✅ ERRO ESPERADO: $errorMsg" -ForegroundColor Green
    Write-Host "   🔍 Este é o mesmo erro que você está vendo no frontend" -ForegroundColor Cyan
}

# Teste 3: Verificar se frontend está rodando
Write-Host "`n3. Verificando se frontend está accessible..."
try {
    $frontendResponse = Invoke-WebRequest -Uri "http://localhost:3002" -TimeoutSec 5
    Write-Host "   ✅ Frontend respondendo - Status: $($frontendResponse.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Frontend não está rodando em localhost:3002" -ForegroundColor Red
    Write-Host "   💡 Execute: cd frontend && npm start" -ForegroundColor Yellow
}

Write-Host "`n========================================"
Write-Host "DIAGNÓSTICO:"
Write-Host "========================================"
Write-Host "🔍 O backend está recebendo apenas o EMAIL como string" -ForegroundColor Yellow
Write-Host "🔍 Deveria receber um OBJETO {email: 'xxx', password: 'xxx'}" -ForegroundColor Yellow
Write-Host ""
Write-Host "POSSÍVEIS CAUSAS:" -ForegroundColor Cyan
Write-Host "1. Frontend está com cache/versão antiga" -ForegroundColor White
Write-Host "2. Existe outro arquivo de login sendo usado" -ForegroundColor White
Write-Host "3. O navegador está fazendo cache do JavaScript" -ForegroundColor White
Write-Host "4. O frontend não foi reiniciado após mudanças" -ForegroundColor White
Write-Host ""
Write-Host "SOLUÇÕES:" -ForegroundColor Green
Write-Host "1. Reinicie o frontend (npm start)" -ForegroundColor White
Write-Host "2. Limpe o cache do navegador (Ctrl+Shift+R)" -ForegroundColor White
Write-Host "3. Verifique se não há outro AuthContext.js" -ForegroundColor White
Write-Host "========================================"