/**
 * 交互式聊天客户端
 * 在命令行中进行实时聊天
 */

const WebSocket = require('ws');
const readline = require('readline');

const SERVER_URL = 'ws://localhost:3000';
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

let ws = null;
let userId = '';
let nickname = '';
let targetUserId = '';
let targetNickname = '';

console.log('🚀 ChatApp 交互式聊天客户端\n');
rl.question('请输入您的昵称: ', (name) => {
  nickname = name.trim() || '匿名用户';
  connect();
});

function connect() {
  console.log('\n🔌 正在连接服务器...');
  ws = new WebSocket(SERVER_URL);
  
  ws.on('open', () => {
    console.log('✅ 已连接到服务器!\n');
    ws.send(JSON.stringify({ type: 'login', nickname }));
  });
  
  ws.on('message', (data) => {
    const msg = JSON.parse(data);
    handleMessage(msg);
  });
  
  ws.on('close', () => {
    console.log('\n🔌 连接已关闭');
    process.exit(0);
  });
}

function handleMessage(msg) {
  switch(msg.type) {
    case 'loginSuccess':
      userId = msg.userId;
      console.log(`👤 登录成功! 欢迎, ${msg.nickname}\n`);
      setTimeout(() => ws.send(JSON.stringify({ type: 'getUsers' })), 500);
      break;
      
    case 'userList':
      const others = msg.users.filter(u => u.userId !== userId);
      if (others.length === 0) {
        console.log('⏳ 暂无其他在线用户，等待中...');
        console.log('💡 提示: 再开一个终端运行此程序来测试聊天\n');
        setInterval(() => ws.send(JSON.stringify({ type: 'getUsers' })), 3000);
      } else if (!targetUserId) {
        targetUserId = others[0].userId;
        targetNickname = others[0].nickname;
        console.log(`\n💬 自动选择聊天对象: ${targetNickname}\n`);
        console.log('📝 现在可以开始聊天了，输入消息按回车发送');
        console.log('📝 输入 /quit 退出\n');
        startChat();
      }
      break;
      
    case 'newMessage':
      const message = msg.message;
      if (message.toId === userId) {
        console.log(`\n📩 [${message.fromName}]: ${message.content}`);
        process.stdout.write('> ');
      }
      break;
  }
}

function startChat() {
  rl.setPrompt('> ');
  rl.prompt();
  rl.on('line', (line) => {
    const input = line.trim();
    if (input === '/quit') {
      console.log('\n👋 再见!');
      ws.close();
      rl.close();
      return;
    }
    if (input && targetUserId) {
      ws.send(JSON.stringify({
        type: 'chat',
        fromId: userId,
        fromName: nickname,
        toId: targetUserId,
        content: input
      }));
      console.log(`📤 [我]: ${input}`);
    }
    rl.prompt();
  });
}

process.on('SIGINT', () => {
  console.log('\n👋 再见!');
  if (ws) ws.close();
  rl.close();
});
