const form = document.getElementById('form');
const nameInput = document.getElementById('name');
const priceInput = document.getElementById('price');
const list = document.getElementById('list');


let currentPage = 1;
let currentSearch = '';
let currentSort = '';
const LIMIT = 3;


async function loadItems() {
  const params = new URLSearchParams({
    page: currentPage,
    limit: LIMIT,
    search: currentSearch,
    sort: currentSort
  });

  const res = await fetch('/items?' + params.toString());
  const data = await res.json();

  list.innerHTML = '';

  data.items.forEach(item => {
    const div = document.createElement('div');
    div.className = 'item';

    div.innerHTML = `
      ${item.name} - ${item.price}
      <button onclick="deleteItem(${item.id})">Удалить</button>
    `;

    list.appendChild(div);
  });

  renderPagination(data.totalPages, data.currentPage);
}


function renderPagination(totalPages, activePage) {
  const paginationDiv = document.getElementById('pagination');
  paginationDiv.innerHTML = '';

  if (totalPages <= 1) return;

  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement('button');
    btn.textContent = i;
    btn.style.margin = '2px';
    if (i === activePage) {
      btn.style.fontWeight = 'bold';
      btn.style.textDecoration = 'underline';
    }
    btn.addEventListener('click', () => {
      currentPage = i;
      loadItems();
    });
    paginationDiv.appendChild(btn);
  }
}


async function deleteItem(id) {
  await fetch('/items/' + id, { method: 'DELETE' });
  currentPage = 1;
  loadItems();
}


form.addEventListener('submit', async (e) => {
  e.preventDefault();

  let valid = true;

  
  nameInput.classList.remove('error');
  priceInput.classList.remove('error');

  
  if (!nameInput.value.trim()) {
    nameInput.classList.add('error');
    valid = false;
  }

  
  if (!priceInput.value || priceInput.value <= 0) {
    priceInput.classList.add('error');
    valid = false;
  }

  if (!valid) return;

  
  await fetch('/items', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: nameInput.value,
      price: priceInput.value
    })
  });

  
  form.reset();

  currentPage = 1;
  loadItems();
});


document.getElementById('searchInput').addEventListener('input', function () {
  currentSearch = this.value;
  currentPage = 1;
  loadItems();
});


document.getElementById('sortBtn').addEventListener('click', function () {
  if (currentSort === '' || currentSort === 'desc') {
    currentSort = 'asc';
    this.textContent = 'Сортировка: А→Я';
  } else {
    currentSort = 'desc';
    this.textContent = 'Сортировка: Я→А';
  }
  currentPage = 1;
  loadItems();
});


loadItems();