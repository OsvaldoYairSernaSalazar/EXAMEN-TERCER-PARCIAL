// Parte IV.1 - Registra los dos shards en el clúster (se ejecuta en mongos)
// Ejecutar: docker exec mongos mongosh --quiet /scripts/01_agregar_shards.js

["shard1rs/shard1:27017", "shard2rs/shard2:27017"].forEach(s => {
  const r = sh.addShard(s);
  print("addShard(" + s + ") -> shardAdded: " + r.shardAdded + ", ok: " + r.ok);
});

print("\n=== Shards que reconoce el clúster ===");
db.adminCommand({ listShards: 1 }).shards.forEach(s => print(s._id + "  ->  " + s.host + "  (state: " + s.state + ")"));

print("\n=== sh.status() ===");
print(sh.status());
