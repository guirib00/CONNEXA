Write-Host "🧪 TESTE FINAL DO SISTEMA DE NOTIFICAÇÕES" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar serviços
Write-Host "🔍 1. Verificando serviços..." -ForegroundColor Yellow
try {
    Invoke-WebRequest "http://localhost:3001/api/health" -TimeoutSec 3 | Out-Null
    Write-Host "   ✅ Backend: OK (porta 3001)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Backend: FALHOU" -ForegroundColor Red
}

try {
    Invoke-WebRequest "http://localhost:3002" -TimeoutSec 3 | Out-Null
    Write-Host "   ✅ Frontend: OK (porta 3002)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Frontend: FALHOU" -ForegroundColor Red
}

Write-Host ""

# Verificar usuários no banco
Write-Host "👥 2. Verificando usuários..." -ForegroundColor Yellow
cd "C:\Users\guilh\Documents\Fatec\4Sem\EngenhariaSoftware\CONNEXA\backend\src\database"

Write-Host "   Usuários de teste:" -ForegroundColor Green
sqlite3 connexa.db "SELECT id, nome_completo, email_institucional FROM usuarios WHERE email_institucional IN ('gui@fatec.sp.gov.br', 'teste@fatec.sp.gov.br') ORDER BY id"

Write-Host ""

# Verificar grupos com admins
Write-Host "🏠 3. Verificando grupos..." -ForegroundColor Yellow
Write-Host "   Grupos ativos com admins:" -ForegroundColor Green
sqlite3 connexa.db "SELECT g.id, g.nome_grupo, u.nome_completo as admin FROM grupos g JOIN membros_grupo mg ON g.id = mg.id_grupo JOIN usuarios u ON mg.id_usuario = u.id WHERE mg.papel = 'admin' AND g.status = 'ativo' LIMIT 5"

Write-Host ""

# Verificar notificações
Write-Host "📢 4. Verificando notificações..." -ForegroundColor Yellow
$count = sqlite3 connexa.db "SELECT COUNT(*) FROM notificacoes WHERE conteudo LIKE '%undefined%'"
Write-Host "   Notificações com 'undefined': $count (antigas)" -ForegroundColor Yellow

Write-Host ""
Write-Host "🎯 INSTRUÇÕES PARA TESTE:" -ForegroundColor Cyan
Write-Host "1. Abra http://localhost:3002" -ForegroundColor White
Write-Host "2. Login: gui@fatec.sp.gov.br" -ForegroundColor White
Write-Host "3. Solicite entrada em um grupo" -ForegroundColor White
Write-Host "4. Login: teste@fatec.sp.gov.br" -ForegroundColor White
Write-Host "5. Verifique as notificações" -ForegroundColor White
Write-Host ""
Write-Host "✨ A notificação deve mostrar o nome 'Guilherme Ribeiro Souza'!" -ForegroundColor Green