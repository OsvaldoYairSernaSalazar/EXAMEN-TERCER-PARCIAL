// Parte II.2 - Crear la colección "recetas" con validación ($jsonSchema)
// Ejecutar: docker exec mongo-recetas mongosh --quiet /scripts/01_crear_coleccion.js

db = db.getSiblingDB("farmabajio");
db.recetas.drop();

db.createCollection("recetas", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      title: "Receta médica de FarmaBajío",
      required: ["folio", "fecha", "paciente", "medico", "sucursal", "medicamentos"],
      properties: {
        folio: { bsonType: "string", description: "Folio de la receta (obligatorio)" },
        fecha: { bsonType: "date", description: "Fecha de la receta (obligatoria)" },
        paciente: {
          bsonType: "object",
          required: ["paciente_id", "nombre"],
          properties: {
            paciente_id: { bsonType: "string" },
            nombre: { bsonType: "string" }
          },
          description: "El paciente es obligatorio"
        },
        medico: {
          bsonType: "object",
          required: ["medico_id", "nombre", "cedula"],
          properties: {
            medico_id: { bsonType: "string" },
            nombre: { bsonType: "string" },
            cedula: { bsonType: "string" }
          }
        },
        sucursal: { enum: ["Aguascalientes", "Zacatecas", "Jalisco"] },
        medicamentos: {
          bsonType: "array",
          minItems: 1,
          description: "Debe tener al menos un medicamento",
          items: {
            bsonType: "object",
            required: ["producto_id", "nombre", "dosis"],
            properties: {
              producto_id: { bsonType: "string" },
              nombre: { bsonType: "string" },
              dosis: { bsonType: "string" },
              cantidad: { bsonType: "int", minimum: 1 }
            }
          }
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

print("Colección 'recetas' creada con validación.\n");

function intentar(descripcion, doc) {
  print("=== " + descripcion + " ===");
  try {
    db.recetas.insertOne(doc);
    print("RESULTADO: se insertó correctamente\n");
  } catch (e) {
    print("RESULTADO: rechazada -> " + e.message + "\n");
  }
}

const base = {
  folio: "RX-PRUEBA-1",
  fecha: new Date("2026-12-01"),
  paciente: { paciente_id: "PAC-00001", nombre: "Ana López" },
  medico: { medico_id: "MED-001", nombre: "Dr. Juan Pérez", cedula: "12345678" },
  sucursal: "Aguascalientes",
  medicamentos: [
    { producto_id: "PRD-001", nombre: "Paracetamol 500 mg", dosis: "1 tableta cada 8 h por 3 días", cantidad: NumberInt(1) }
  ]
};

// 1) Receta sin paciente
const sinPaciente = { ...base, folio: "RX-PRUEBA-2" };
delete sinPaciente.paciente;
intentar("Receta SIN paciente", sinPaciente);

// 2) Receta sin medicamentos (campo ausente)
const sinMeds = { ...base, folio: "RX-PRUEBA-3" };
delete sinMeds.medicamentos;
intentar("Receta SIN campo medicamentos", sinMeds);

// 3) Receta con lista de medicamentos vacía
intentar("Receta con medicamentos: [] (vacío)", { ...base, folio: "RX-PRUEBA-4", medicamentos: [] });

// 4) Receta completa (debe aceptarse)
intentar("Receta COMPLETA", base);

print("Documentos en recetas: " + db.recetas.countDocuments());
db.recetas.deleteMany({ folio: /^RX-PRUEBA/ });
