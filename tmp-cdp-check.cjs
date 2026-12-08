const WebSocket = require('ws');

(async () => {
  const res = await fetch('http://127.0.0.1:9222/json/new?http://localhost:3000/scratch_demo', { method: 'PUT' });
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
  const expr = `(() => {
    const el = document.querySelector('[title="Chinedu Okafor"]');
    const pin = [...document.querySelectorAll('div')].find(d => d.textContent === '482916' && d.style.fontFamily);
    const card = el && el.closest('div[style*="85.6mm"]');
    return JSON.stringify({
      name: el ? { fs: el.style.fontSize, cw: el.clientWidth, sw: el.scrollWidth, parentW: el.parentElement.getBoundingClientRect().width } : null,
      pin: pin ? { fs: pin.style.fontSize, cw: pin.clientWidth, sw: pin.scrollWidth, text: pin.textContent } : null,
      card: card ? { w: card.getBoundingClientRect().width, h: card.getBoundingClientRect().height } : null,
      dpr: window.devicePixelRatio
    });
  })()`;
  const out = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  console.log(out.result.value);
  ws.close();
  process.exit(0);
})();
