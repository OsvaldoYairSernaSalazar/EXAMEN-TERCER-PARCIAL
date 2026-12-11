// Inicia un replica set de un solo miembro en el servidor donde se ejecuta.
// Uso: docker exec <contenedor> mongosh --quiet --eval "var RS='nombre', CFG=false" /scripts/init_rs.js

const host = require("os").hostname() + ":27017";
const conf = { _id: RS, members: [{ _id: 0, host: host }] };
if (CFG) conf.configsvr = true;

try {
  rs.initiate(conf);
  print(RS + ": iniciado en " + host);
} catch (e) {
  print(RS + ": " + e.message);
}
for (let i = 0; i < 60 && !db.hello().isWritablePrimary; i++) sleep(1000);
print(RS + " primario listo: " + db.hello().isWritablePrimary);
