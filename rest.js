
const express = require('express');
const bodyParser = require('body-parser');
const store = require('./store');

const app = express();


app.use(bodyParser.json());
app.use(express.static('public'));


app.set('view engine', 'ejs');




app.get('/chat', (req, res) => {
  res.render('chat');
});

app.get('/', (req, res) => {
  const items = store.getAll();
  res.render('index', { items });
});



app.get('/items', (req, res) => {
  let items = store.getAll();

  
  const search = req.query.search || '';
  if (search.trim()) {
    items = items.filter(item =>
      item.name.toLowerCase().includes(search.trim().toLowerCase())
    );
  }

 
  const sort = req.query.sort;
  if (sort === 'asc') {
    items = items.slice().sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === 'desc') {
    items = items.slice().sort((a, b) => b.name.localeCompare(a.name));
  }

  
  const limit = parseInt(req.query.limit) || 5;
  const page = parseInt(req.query.page) || 1;
  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / limit);
  const start = (page - 1) * limit;
  const paginatedItems = items.slice(start, start + limit);

  res.json({
    items: paginatedItems,
    totalItems,
    totalPages,
    currentPage: page
  });
});



app.get('/items/:id', (req, res) => {
  const item = store.getById(req.params.id);

  if (!item) {
    return res.status(404).json({ error: 'Запись не найдена' });
  }

  res.json(item);
});



app.post('/items', (req, res) => {
  const data = req.body;

  
  if (!data || Object.keys(data).length === 0) {
    return res.status(400).json({ error: 'Пустые данные' });
  }

  if (!data.name || data.name.trim() === '') {
    return res.status(400).json({ error: 'Поле name обязательно' });
  }

  if (!data.price || data.price <= 0) {
    return res.status(400).json({ error: 'Цена должна быть больше 0' });
  }

  const newItem = store.addItem(data);

  res.status(201).json({
    message: 'Добавлено',
    item: newItem
  });
});



app.put('/items/:id', (req, res) => {
  const id = req.params.id;
  const data = req.body;

  if (!data || Object.keys(data).length === 0) {
    return res.status(400).json({ error: 'Пустые данные' });
  }

  if (data.name && data.name.trim() === '') {
    return res.status(400).json({ error: 'Название не может быть пустым' });
  }

  if (data.price && data.price <= 0) {
    return res.status(400).json({ error: 'Цена должна быть больше 0' });
  }

  const updated = store.updateItem(id, data);

  if (!updated) {
    return res.status(404).json({ error: 'Запись не найдена' });
  }

  res.json({
    message: 'Обновлено',
    item: updated
  });
});



app.delete('/items/:id', (req, res) => {
  const deleted = store.deleteItem(req.params.id);

  if (!deleted) {
    return res.status(404).json({ error: 'Запись не найдена' });
  }

  res.json({ message: 'Удалено' });
});


module.exports = app;

