// Parte II.3 - Genera pacientes, médicos, productos y 10,000 recetas de prueba
// Ejecutar: docker exec mongo-recetas mongosh --quiet /scripts/02_cargar_datos.js

db = db.getSiblingDB("farmabajio");

const TOTAL_RECETAS = 10000;
const TOTAL_PACIENTES = 2000;
const TOTAL_MEDICOS = 50;

const nombres = ["Ana", "Luis", "María", "José", "Sofía", "Carlos", "Fernanda", "Jorge", "Valeria", "Miguel", "Daniela", "Ricardo", "Paola", "Diego", "Lucía"];
const apellidos = ["López", "García", "Martínez", "Hernández", "Pérez", "Ramírez", "Torres", "Flores", "Sánchez", "Díaz", "Romo", "Esparza", "Macías", "Delgado"];
const sucursales = ["Aguascalientes", "Zacatecas", "Jalisco"];
const catalogo = [
  ["Paracetamol 500 mg", "1 tableta cada 8 h"],
  ["Ibuprofeno 400 mg", "1 tableta cada 12 h"],
  ["Amoxicilina 500 mg", "1 cápsula cada 8 h por 7 días"],
  ["Omeprazol 20 mg", "1 cápsula en ayunas"],
  ["Loratadina 10 mg", "1 tableta cada 24 h"],
  ["Metformina 850 mg", "1 tableta con cada comida"],
  ["Losartán 50 mg", "1 tableta cada 24 h"],
  ["Salbutamol inhalador", "2 disparos cada 6 h si hay falta de aire"],
  ["Naproxeno 250 mg", "1 tableta cada 12 h"],
  ["Ciprofloxacino 500 mg", "1 tableta cada 12 h por 5 días"]
];

const r = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[r(arr.length)];
const pad = (n, w) => String(n).padStart(w, "0");

// Catálogos que van en colecciones separadas
db.pacientes.drop(); db.medicos.drop(); db.productos.drop();

const pacientes = [];
for (let i = 1; i <= TOTAL_PACIENTES; i++) {
  pacientes.push({
    _id: "PAC-" + pad(i, 5),
    nombre: pick(nombres) + " " + pick(apellidos) + " " + pick(apellidos),
    fecha_nacimiento: new Date(1950 + r(60), r(12), 1 + r(28)),
    telefono: "449" + pad(r(10000000), 7),
    alergias: Math.random() < 0.2 ? ["Penicilina"] : []
  });
}
db.pacientes.insertMany(pacientes);

const medicos = [];
for (let i = 1; i <= TOTAL_MEDICOS; i++) {
  medicos.push({
    _id: "MED-" + pad(i, 3),
    nombre: "Dr(a). " + pick(nombres) + " " + pick(apellidos),
    cedula: pad(10000000 + r(89999999), 8),
    especialidad: pick(["Medicina general", "Pediatría", "Medicina interna", "Cardiología"])
  });
}
db.medicos.insertMany(medicos);

db.productos.insertMany(catalogo.map((c, i) => ({ _id: "PRD-" + pad(i + 1, 3), nombre: c[0], dosis_sugerida: c[1], precio: 30 + r(300) })));

// Recetas (en lotes de 1000)
db.recetas.deleteMany({});
let lote = [];
for (let i = 1; i <= TOTAL_RECETAS; i++) {
  const p = pick(pacientes);
  const m = pick(medicos);
  const usados = new Set();
  const meds = [];
  const n = 1 + r(3);
  while (meds.length < n) {
    const idx = r(catalogo.length);
    if (usados.has(idx)) continue;
    usados.add(idx);
    meds.push({ producto_id: "PRD-" + pad(idx + 1, 3), nombre: catalogo[idx][0], dosis: catalogo[idx][1], cantidad: NumberInt(1 + r(3)) });
  }
  lote.push({
    folio: "RX-" + pad(i, 6),
    fecha: new Date(2026, r(12), 1 + r(28)),
    paciente: { paciente_id: p._id, nombre: p.nombre },
    medico: { medico_id: m._id, nombre: m.nombre, cedula: m.cedula },
    sucursal: pick(sucursales),
    medicamentos: meds
  });
  if (lote.length === 1000) { db.recetas.insertMany(lote); lote = []; }
}
if (lote.length) db.recetas.insertMany(lote);

print("pacientes: " + db.pacientes.countDocuments());
print("medicos:   " + db.medicos.countDocuments());
print("productos: " + db.productos.countDocuments());
print("recetas:   " + db.recetas.countDocuments());
print("\nEjemplo de receta:");
printjson(db.recetas.findOne());
