const WebSocket = require('ws');
const fs = require('fs');

(async () => {
  const res = await fetch('http://127.0.0.1:9222/json/new?http://localhost:3000/scratch_demo?v=6', { method: 'PUT' });
  const target = await res.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const msgId = ++id;
    pending.set(msgId, { resolve, reject });
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });
  ws.on('message', (raw) => {
    const msg = JSON.parse(raw.toString());
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  });
  await new Promise((r) => ws.on('open', r));
  await send('Page.enable');
  await send('Runtime.enable');
  await new Promise((r) => setTimeout(r, 5000));
  const expr = `(async () => {
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = '/html2canvas-test.min.js';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
    const el = document.querySelector('div[style*="85.6mm"]');
    const canvas = await window.html2canvas(el, { scale: 4, useCORS: true, backgroundColor: '#FBF7EC', logging: false });
    return canvas.toDataURL('image/png');
  })()`;
  const out = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (out.exceptionDetails) {
    console.error(JSON.stringify(out.exceptionDetails));
  } else {
    const data = out.result.value.replace(/^data:image\/png;base64,/, '');
    fs.writeFileSync('C:/Users/Black-Box/AppData/Local/Temp/opencode/scratch-canvas.png', Buffer.from(data, 'base64'));
    console.log('saved', data.length);
  }
  ws.close();
  process.exit(0);
})();
