#!/usr/bin/env pwsh
# Script para testar o sistema de notificações após correção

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
    exit 1
}

try {
    Invoke-WebRequest "http://localhost:3002" -TimeoutSec 3 | Out-Null
    Write-Host "   ✅ Frontend: OK (porta 3002)" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Frontend: FALHOU" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Verificar usuários no banco
Write-Host "👥 2. Verificando usuários..." -ForegroundColor Yellow
cd "C:\Users\guilh\Documents\Fatec\4Sem\EngenhariaSoftware\CONNEXA\backend\src\database"

$usuarios = sqlite3 connexa.db "SELECT id, nome_completo, email_institucional FROM usuarios WHERE email_institucional IN ('gui@fatec.sp.gov.br', 'teste@fatec.sp.gov.br') ORDER BY id"

if ($usuarios) {
    Write-Host "   ✅ Usuários encontrados:" -ForegroundColor Green
    $usuarios | ForEach-Object { Write-Host "     $_" -ForegroundColor White }
} else {
    Write-Host "   ❌ Usuários não encontrados" -ForegroundColor Red
}

Write-Host ""

# Verificar grupos com admins
Write-Host "🏠 3. Verificando grupos e admins..." -ForegroundColor Yellow
$grupos = sqlite3 connexa.db "SELECT g.id, g.nome_grupo, u.nome_completo as admin FROM grupos g JOIN membros_grupo mg ON g.id = mg.id_grupo JOIN usuarios u ON mg.id_usuario = u.id WHERE mg.papel = 'admin' AND g.status = 'ativo' LIMIT 5"

if ($grupos) {
    Write-Host "   ✅ Grupos com admins:" -ForegroundColor Green
    $grupos | ForEach-Object { Write-Host "     $_" -ForegroundColor White }
} else {
    Write-Host "   ❌ Nenhum grupo ativo encontrado" -ForegroundColor Red
}

Write-Host ""

# Verificar notificações antigas
Write-Host "📢 4. Verificando notificações antigas..." -ForegroundColor Yellow
$notificacoesAntigas = sqlite3 connexa.db "SELECT COUNT(*) FROM notificacoes WHERE conteudo LIKE '%undefined%'"

if ($notificacoesAntigas -gt 0) {
    Write-Host "   ⚠️  Encontradas $notificacoesAntigas notificações com 'undefined'" -ForegroundColor Yellow
    Write-Host "      (Essas são das solicitações antigas antes da correção)" -ForegroundColor Gray
}

Write-Host ""

# Instruções para teste manual
Write-Host "🎯 INSTRUÇÕES PARA TESTE MANUAL:" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Abra http://localhost:3002 no navegador" -ForegroundColor White
Write-Host "2. Faça login com: gui@fatec.sp.gov.br" -ForegroundColor White
Write-Host "3. Vá para 'Buscar Grupos' e encontre um grupo" -ForegroundColor White
Write-Host "4. Clique em 'Solicitar Entrada' e envie uma mensagem" -ForegroundColor White
Write-Host "5. Faça logout e login com: teste@fatec.sp.gov.br" -ForegroundColor White
Write-Host "6. Vá para 'Notificações' e verifique se chegou a notificação" -ForegroundColor White
Write-Host "7. A notificação deve mostrar: 'Guilherme Ribeiro Souza solicitou entrada no grupo...'" -ForegroundColor White
Write-Host ""
Write-Host "✨ Se a notificação mostrar o nome correto, a correção funcionou!" -ForegroundColor Green
Write-Host ""

# Verificar se há novas notificações após reinicialização
$notificacoesRecentes = sqlite3 connexa.db "SELECT COUNT(*) FROM notificacoes WHERE data_criacao > datetime('now', '-10 minutes')"

if ($notificacoesRecentes -gt 0) {
    Write-Host "📊 NOTIFICAÇÕES RECENTES (últimos 10 min): $notificacoesRecentes" -ForegroundColor Cyan
    Write-Host ""
    $detalhes = sqlite3 connexa.db "SELECT n.conteudo, datetime(n.data_criacao) FROM notificacoes n WHERE n.data_criacao > datetime('now', '-10 minutes') ORDER BY n.data_criacao DESC LIMIT 3"
    $detalhes | ForEach-Object { Write-Host "   $_" -ForegroundColor White }
} else {
    Write-Host "📊 Nenhuma notificação recente encontrada" -ForegroundColor Gray
}

Write-Host ""
Write-Host "🏁 Teste de diagnóstico concluído!" -ForegroundColor Cyan