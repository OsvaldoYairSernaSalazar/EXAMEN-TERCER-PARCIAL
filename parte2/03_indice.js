// Parte II.3 - Búsqueda de recetas de un paciente ANTES y DESPUÉS del índice
// Ejecutar: docker exec mongo-recetas mongosh --quiet /scripts/03_indice.js

db = db.getSiblingDB("farmabajio");

const PACIENTE = "PAC-00025";
const filtro = { "paciente.paciente_id": PACIENTE };

function resumen(titulo) {
  const exp = db.recetas.find(filtro).explain("executionStats");
  const es = exp.executionStats;
  let etapa = exp.queryPlanner.winningPlan;
  const etapas = [];
  while (etapa) { etapas.push(etapa.stage); etapa = etapa.inputStage; }
  print("=== " + titulo + " ===");
  print("Plan:                 " + etapas.join(" <- "));
  print("Recetas encontradas:  " + es.nReturned);
  print("Llaves de índice revisadas (totalKeysExamined): " + es.totalKeysExamined);
  print("Documentos revisados (totalDocsExamined):       " + es.totalDocsExamined);
  print("Tiempo (executionTimeMillis): " + es.executionTimeMillis + " ms\n");
}

// Quitamos el índice por si ya existía, para ver el "antes"
try { db.recetas.dropIndex("idx_paciente"); } catch (e) {}

resumen("ANTES del índice");

db.recetas.createIndex({ "paciente.paciente_id": 1, fecha: -1 }, { name: "idx_paciente" });
print("Índice creado: { 'paciente.paciente_id': 1, fecha: -1 }\n");

resumen("DESPUÉS del índice");

print("Índices de la colección:");
printjson(db.recetas.getIndexes().map(i => ({ name: i.name, key: i.key })));
