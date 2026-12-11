// Parte IV.3 - ¿A cuántos shards va MongoDB en cada búsqueda?
// Ejecutar: docker exec mongos mongosh --quiet /scripts/03_consultas.js

db = db.getSiblingDB("farmabajio");

function analizar(titulo, filtro) {
  const exp = db.ventas.find(filtro).explain("executionStats");
  const plan = exp.queryPlanner.winningPlan;
  const shards = (plan.shards || []).map(s => s.shardName);
  print("=== " + titulo + " ===");
  print("Filtro: " + JSON.stringify(filtro));
  print("Etapa en mongos: " + plan.stage);
  print("Shards consultados: " + shards.length + "  " + JSON.stringify(shards));
  (exp.executionStats.executionStages.shards || []).forEach(s =>
    print("   " + s.shardName + ": devolvió " + s.nReturned + ", revisó " + s.totalDocsExamined + " docs"));
  print("Documentos devueltos: " + exp.executionStats.nReturned + "\n");
}

printjson(db.ventas.findOne({ folio: 12345 }));
print("");
analizar("Búsqueda por folio", { folio: 12345 });
analizar("Búsqueda por sucursal", { sucursal: "Zacatecas" });
