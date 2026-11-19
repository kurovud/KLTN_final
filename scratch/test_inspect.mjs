import { spawn } from 'child_process'
import { writeFileSync } from 'fs'

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const chrome = spawn(chromePath, [
  '--headless=new',
  '--remote-debugging-port=9223',
  '--disable-gpu-sandbox',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--window-size=1500,1000',
  'http://localhost:8080/builder'
])

async function run() {
  await new Promise(r => setTimeout(r, 4000))
  const targets = await fetch('http://127.0.0.1:9223/json').then(r => r.json())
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

  // Wait 4s
  await new Promise(r => setTimeout(r, 4000))

  // Click the Eye button on GPU (5th eye button)
  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const eyeButtons = document.querySelectorAll('button[title*="Soi 360"]');
        if (eyeButtons.length >= 5) {
          eyeButtons[4].click(); // GPU is 5th step
          return 'clicked GPU inspect';
        }
        if (eyeButtons.length > 0) {
          eyeButtons[0].click();
          return 'clicked first inspect';
        }
        return 'no eye button';
      })()
    `
  })

  // Wait 2s for animation
  await new Promise(r => setTimeout(r, 2000))

  // Capture screenshot
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync('scratch/s_inspect_gpu.png', Buffer.from(shot.result.data, 'base64'))

  ws.close()
  chrome.kill()
}

run().catch(e => {
  console.error(e)
  chrome.kill()
})
