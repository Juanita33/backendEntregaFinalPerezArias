import mongoose from 'mongoose';


export async function connectMongo(uri) {
try {
await mongoose.connect(uri, { dbName: 'entregaFinal' });
console.log('✅ Mongo conectado');
} catch (err) {
console.error('❌ Error conectando a Mongo:', err.message);
process.exit(1);
}
}