import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { buildApp } from './app.js';
import { registerSocketHandlers } from './sockets/index.js';
import { ProductsManager } from './productsManager.js';

const productsManager = new ProductsManager();

// Semillas con imágenes


productsManager.create({
    title: 'Mouse Logitech',
    price: 15,
    
  });
  productsManager.create({
    title: 'Teclado ',
    price: 30,
    
  });
  
  console.log('SEED ->', productsManager.getAll());
  
  
  
  

const io = new SocketIOServer({
  // opciones si necesitas cors, etc.
});

const app = buildApp(io);

// Hacemos accesible el manager desde app
app.locals.productsManager = productsManager;

const server = http.createServer(app);
io.attach(server); // Vincula Socket.IO al mismo server HTTP

registerSocketHandlers(io, productsManager);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
