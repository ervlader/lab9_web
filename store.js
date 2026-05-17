
const fs = require('fs');
const file = './db.json';

function read() {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function write(data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

module.exports = {

  getAll() {
    return read();
  },

  getById(id) {
    return read().find(x => x.id == id);
  },

  addItem(item) {
    const data = read();

    const newId = data.length > 0
      ? Math.max(...data.map(x => x.id)) + 1
      : 1;

    const newItem = {
      id: newId,
      name: item.name,
      price: Number(item.price)
    };

    data.push(newItem);
    write(data);

    return newItem;
  },

  updateItem(id, item) {
    const data = read();
    const index = data.findIndex(x => x.id == id);

    if (index === -1) return null;

    data[index] = {
      ...data[index],
      name: item.name,
      price: Number(item.price)
    };

    write(data);
    return data[index];
  },

  deleteItem(id) {
    const data = read();
    const newData = data.filter(x => x.id != id);

    if (data.length === newData.length) return false;

    write(newData);
    return true;
  }

};

