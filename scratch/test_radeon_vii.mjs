import { spawn } from 'child_process'
import { writeFileSync } from 'fs'

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const chrome = spawn(chromePath, [
  '--headless=new',
  '--remote-debugging-port=9227',
  '--disable-gpu-sandbox',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--window-size=1500,1000',
  'http://localhost:8080/builder'
])

async function run() {
  await new Promise(r => setTimeout(r, 4000))
  const targets = await fetch('http://127.0.0.1:9227/json').then(r => r.json())
  const pageTarget = targets.find(t => t.type === 'page')
  if (!pageTarget) {
    chrome.kill()
    return
  }

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl)
  let id = 1
  const pending = new Map()

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data)
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg)
      pending.delete(msg.id)
    }
  }

  const send = (method, params = {}) => new Promise((resolve) => {
    const msgId = id++
    pending.set(msgId, resolve)
    ws.send(JSON.stringify({ id: msgId, method, params }))
  })

  await new Promise(r => { ws.onopen = r })

  // Wait 4s for initial load
  await new Promise(r => setTimeout(r, 4000))

  // Open GPU drawer and select AMD Radeon RX 7800 XT
  const clickRes = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const rows = document.querySelectorAll('button[title*=\"Đổi linh kiện\"]');
        if (rows.length >= 5) {
          rows[4].click(); // 5th row is GPU
          return 'opened GPU drawer';
        }
        return 'no rows';
      })()
    `
  })
  console.log('Open drawer:', clickRes.result.value)

  // Wait 1.5s
  await new Promise(r => setTimeout(r, 1500))

  // Find Radeon card in the modal and click it
  const selectRes = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const buttons = Array.from(document.querySelectorAll('button'));
        const radeonBtn = buttons.find(b => /radeon|7800/i.test(b.innerText));
        if (radeonBtn) {
          radeonBtn.click();
          return 'selected radeon: ' + radeonBtn.innerText.slice(0, 40);
        }
        return 'radeon card not found';
      })()
    `
  })
  console.log('Select result:', selectRes.result.value)

  // Wait 3s for model load & render
  await new Promise(r => setTimeout(r, 3000))

  // Capture screenshot of AMD Radeon card mounted in case
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync('scratch/s_radeon_in_case.png', Buffer.from(shot.result.data, 'base64'))
  console.log('Saved scratch/s_radeon_in_case.png')

  ws.close()
  chrome.kill()
}

run().catch(e => {
  console.error(e)
  chrome.kill()
})
