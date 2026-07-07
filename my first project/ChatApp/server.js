/**
 * 最简版通讯App后端服务
 * 功能：WebSocket消息转发、用户管理、消息存储（内存）
 */

const WebSocket = require('ws');
const http = require('http');
const { v4: uuidv4 } = require('uuid');

// 数据存储（内存）
const users = new Map();
const messages = [];

// HTTP服务器
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    status: 'running',
    onlineUsers: users.size,
    totalMessages: messages.length
  }));
});

// WebSocket服务器
const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
  let currentUser = null;

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data);
      handleMessage(ws, msg, currentUser);
    } catch (e) {
      sendToClient(ws, { type: 'error', message: '消息格式错误' });
    }
  });

  ws.on('close', () => {
    if (currentUser) {
      users.delete(currentUser.userId);
      broadcastUserList();
    }
  });
});

function handleMessage(ws, msg, currentUserRef) {
  switch (msg.type) {
    case 'login':
      const userId = uuidv4();
      const user = { userId, nickname: msg.nickname || `用户${userId.substr(0, 6)}`, ws };
      users.set(userId, user);
      sendToClient(ws, { type: 'loginSuccess', userId, nickname: user.nickname });
      broadcastUserList();
      break;
      
    case 'chat':
      const message = {
        msgId: uuidv4(),
        fromId: msg.fromId,
        fromName: msg.fromName,
        toId: msg.toId,
        content: msg.content,
        timestamp: Date.now()
      };
      messages.push(message);
      if (messages.length > 100) messages.shift();
      
      const targetUser = users.get(msg.toId);
      if (targetUser && targetUser.ws.readyState === WebSocket.OPEN) {
        sendToClient(targetUser.ws, { type: 'newMessage', message });
      }
      
      const fromUser = users.get(msg.fromId);
      if (fromUser && fromUser.ws.readyState === WebSocket.OPEN) {
        sendToClient(fromUser.ws, { type: 'messageSent', msgId: message.msgId });
      }
      break;
      
    case 'getUsers':
      const userList = Array.from(users.values()).map(u => ({ userId: u.userId, nickname: u.nickname }));
      sendToClient(ws, { type: 'userList', users: userList });
      break;
  }
}

function sendToClient(ws, data) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function broadcastUserList() {
  const userList = Array.from(users.values()).map(u => ({ userId: u.userId, nickname: u.nickname }));
  broadcast({ type: 'userList', users: userList });
}

function broadcast(data) {
  const dataStr = JSON.stringify(data);
  users.forEach(user => {
    if (user.ws.readyState === WebSocket.OPEN) {
      user.ws.send(dataStr);
    }
  });
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 服务器启动成功！`);
  console.log(`📡 WebSocket: ws://localhost:${PORT}`);
});
