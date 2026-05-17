const http = require('http');
const app = require('./rest');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 3000;
const server = http.createServer(app);
const io = new Server(server);

let secretNumber = Math.floor(Math.random() * 100) + 1;
const history = [];

function addHistory(message) {
  history.push(message);
  if (history.length > 20) history.shift();
}

io.on('connection', (socket) => {
  socket.emit('history', history);

  socket.on('join', (username) => {
    socket.username = username || 'Гость';

    const msg = {
      user: 'Система',
      text: `${socket.username} подключился к игре`
    };

    addHistory(msg);
    io.emit('message', msg);
    io.emit('players', io.sockets.sockets.size);
  });

  socket.on('chat message', (text) => {
    if (!text || !socket.username) return;

    const guess = parseInt(text);
    let gameText = text;

    if (!isNaN(guess)) {
      if (guess < secretNumber) {
        gameText = `${text} — загаданное число больше`;
      } else if (guess > secretNumber) {
        gameText = `${text} — загаданное число меньше`;
      } else {
        gameText = `${text} — УГАДАЛ ЧИСЛО! 🎉`;
        secretNumber = Math.floor(Math.random() * 100) + 1;

        const winMsg = {
          user: 'Система',
          text: `${socket.username} победил! Новое число уже загадано.`
        };

        addHistory(winMsg);
        io.emit('message', winMsg);
      }
    }

    const msg = {
      user: socket.username,
      text: gameText
    };

    addHistory(msg);
    io.emit('message', msg);
  });

  socket.on('disconnect', () => {
    if (socket.username) {
      const msg = {
        user: 'Система',
        text: `${socket.username} отключился`
      };

      addHistory(msg);
      io.emit('message', msg);
      io.emit('players', io.sockets.sockets.size - 1);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server started: http://localhost:${PORT}`);
});
