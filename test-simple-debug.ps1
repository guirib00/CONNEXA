# Debug do problema de login
Write-Host "========================================"
Write-Host "TESTE DEBUG - PROBLEMA LOGIN"
Write-Host "========================================"

$baseUrl = "http://localhost:3001/api"

# Teste correto
Write-Host "1. Teste com dados corretos:"
$dadosCorretos = @{
    email = "teste.monitor@fatec.sp.gov.br"
    password = "senha123"
} | ConvertTo-Json

Write-Host "   Enviando: $dadosCorretos"

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method POST -Body $dadosCorretos -ContentType "application/json"
    Write-Host "   SUCESSO!" -ForegroundColor Green
} catch {
    Write-Host "   ERRO: $($_.Exception.Message)" -ForegroundColor Red
}

# Teste reproduzindo o erro
Write-Host "2. Reproduzindo o erro (so email):"
$somenteEmail = "teste.monitor@fatec.sp.gov.br" | ConvertTo-Json

Write-Host "   Enviando: $somenteEmail"

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method POST -Body $somenteEmail -ContentType "application/json"
    Write-Host "   Funcionou (nao deveria)" -ForegroundColor Yellow
} catch {
    Write-Host "   ERRO REPRODUZIDO!" -ForegroundColor Green
    Write-Host "   Este eh o mesmo erro do frontend" -ForegroundColor Cyan
}

Write-Host "========================================"
Write-Host "SOLUCAO:"
Write-Host "========================================"
Write-Host "1. Reinicie o frontend (npm start)"
Write-Host "2. Limpe cache do navegador (Ctrl+Shift+R)"
Write-Host "3. Verifique se frontend esta na versao correta"
Write-Host "========================================"