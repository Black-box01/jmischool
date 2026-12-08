const WebSocket = require('ws');
(async () => {
  const res = await fetch('http://127.0.0.1:9222/json/new?http://localhost:3000/scratch_demo?v=7', { method: 'PUT' });
  const target = await res.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0; const pending = new Map();
  const send = (method, params = {}) => new Promise((resolve, reject) => { const msgId = ++id; pending.set(msgId, { resolve, reject }); ws.send(JSON.stringify({ id: msgId, method, params })); });
  ws.on('message', (raw) => { const msg = JSON.parse(raw.toString()); if (msg.id && pending.has(msg.id)) { const { resolve, reject } = pending.get(msg.id); pending.delete(msg.id); if (msg.error) reject(new Error(JSON.stringify(msg.error))); else resolve(msg.result); } });
  await new Promise((r) => ws.on('open', r));
  await send('Runtime.enable');
  await new Promise((r) => setTimeout(r, 4000));
  const out = await send('Runtime.evaluate', { expression: `JSON.stringify({
    cards: [...document.querySelectorAll('div')].filter(d => d.style.width === '85.6mm').length,
    firstStyle: [...document.querySelectorAll('div')].find(d => d.style.width === '85.6mm')?.getAttribute('style')?.slice(0, 120),
    title: !!document.querySelector('[title="Chinedu Okafor"]')
  })`, returnByValue: true });
  console.log(out.result.value);
  ws.close(); process.exit(0);
})();
