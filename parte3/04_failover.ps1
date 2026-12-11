# Parte III.3 - Apaga el primario, mide cuanto tarda la eleccion y lo vuelve a encender
# Ejecutar desde la carpeta parte3:  .\04_failover.ps1            (apagado ordenado)
#                                    .\04_failover.ps1 -Abrupto   (caida repentina)
param([switch]$Abrupto)

$nodos = @("mongo1", "mongo2", "mongo3")

function Get-Primario($desde) {
    $p = docker exec $desde mongosh --quiet --eval "db.hello().primary" 2>$null
    if ($p) { return ($p.Trim() -split ":")[0] } else { return $null }
}

$primario = $null
foreach ($n in $nodos) { $primario = Get-Primario $n; if ($primario) { break } }
Write-Host "Primario actual: $primario" -ForegroundColor Cyan
docker exec $primario mongosh --quiet /scripts/estado.js

$otros = $nodos | Where-Object { $_ -ne $primario }

$reloj = [System.Diagnostics.Stopwatch]::StartNew()
if ($Abrupto) {
    Write-Host "`nMatando $primario de golpe (docker kill, simula que se va la luz) ..." -ForegroundColor Yellow
    docker kill $primario | Out-Null
} else {
    Write-Host "`nApagando $primario de forma ordenada (docker stop) ..." -ForegroundColor Yellow
    docker stop $primario | Out-Null
}

$nuevo = $null
while (-not $nuevo -and $reloj.Elapsed.TotalSeconds -lt 120) {
    Start-Sleep -Milliseconds 500
    foreach ($o in $otros) {
        $p = Get-Primario $o
        if ($p -and $p -ne $primario) { $nuevo = $p; break }
    }
}
$reloj.Stop()
Write-Host ("Nuevo primario: {0}   (tardo {1:N1} segundos)" -f $nuevo, $reloj.Elapsed.TotalSeconds) -ForegroundColor Green
docker exec $nuevo mongosh --quiet /scripts/estado.js

Write-Host "`nEncendiendo de nuevo $primario ..." -ForegroundColor Yellow
docker start $primario | Out-Null
Start-Sleep -Seconds 15
docker exec $nuevo mongosh --quiet /scripts/estado.js
