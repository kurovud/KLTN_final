import { spawn } from 'child_process'
import { writeFileSync } from 'fs'

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const chrome = spawn(chromePath, [
  '--headless=new',
  '--remote-debugging-port=9226',
  '--disable-gpu-sandbox',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--window-size=1500,1000',
  'http://localhost:8080/builder'
])

async function run() {
  await new Promise(r => setTimeout(r, 4000))
  const targets = await fetch('http://127.0.0.1:9226/json').then(r => r.json())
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

  // Move explode slider to 0.75
  const explodeRes = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const slider = document.querySelector('input[type="range"]');
        if (slider) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          setter.call(slider, '0.75');
          slider.dispatchEvent(new Event('input', { bubbles: true }));
          slider.dispatchEvent(new Event('change', { bubbles: true }));
          return 'set slider to 0.75';
        }
        return 'no slider found';
      })()
    `
  })
  console.log('Slider result:', explodeRes.result.value)

  // Wait 2.5s for spring animation
  await new Promise(r => setTimeout(r, 2500))

  // Capture screenshot of exploded view
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync('scratch/s_exploded_view.png', Buffer.from(shot.result.data, 'base64'))
  console.log('Saved scratch/s_exploded_view.png')

  ws.close()
  chrome.kill()
}

run().catch(e => {
  console.error(e)
  chrome.kill()
})
