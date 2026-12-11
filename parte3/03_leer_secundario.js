// Parte III.2 - Lee las recetas desde un SECUNDARIO
// Ejecutar (en un contenedor secundario): docker exec mongo2 mongosh --quiet /scripts/03_leer_secundario.js

const h = db.hello();
print("Conectado a: " + h.me + "  ->  " + (h.isWritablePrimary ? "PRIMARIO" : (h.secondary ? "SECUNDARIO" : "otro")));

// Permite leer en un secundario
db.getMongo().setReadPref("secondaryPreferred");

db = db.getSiblingDB("farmabajio");
print("Recetas encontradas en este servidor: " + db.recetas.countDocuments());
db.recetas.find({ folio: /^RX-RS/ }, { _id: 0, folio: 1, "paciente.nombre": 1, sucursal: 1 }).forEach(printjson);

// Intento de escritura en el secundario (debe fallar)
try {
  db.recetas.insertOne({ folio: "X" });
} catch (e) {
  print("\nIntento de escribir en el secundario -> " + e.codeName + ": " + e.message);
}
