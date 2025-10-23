const socket = io();

const $listado = document.getElementById('listado');
const $formCreate = document.getElementById('form-create');
const $formDelete = document.getElementById('form-delete');

function render(products) {
  if (!Array.isArray(products) || products.length === 0) {
    listado.innerHTML = '<em>Sin productos aún.</em>';
    return;
  }
  const rows = products.map(p => `
    <tr>
      <td>${p.id}</td>
      <td>${p.title}</td>
      <td>$${p.price}</td>
      <td>
        ${p.thumbnail
          ? `<img src="${p.thumbnail}" width="70" loading="lazy" referrerpolicy="no-referrer"
                  onerror="this.onerror=null;this.src='https://placehold.co/70x40?text=No+img';">`
          : `<span class="contrast">No img</span>`}
      </td>
    </tr>
  `).join('');

  listado.innerHTML = `
    <table role="grid">
      <thead><tr><th>ID</th><th>Título</th><th>Precio</th><th>Imagen</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

socket.on('connect', () => {
  console.log('WS conectado');
});

socket.on('products:init', render);
socket.on('products:update', render);

// Crear producto por WS
$formCreate.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const price = Number(document.getElementById('price').value);
  

  if (!title || isNaN(price)) return;
  socket.emit('product:new', { title, price,  });
  e.target.reset();
});

// Eliminar producto por WS
$formDelete.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = Number(document.getElementById('pid').value);
  if (!id) return;
  socket.emit('product:delete', { id });
  e.target.reset();
});

function showMessage(msg) {
  const div = document.createElement('div');
  div.textContent = msg;
  div.style.position = 'fixed';
  div.style.bottom = '20px';
  div.style.right = '20px';
  div.style.background = '#0a0';
  div.style.color = 'white';
  div.style.padding = '10px 15px';
  div.style.borderRadius = '8px';
  div.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 2000);
}

socket.on('products:update', (products) => {
  render(products);
  showMessage('✅ Lista actualizada');
});