// Parte III.2 - Inserta recetas en el PRIMARIO
// Ejecutar (en el contenedor que sea primario): docker exec mongo1 mongosh --quiet /scripts/02_insertar_primario.js

if (!db.hello().isWritablePrimary) {
  print("Este servidor NO es el primario. El primario es: " + db.hello().primary);
  quit(1);
}

db = db.getSiblingDB("farmabajio");
const res = db.recetas.insertMany([
  {
    folio: "RX-RS-001", fecha: new Date(),
    paciente: { paciente_id: "PAC-00001", nombre: "Ana López Romo" },
    medico: { medico_id: "MED-001", nombre: "Dr. Juan Pérez", cedula: "12345678" },
    sucursal: "Aguascalientes",
    medicamentos: [{ producto_id: "PRD-001", nombre: "Paracetamol 500 mg", dosis: "1 tableta cada 8 h" }]
  },
  {
    folio: "RX-RS-002", fecha: new Date(),
    paciente: { paciente_id: "PAC-00002", nombre: "Luis García Díaz" },
    medico: { medico_id: "MED-002", nombre: "Dra. Paola Torres", cedula: "87654321" },
    sucursal: "Zacatecas",
    medicamentos: [{ producto_id: "PRD-003", nombre: "Amoxicilina 500 mg", dosis: "1 cápsula cada 8 h por 7 días" }]
  },
  {
    folio: "RX-RS-003", fecha: new Date(),
    paciente: { paciente_id: "PAC-00003", nombre: "Sofía Macías Flores" },
    medico: { medico_id: "MED-003", nombre: "Dr. Diego Esparza", cedula: "11223344" },
    sucursal: "Jalisco",
    medicamentos: [{ producto_id: "PRD-005", nombre: "Loratadina 10 mg", dosis: "1 tableta cada 24 h" }]
  }
], { writeConcern: { w: "majority" } });

print("Insertadas en el primario (" + db.hello().me + "): " + Object.keys(res.insertedIds).length);
print("Total de recetas en el primario: " + db.recetas.countDocuments());
