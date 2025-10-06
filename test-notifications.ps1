# Script para testar as notificações do usuário teste.monitor@fatec.sp.gov.br

Write-Host "🔍 TESTE DE NOTIFICAÇÕES PARA teste.monitor@fatec.sp.gov.br" -ForegroundColor Cyan
Write-Host "=" * 60

# 1. Verificar dados no banco
Write-Host "1. Verificando dados no banco de dados..." -ForegroundColor Yellow
cd "C:\Users\guilh\Documents\Fatec\4Sem\EngenhariaSoftware\CONNEXA\backend\src\database"

Write-Host "   Usuário no banco:"
sqlite3 connexa.db "SELECT id, nome_completo, email_institucional, email_verificado FROM usuarios WHERE email_institucional = 'teste.monitor@fatec.sp.gov.br';"

Write-Host "`n   Notificações no banco:"
sqlite3 connexa.db "SELECT n.id, n.titulo, n.conteudo, n.status_leitura, n.data_criacao FROM notificacoes n WHERE n.id_usuario = 7 ORDER BY n.data_criacao DESC LIMIT 5;"

# 2. Verificar se os serviços estão rodando
Write-Host "`n2. Verificando status dos serviços..." -ForegroundColor Yellow
try {
    $backend = Invoke-WebRequest "http://localhost:3001/api/health" -TimeoutSec 3
    Write-Host "   ✅ Backend: OK (Status: $($backend.StatusCode))" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Backend: NÃO RESPONDE" -ForegroundColor Red
}

try {
    $frontend = Invoke-WebRequest "http://localhost:3002" -TimeoutSec 3
    Write-Host "   ✅ Frontend: OK (Status: $($frontend.StatusCode))" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Frontend: NÃO RESPONDE" -ForegroundColor Red
}

# 3. Aguardar um tempo maior para evitar rate limit
Write-Host "`n3. Aguardando rate limit resetar (5 minutos)..." -ForegroundColor Yellow
Start-Sleep -Seconds 300

# 4. Tentar login e teste da API
Write-Host "`n4. Testando API de notificações..." -ForegroundColor Yellow
$loginData = @{
    email = "teste.monitor@fatec.sp.gov.br"
    senha = "123456"
} | ConvertTo-Json

try {
    Write-Host "   Fazendo login..."
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:3001/api/auth/login" -Method POST -Body $loginData -ContentType "application/json"
    
    Write-Host "   ✅ Login realizado com sucesso!" -ForegroundColor Green
    
    $headers = @{
        Authorization = "Bearer $($loginResponse.token)"
    }
    
    Write-Host "   Buscando notificações..."
    $notifications = Invoke-RestMethod -Uri "http://localhost:3001/api/notificacoes" -Method GET -Headers $headers
    
    Write-Host "   ✅ API respondeu!" -ForegroundColor Green
    Write-Host "   📊 Total de notificações: $($notifications.notificacoes.Count)"
    Write-Host "   📭 Não lidas: $($notifications.total_nao_lidas)"
    
    if ($notifications.notificacoes.Count -gt 0) {
        Write-Host "`n   📋 Primeiras 3 notificações:"
        $notifications.notificacoes | Select-Object -First 3 | ForEach-Object {
            Write-Host "      🔔 ID: $($_.id) | $($_.titulo)"
            Write-Host "         📝 $($_.conteudo)"
            Write-Host "         📅 $($_.data_criacao)"
            Write-Host "         👁️ Lida: $(if($_.lida) { 'Sim' } else { 'Não' })"
            Write-Host ""
        }
    } else {
        Write-Host "   ⚠️ Nenhuma notificação retornada pela API!" -ForegroundColor Yellow
    }
    
} catch {
    $statusCode = $_.Exception.Response.StatusCode.Value__
    Write-Host "   ❌ Erro na API: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   📊 Status Code: $statusCode"
}

Write-Host "`n" + "=" * 60
Write-Host "🏁 TESTE CONCLUÍDO" -ForegroundColor Cyan

# 5. Instruções para o usuário
Write-Host "`n📝 PRÓXIMOS PASSOS:" -ForegroundColor Green
Write-Host "1. Acesse http://localhost:3002"
Write-Host "2. Faça login com: teste.monitor@fatec.sp.gov.br / 123456"
Write-Host "3. Clique no ícone de notificações (🔔)"
Write-Host "4. Verifique se as notificações aparecem"