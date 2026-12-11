# Parte IV.1 - Levanta e inicializa el cluster con sharding
# Ejecutar desde la carpeta parte4:  .\00_iniciar_cluster.ps1

docker compose up -d
Start-Sleep -Seconds 5

Write-Host "Iniciando replica set del servidor de configuracion..." -ForegroundColor Cyan
docker exec cfg1 mongosh --quiet --eval "var RS='cfgrs', CFG=true" /scripts/init_rs.js

Write-Host "Iniciando replica sets de los shards..." -ForegroundColor Cyan
docker exec shard1 mongosh --quiet --eval "var RS='shard1rs', CFG=false" /scripts/init_rs.js
docker exec shard2 mongosh --quiet --eval "var RS='shard2rs', CFG=false" /scripts/init_rs.js

Write-Host "Esperando a mongos..." -ForegroundColor Cyan
for ($i = 0; $i -lt 60; $i++) {
    $ok = docker exec mongos mongosh --quiet --eval "db.adminCommand({ping:1}).ok" 2>$null
    if ($ok -eq "1") { break }
    Start-Sleep -Seconds 2
}

Write-Host "Agregando shards..." -ForegroundColor Cyan
docker exec mongos mongosh --quiet /scripts/01_agregar_shards.js
