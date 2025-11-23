import http from 'http';
import { buildApp } from './app.js';
import { connectMongo } from './db/mongo.js';

// Conectar Mongo
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/backendEntregaFinalPerezArias';
await connectMongo(MONGO_URI);

// Construir app sin websockets
const app = buildApp();

// Crear servidor HTTP
const server = http.createServer(app);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
