import { Router } from 'express';
import { ProductModel } from '../../models/product.model.js';

const router = Router();

// Helper: parsea query "clave:valor"
function buildFilter(query) {
  if (!query) return {};
  const [k, ...rest] = String(query).split(':');
  const v = rest.join(':');
  if (!k || !v) return {};
  if (k === 'status') return { status: v === 'true' };
  if (k === 'category') return { category: v };
  // fallback: búsqueda por título contiene
  return { title: new RegExp(query, 'i') };
}

// ---------- GET /api/products (paginado + filtros + sort) ----------
router.get('/', async (req, res) => {
  try {
    const {
      limit = 10,
      page = 1,
      sort,  // asc | desc
      query
    } = req.query;

    const filter = buildFilter(query);

    // sort obj
    let sortOpt = {};
    if (sort === 'asc') sortOpt.price = 1;
    else if (sort === 'desc') sortOpt.price = -1;

    const options = {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      sort: sortOpt,
      lean: true
    };

    const result = await ProductModel.paginate(filter, options);

    // Link helpers
    const baseUrl = `${req.protocol}://${req.get('host')}${req.baseUrl}`;
    const buildLink = (p) =>
      `${baseUrl}?page=${p}&limit=${options.limit}` +
      (sort ? `&sort=${sort}` : '') +
      (query ? `&query=${encodeURIComponent(query)}` : '');

    res.json({
      status: 'success',
      payload: result.docs,
      totalPages: result.totalPages,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink: result.hasPrevPage ? buildLink(result.prevPage) : null,
      nextLink: result.hasNextPage ? buildLink(result.nextPage) : null
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error', error: err.message });
  }
});

// ---------- POST /api/products (crear producto) ----------
router.post('/', async (req, res) => {
  try {
    const { title, price, description, category, status, stock, thumbnail } = req.body;

    const created = await ProductModel.create({
      title,
      price,
      description,
      category,
      status,
      stock,
      thumbnail
    });

    // Si seguís usando websockets y guardaste io en app.locals, podés emitir:
    const io = req.app?.locals?.io;
    if (io) {
      const allProducts = await ProductModel.find().lean();
      io.emit('products:update', allProducts);
    }

    res.status(201).json({ status: 'success', payload: created });
  } catch (err) {
    console.error(err);
    res.status(400).json({ status: 'error', error: err.message });
  }
});

// ---------- GET /api/products/:pid (obtener uno) ----------
router.get('/:pid', async (req, res) => {
  try {
    const prod = await ProductModel.findById(req.params.pid).lean();
    if (!prod) {
      return res.status(404).json({ status: 'error', error: 'Product not found' });
    }
    res.json({ status: 'success', payload: prod });
  } catch (err) {
    console.error(err);
    res.status(400).json({ status: 'error', error: err.message });
  }
});

// ---------- DELETE /api/products/:pid ----------
router.delete('/:pid', async (req, res) => {
  try {
    const { pid } = req.params;

    const deleted = await ProductModel.findByIdAndDelete(pid);
    if (!deleted) {
      return res.status(404).json({ status: 'error', error: 'Not found' });
    }

    // Si usás websockets, emitimos lista actualizada
    const io = req.app?.locals?.io;
    if (io) {
      const allProducts = await ProductModel.find().lean();
      io.emit('products:update', allProducts);
    }

    res.json({ status: 'success' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ status: 'error', error: err.message });
  }
});

export default router;
