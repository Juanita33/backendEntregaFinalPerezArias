import { Router } from 'express';

const router = Router();

router.post('/', (req, res) => {
  const { title, price,  } = req.body;
  const pm = req.app.locals.productsManager;
  const io = req.app.locals.io;

  const created = pm.create({ title, price,  });

  // Emitimos actualización global
  io.emit('products:update', pm.getAll());

  res.redirect('/');
});

router.delete('/:pid', (req, res) => {
  const { pid } = req.params;
  const pm = req.app.locals.productsManager;
  const io = req.app.locals.io;

  const ok = pm.delete(pid);
  if (!ok) return res.status(404).json({ status: 'error', error: 'Not found' });

  // Emitimos actualización global
  io.emit('products:update', pm.getAll());

  res.json({ status: 'success' });
});

export default router;
