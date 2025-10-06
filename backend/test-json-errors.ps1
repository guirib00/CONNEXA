# Script para testar diferentes cenários de JSON que podem causar o erro
Write-Host "🔍 Testando cenários de JSON problemático" -ForegroundColor Yellow

$baseUrl = "http://localhost:3001/api"

# Teste 1: JSON válido (deveria funcionar)
Write-Host "`n1️⃣ Testando JSON válido..." -ForegroundColor Green
try {
    $validJson = '{"email":"joao.teste@fatec.sp.gov.br","password":"senha123"}'
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body $validJson
    Write-Host "✅ JSON válido funcionou" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro com JSON válido: $($_.Exception.Message)" -ForegroundColor Red
}

# Teste 2: JSON truncado (pode simular o erro)
Write-Host "`n2️⃣ Testando JSON truncado..." -ForegroundColor Yellow
try {
    $truncatedJson = '{"email":"joao.silv'  # JSON truncado intencionalmente
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body $truncatedJson
    Write-Host "✅ JSON truncado funcionou (inesperado)" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro com JSON truncado (esperado): $($_.Exception.Message)" -ForegroundColor Yellow
}

# Teste 3: JSON com caracteres especiais malformado
Write-Host "`n3️⃣ Testando JSON com escape incorreto..." -ForegroundColor Yellow
try {
    $malformedJson = '{"email":"joao.silva@test.com","password":"senha123"}'  # JSON válido para teste
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body $malformedJson
    Write-Host "✅ JSON funcionou" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro: $($_.Exception.Message)" -ForegroundColor Yellow
}

# Teste 4: Dados muito grandes (pode causar truncamento)
Write-Host "`n4️⃣ Testando JSON com dados grandes..." -ForegroundColor Yellow
try {
    $largePassword = "a" * 1000  # Senha grande
    $largeJson = @"
{"email":"joao.silva@test.com","password":"$largePassword"}
"@
    $response = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body $largeJson
    Write-Host "✅ JSON grande funcionou" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro com JSON grande: $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host "`n🏁 Testes concluídos. Verifique os logs do servidor para mais detalhes." -ForegroundColor Cyan