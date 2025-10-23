export class ProductsManager {
    #products = [];
    #nextId = 1;
  
    getAll() {
      return this.#products;
    }
  
    create({ title, price, thumbnail }) {
      const product = {
        id: this.#nextId++,
        title: String(title || '').trim(),
        price: Number(price) || 0,
         
      };
      this.#products.push(product);
      return product;
    }
  
    delete(id) {
      const idx = this.#products.findIndex(p => p.id === Number(id));
      if (idx === -1) return false;
      this.#products.splice(idx, 1);
      return true;
    }
  }
  