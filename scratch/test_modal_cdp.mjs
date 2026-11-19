import { spawn } from 'child_process'
import { writeFileSync } from 'fs'

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const chrome = spawn(chromePath, [
  '--headless=new',
  '--remote-debugging-port=9224',
  '--disable-gpu-sandbox',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--window-size=1500,1000',
  'http://localhost:8080/builder'
])

async function run() {
  await new Promise(r => setTimeout(r, 4000))
  const targets = await fetch('http://127.0.0.1:9224/json').then(r => r.json())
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

  // Wait 4s for initial load & products fetch
  await new Promise(r => setTimeout(r, 4000))

  // Click the first "Đổi linh kiện" button (Case change button)
  const clickRes = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const refreshButtons = document.querySelectorAll('button[title*="Đổi linh kiện"]');
        if (refreshButtons.length > 0) {
          refreshButtons[0].click();
          return 'clicked refresh on first item (case), found ' + refreshButtons.length;
        }
        return 'no refresh buttons';
      })()
    `
  })
  console.log('Click result:', clickRes.result.value)

  // Wait 1.5s for modal open animation
  await new Promise(r => setTimeout(r, 1500))

  // Capture screenshot of the opened modal
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync('scratch/s_modal_opened.png', Buffer.from(shot.result.data, 'base64'))
  console.log('Saved scratch/s_modal_opened.png')

  ws.close()
  chrome.kill()
}

run().catch(e => {
  console.error(e)
  chrome.kill()
})
