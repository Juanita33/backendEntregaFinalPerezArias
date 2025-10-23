import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { engine } from 'express-handlebars';
import productsRouter from './routes/products.router.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function buildApp(io) {
  const app = express();

  
  app.locals.io = io;

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use('/static', express.static(path.join(__dirname, 'public')));

  // Handlebars
  app.engine('handlebars', engine());
  app.set('view engine', 'handlebars');
  app.set('views', path.join(__dirname, 'views'));

  // Vistas
  app.get('/', (req, res) => {
    
    const products = req.app.locals.productsManager.getAll();
    res.render('home', { products, title: 'Home' });
  });

  app.get('/realtimeproducts', (req, res) => {
    res.render('realTimeProducts', { title: 'Tiempo Real' });
  });

  // API productos
  app.use('/api/products', productsRouter);

  return app;
}
