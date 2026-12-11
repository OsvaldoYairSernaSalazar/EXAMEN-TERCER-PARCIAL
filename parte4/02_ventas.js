// Parte IV.2 - Colección de ventas con sharding por folio (hashed) y carga de 50,000 ventas
// Ejecutar: docker exec mongos mongosh --quiet /scripts/02_ventas.js

const TOTAL = 50000;
db = db.getSiblingDB("farmabajio");
db.ventas.drop();

sh.enableSharding("farmabajio");
const sc = sh.shardCollection("farmabajio.ventas", { folio: "hashed" });
print("shardCollection -> " + sc.collectionsharded + " con shard key { folio: 'hashed' }, ok: " + sc.ok);

const sucursales = ["Aguascalientes", "Zacatecas", "Jalisco"];
const r = (n) => Math.floor(Math.random() * n);

let lote = [];
for (let i = 1; i <= TOTAL; i++) {
  lote.push({
    folio: i,                                   // folio consecutivo (siempre va en aumento)
    sucursal: sucursales[r(3)],
    fecha: new Date(2026, r(12), 1 + r(28), r(24), r(60)),
    cliente: "CLI-" + String(1 + r(5000)).padStart(5, "0"),
    total: Math.round((50 + Math.random() * 2000) * 100) / 100
  });
  if (lote.length === 5000) { db.ventas.insertMany(lote, { ordered: false }); lote = []; }
}
if (lote.length) db.ventas.insertMany(lote, { ordered: false });

print("\nTotal de ventas (vía mongos): " + db.ventas.countDocuments());

print("\n=== Distribución por shard ===");
print(db.ventas.getShardDistribution());

print("\n=== Conteo por shard (aggregate $collStats) ===");
db.ventas.aggregate([{ $collStats: { count: {} } }]).forEach(d => print(d.shard + ": " + d.count + " ventas"));
