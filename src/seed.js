import { connectMongo } from './db/mongo.js';
import { ProductModel } from './models/product.model.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/backendEntregaFinalPerezArias';

async function runSeed() {
  try {
    console.log('Conectando a Mongo...');
    await connectMongo(MONGO_URI);

    // Limpia la colección (opcional)
    await ProductModel.deleteMany({});

    console.log('Cargando productos iniciales...');

    await ProductModel.insertMany([
      {
        title: 'Mouse Gamer',
        price: 15,
        category: 'Perifericos',
        status: true,
        stock: 20,
        thumbnail: '/static/uploads/MouseGamer.webp'
      },
      {
        title: 'Teclado Gamer',
        price: 30,
        category: 'Perifericos',
        status: true,
        stock: 15,
        thumbnail: '/static/uploads/TecladoGamer.webp'
      },
      {
        title: 'Audifonos Gamer',
        price: 25,
        category: 'Audio',
        status: true,
        stock: 10,
        thumbnail: '/static/uploads/AudifonosGamer.webp'
      }
    ]);

    console.log('✅ Seed cargado correctamente.');
    process.exit(0);

  } catch (err) {
    console.error('❌ Error ejecutando seed:', err);
    process.exit(1);
  }
}

runSeed();
