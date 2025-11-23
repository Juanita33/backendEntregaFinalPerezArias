import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { engine } from 'express-handlebars';
import methodOverride from 'method-override';


import productsApiRouter from './routes/api/products.router.js';
import cartsApiRouter from './routes/api/carts.router.js';
import viewsRouter from './routes/views.router.js';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function buildApp() {
  const app = express();

  // Motor de plantillas Handlebars con helpers
  app.engine('handlebars', engine({
    helpers: {
      eq: (a, b) => a === b,
      multiply: (a, b) => Number(a) * Number(b)
    }
  }));
  app.set('view engine', 'handlebars');
  app.set('views', path.join(__dirname, 'views'));

  // Middlewares
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(methodOverride('_method'));
  app.use('/static', express.static(path.join(__dirname, 'public')));

  // Routers
  app.use('/', viewsRouter);                // vistas: /products, /products/:pid, /carts/:cid, etc.
  app.use('/api/products', productsApiRouter); // API productos (Mongo + paginate)
  app.use('/api/carts', cartsApiRouter);       // API carts (Mongo + populate)

  return app;
}
