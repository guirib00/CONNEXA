# Script simples para testar JSON
Write-Host "Testando JSON truncado que causa o erro..." -ForegroundColor Yellow

# Teste 1: JSON truncado - simula o erro que você está vendo
$badJson = '{"email":"joao.silv'
Write-Host "Enviando JSON truncado: $badJson"

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/api/auth/login" -Method Post -ContentType "application/json" -Body $badJson
    Write-Host "Sucesso inesperado" -ForegroundColor Green
} catch {
    Write-Host "Erro capturado (esperado): $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nAgora teste 2: JSON válido"
$goodJson = @"
{"email":"joao.teste@fatec.sp.gov.br","password":"senha123"}
"@

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/api/auth/login" -Method Post -ContentType "application/json" -Body $goodJson
    Write-Host "Login funcionou!" -ForegroundColor Green
} catch {
    Write-Host "Erro: $($_.Exception.Message)" -ForegroundColor Red
}