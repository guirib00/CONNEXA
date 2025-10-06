# Teste específico para criação de grupo
Write-Host "🧪 Teste específico - Criação de Grupo" -ForegroundColor Green

$baseUrl = "http://localhost:3001/api"

# Login primeiro
$loginData = @{
    email = "joao.teste@fatec.sp.gov.br"
    password = "senha123"
} | ConvertTo-Json

$headers = @{
    "Content-Type" = "application/json"
}

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $loginData -Headers $headers
    $token = $loginResponse.token
    Write-Host "✅ Login realizado com sucesso" -ForegroundColor Green
    
    # Dados completos para criação do grupo
    $groupData = @{
        nome_grupo = "Grupo de Estudo - Programação Web"
        descricao = "Grupo para estudar desenvolvimento web com React e Node.js"
        materia = "Programação Web"
        objetivo = "projeto"
        local = "online"
        limite_participantes = 15
    } | ConvertTo-Json
    
    $authHeaders = @{
        "Content-Type" = "application/json"
        "Authorization" = "Bearer $token"
    }
    
    Write-Host "📊 Dados do grupo a serem enviados:" -ForegroundColor Blue
    Write-Host $groupData -ForegroundColor Gray
    
    $createGroupResponse = Invoke-RestMethod -Uri "$baseUrl/grupos/cadastro" -Method Post -Body $groupData -Headers $authHeaders
    Write-Host "✅ Grupo criado com sucesso: $($createGroupResponse.message)" -ForegroundColor Green
    Write-Host "🆔 ID do grupo: $($createGroupResponse.grupoId)" -ForegroundColor Cyan
    
} catch {
    Write-Host "❌ Erro detalhado:" -ForegroundColor Red
    Write-Host "Status: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    
    try {
        $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
        Write-Host "Erro: $($errorResponse.error)" -ForegroundColor Red
        
        if ($errorResponse.detalhes) {
            Write-Host "Detalhes de validação:" -ForegroundColor Yellow
            foreach ($detalhe in $errorResponse.detalhes) {
                Write-Host "  - $($detalhe.msg) ($($detalhe.param))" -ForegroundColor Yellow
            }
        }
    } catch {
        Write-Host "Resposta do erro: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
}

Write-Host "🏁 Teste finalizado" -ForegroundColor Green