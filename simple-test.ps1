Write-Host "TESTE DE NOTIFICACOES PARA teste.monitor@fatec.sp.gov.br"
Write-Host "=" * 60

Write-Host "1. Verificando dados no banco..."
cd "C:\Users\guilh\Documents\Fatec\4Sem\EngenhariaSoftware\CONNEXA\backend\src\database"

Write-Host "Usuario no banco:"
sqlite3 connexa.db "SELECT id, nome_completo, email_institucional, email_verificado FROM usuarios WHERE email_institucional = 'teste.monitor@fatec.sp.gov.br';"

Write-Host "Notificacoes no banco:"
sqlite3 connexa.db "SELECT n.id, n.titulo, n.conteudo, n.status_leitura, n.data_criacao FROM notificacoes n WHERE n.id_usuario = 7 ORDER BY n.data_criacao DESC LIMIT 5;"

Write-Host "2. Verificando servicos..."
try {
    $backend = Invoke-WebRequest "http://localhost:3001/api/health" -TimeoutSec 3
    Write-Host "Backend: OK"
} catch {
    Write-Host "Backend: ERRO"
}

try {
    $frontend = Invoke-WebRequest "http://localhost:3002" -TimeoutSec 3
    Write-Host "Frontend: OK"
} catch {
    Write-Host "Frontend: ERRO"
}

Write-Host "TESTE CONCLUIDO"
Write-Host "PROXIMOS PASSOS:"
Write-Host "1. Acesse http://localhost:3002"
Write-Host "2. Login: teste.monitor@fatec.sp.gov.br / 123456"
Write-Host "3. Clique no icone de notificacoes"