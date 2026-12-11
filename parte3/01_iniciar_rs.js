// Parte III.1 - Inicia el replica set rs0 con tres miembros
// Ejecutar: docker exec mongo1 mongosh --quiet /scripts/01_iniciar_rs.js

try {
  rs.initiate({
    _id: "rs0",
    members: [
      { _id: 0, host: "mongo1:27017" },
      { _id: 1, host: "mongo2:27017" },
      { _id: 2, host: "mongo3:27017" }
    ]
  });
  print("Replica set iniciado, esperando elección...");
} catch (e) {
  print("Aviso: " + e.message);
}

// Esperar a que haya un primario
for (let i = 0; i < 60; i++) {
  const s = rs.status();
  if (s.members && s.members.some(m => m.stateStr === "PRIMARY")) break;
  sleep(1000);
}
load("/scripts/estado.js");
