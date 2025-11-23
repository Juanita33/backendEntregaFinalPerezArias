import { Router } from 'express';
import { CartModel } from '../../models/cart.model.js';
import mongoose from 'mongoose';


const router = Router();


// Crear cart vacío (si no existía alguno)
router.post('/', async (req, res) => {
const cart = await CartModel.create({ products: [] });
res.status(201).json({ status: 'success', payload: cart });
});


// Obtener cart con populate
router.get('/:cid', async (req, res) => {
try {
const cart = await CartModel.findById(req.params.cid)
.populate('products.product')
.lean();
if (!cart) return res.status(404).json({ status: 'error', error: 'Cart not found' });
res.json({ status: 'success', payload: cart });
} catch (err) {
res.status(400).json({ status: 'error', error: err.message });
}
});


// Agregar producto (o incrementar cantidad)
router.post('/:cid/products/:pid', async (req, res) => {
try {
const { cid, pid } = req.params;
const q = Number(req.body.quantity) || 1;


const cart = await CartModel.findById(cid);
if (!cart) return res.status(404).json({ status: 'error', error: 'Cart not found' });


const idx = cart.products.findIndex(p => p.product.equals(new mongoose.Types.ObjectId(pid)));
if (idx >= 0) cart.products[idx].quantity += q;
else cart.products.push({ product: pid, quantity: q });


await cart.save();
res.json({ status: 'success', payload: cart });
} catch (err) {
res.status(400).json({ status: 'error', error: err.message });
}
});


// DELETE: eliminar un producto del cart
router.delete('/:cid/products/:pid', async (req, res) => {
try {
const { cid, pid } = req.params;
const cart = await CartModel.findById(cid);
if (!cart) return res.status(404).json({ status: 'error', error: 'Cart not found' });


cart.products = cart.products.filter(p => !p.product.equals(pid));
await cart.save();


res.json({ status: 'success' });
} catch (err) {
res.status(400).json({ status: 'error', error: err.message });
}
});


// DELETE: vaciar el cart completo
router.delete('/:cid', async (req, res) => {
    try {
    const { cid } = req.params;
    const cart = await CartModel.findById(cid);
    if (!cart) return res.status(404).json({ status: 'error', error: 'Cart not found' });
    
    
    cart.products = [];
    await cart.save();
    
    
    res.json({ status: 'success' });
    } catch (err) {
    res.status(400).json({ status: 'error', error: err.message });
    }
    });
    
    
    export default router;