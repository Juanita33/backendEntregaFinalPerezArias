// @ts-nocheck
import { Router } from 'express';
import { ProductModel } from '../models/product.model.js';
import { CartModel } from '../models/cart.model.js';

const views = Router();

// HOME → redirige a /products
views.get('/', (req, res) => {
  res.redirect('/products');
});

// LISTA DE PRODUCTOS CON PAGINACIÓN
views.get('/products', async (req, res) => {
  const { limit = 10, page = 1, sort, query } = req.query;

  // Ordenamiento
  let sortOpt = {};
  if (sort === 'asc') sortOpt.price = 1;
  else if (sort === 'desc') sortOpt.price = -1;

  // Filtro
  const [k, ...rest] = String(query || '').split(':');
  const v = rest.join(':');
  const filter = !query
    ? {}
    : (k === 'status'
        ? { status: v === 'true' }
        : k === 'category'
        ? { category: v }
        : { title: new RegExp(query, 'i') }
      );

  // Paginación
  const result = await ProductModel.paginate(filter, {
    page: Number(page) || 1,
    limit: Number(limit) || 10,
    sort: sortOpt,
    lean: true
  });

  // Buscar un carrito existente o crear uno nuevo
  let cart = await CartModel.findOne().lean();
  if (!cart) {
    cart = await CartModel.create({ products: [] });
  }

  // Links para paginación
  const baseUrl =
    `/products?limit=${limit}` +
    (sort ? `&sort=${sort}` : '') +
    (query ? `&query=${encodeURIComponent(query)}` : '');

  res.render('products', {
    title: 'Productos',
    products: result.docs,
    totalPages: result.totalPages,
    page: result.page,
    hasPrevPage: result.hasPrevPage,
    hasNextPage: result.hasNextPage,
    prevLink: result.hasPrevPage ? `${baseUrl}&page=${result.prevPage}` : null,
    nextLink: result.hasNextPage ? `${baseUrl}&page=${result.nextPage}` : null,
    query,
    sort,
    limit,
    cartId: cart._id
  });
});

// DETALLE DE PRODUCTO
views.get('/products/:pid', async (req, res) => {
  const prod = await ProductModel.findById(req.params.pid).lean();
  if (!prod) {
    return res.status(404).render('404', { title: 'No encontrado' });
  }

  // Buscar un carrito existente o crear uno nuevo
  let cart = await CartModel.findOne().lean();
  if (!cart) {
    cart = await CartModel.create({ products: [] });
  }

  res.render('productDetail', {
    title: prod.title,
    product: prod,
    cartId: cart._id
  });
});

// VISTA DEL CARRITO
views.get('/carts/:cid', async (req, res) => {
  try {
    const cart = await CartModel.findById(req.params.cid)
      .populate('products.product')
      .lean();

    if (!cart) {
      return res.status(404).render('404', { title: 'Carrito no encontrado' });
    }

    res.render('cart', {
      title: `Carrito ${cart._id}`,
      cart
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('500', { title: 'Error del servidor' });
  }
});

export default views;



