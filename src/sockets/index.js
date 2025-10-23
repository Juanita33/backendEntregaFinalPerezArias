export function registerSocketHandlers(io, productsManager) {
    io.on('connection', socket => {
      // Al conectar, mandamos el estado inicial
      socket.emit('products:init', productsManager.getAll());
  
      // Crear producto vía socket
      socket.on('product:new', ({ title, price  }) => {
        productsManager.create({ title, price });
        io.emit('products:update', productsManager.getAll());
      });
  
      // Eliminar producto vía socket
      socket.on('product:delete', ({ id }) => {
        productsManager.delete(id);
        io.emit('products:update', productsManager.getAll());
      });
    });
  }
  