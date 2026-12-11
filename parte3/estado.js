// Muestra el rol de cada miembro del replica set
// Ejecutar: docker exec mongo1 mongosh --quiet /scripts/estado.js   (o desde mongo2/mongo3)

const st = rs.status();
print("Replica set: " + st.set + "   term: " + st.term);
print("SERVIDOR          ESTADO          SALUD");
st.members.forEach(m => {
  const estado = m.health === 1 ? m.stateStr : "(sin respuesta)";
  print(m.name.padEnd(18) + estado.padEnd(16) + (m.health === 1 ? "OK" : "CAÍDO"));
});
