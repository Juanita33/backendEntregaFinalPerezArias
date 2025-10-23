import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const router = Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Storage: guarda en src/public/uploads 
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'public', 'uploads')); 
  },
  filename: (req, file, cb) => {
    
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9\-_\s]/g, '')
      .replace(/\s+/g, '-');
    cb(null, `${base || 'img'}-${Date.now()}${ext}`);
  }
});

// Filtro de tipo de archivo (solo imágenes)
function fileFilter(req, file, cb) {
  if (/^image\/(png|jpe?g|gif|webp)$/i.test(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten imágenes (png, jpg, jpeg, gif, webp)'));
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// ---------- POST /api/products (con imagen opcional) ----------
router.post('/', upload.single('thumbnailFile'), (req, res) => {
  const { title, price, thumbnailUrl } = req.body;   
  const pm = req.app.locals.productsManager;
  const io = req.app.locals.io;

 
  let thumbnail = '';
  if (req.file) {
    thumbnail = `/static/uploads/${req.file.filename}`;
  } else if (thumbnailUrl && thumbnailUrl.trim()) {
    thumbnail = thumbnailUrl.trim();
  }

  pm.create({ title, price, thumbnail });

  io.emit('products:update', pm.getAll());

  // Volvemos al Home 
  res.redirect('/');
});

// ---------- DELETE /api/products/:pid (sin tocar archivos) ----------
router.delete('/:pid', (req, res) => {
  const { pid } = req.params;
  const pm = req.app.locals.productsManager;
  const io = req.app.locals.io;

  const ok = pm.delete(pid);
  if (!ok) return res.status(404).json({ status: 'error', error: 'Not found' });

  io.emit('products:update', pm.getAll());
  res.json({ status: 'success' });
});

export default router;
