# FarmaBajío – Examen 3er parcial, Ingeniería de Datos I

Scripts y archivos Docker para montar los servidores MongoDB del examen.
Requisitos: **Docker Desktop** corriendo. Todo se ejecuta desde PowerShell.
Cada parte monta su propio entorno; los scripts `.js` se montan dentro de los contenedores en `/scripts`.

```
parte2/   MongoDB individual: colección validada, 10,000 recetas, índice
parte3/   Replica set de 3 nodos (mongo1, mongo2, mongo3)
parte4/   Clúster con sharding: cfg1 + shard1 + shard2 + mongos
```

## Parte II – Recetas

```powershell
cd parte2
docker compose up -d
docker exec mongo-recetas mongosh --quiet /scripts/01_crear_coleccion.js   # validación + pruebas de rechazo
docker exec mongo-recetas mongosh --quiet /scripts/02_cargar_datos.js      # pacientes, médicos, productos y 10,000 recetas
docker exec mongo-recetas mongosh --quiet /scripts/03_indice.js            # explain antes / después del índice
docker compose down
```

## Parte III – Replica set

```powershell
cd parte3
docker compose up -d
docker exec mongo1 mongosh --quiet /scripts/01_iniciar_rs.js        # inicia rs0 y muestra primario/secundarios
docker exec mongo1 mongosh --quiet /scripts/estado.js               # ver roles cuando quieras
docker exec <primario> mongosh --quiet /scripts/02_insertar_primario.js
docker exec <secundario> mongosh --quiet /scripts/03_leer_secundario.js
.\04_failover.ps1 -Abrupto                                           # mata el primario (docker kill), mide la elección y lo reenciende
.\04_failover.ps1                                                    # igual, pero con apagado ordenado (docker stop)
docker compose down
```

## Parte IV – Sharding

```powershell
cd parte4
.\00_iniciar_cluster.ps1                                  # levanta contenedores, inicia replica sets y agrega shards
docker exec mongos mongosh --quiet /scripts/02_ventas.js  # colección sharded por folio hashed + 50,000 ventas
docker exec mongos mongosh --quiet /scripts/03_consultas.js  # explain: por folio vs por sucursal
docker compose down
```

> Si PowerShell bloquea los `.ps1`, ejecuta antes: `Set-ExecutionPolicy -Scope Process Bypass`.
