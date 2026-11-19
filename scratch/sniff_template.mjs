import { spawn } from 'child_process'
import { writeFileSync, mkdirSync } from 'fs'

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const chrome = spawn(chromePath, [
  '--headless=new',
  '--remote-debugging-port=9226',
  '--disable-gpu-sandbox',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--window-size=1500,1000',
  'https://www.buildcores.com/new-build'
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
  const downloadedFiles = []

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data)
    if (msg.method === 'Network.requestWillBeSent') {
      const url = msg.params.request.url
      if (url.includes('.glb') || url.includes('.gltf') || url.includes('.bin') || url.includes('3d-assets') || url.includes('/models/')) {
        console.log('[FOUND 3D ASSET URL]', url)
        downloadedFiles.push(url)
      }
    }
  }

  await new Promise(r => { ws.onopen = r })
  let id = 1
  const send = (method, params = {}) => new Promise((resolve) => {
    const msgId = id++
    const handler = (event) => {
      const res = JSON.parse(event.data)
      if (res.id === msgId) {
        ws.removeEventListener('message', handler)
        resolve(res)
      }
    }
    ws.addEventListener('message', handler)
    ws.send(JSON.stringify({ id: msgId, method, params }))
  })

  await send('Network.enable')
  await send('Page.enable')

  // Accept cookies if present
  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btn = document.querySelector('button');
        const buttons = Array.from(document.querySelectorAll('button'));
        const accept = buttons.find(b => b.textContent.includes('Accept'));
        if (accept) accept.click();
      })()
    `
  })

  await new Promise(r => setTimeout(r, 2000))

  // Click "Use template"
  const clickRes = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const cards = Array.from(document.querySelectorAll('div, button'));
        const tpl = cards.find(el => el.textContent && el.textContent.includes('Use template') && el.children.length > 0);
        if (tpl) {
          tpl.click();
          return 'clicked template';
        }
        return 'template not found';
      })()
    `,
    returnByValue: true
  })
  console.log('Click template:', clickRes.result?.value)

  // Wait 10 seconds for 3D models to load
  await new Promise(r => setTimeout(r, 10000))

  const shot = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync('scratch/s_buildcores_rendered.png', Buffer.from(shot.result.data, 'base64'))
  writeFileSync('scratch/buildcores_urls.json', JSON.stringify(downloadedFiles, null, 2))
  console.log(`Saved screenshot and ${downloadedFiles.length} 3D asset URLs`)

  ws.close()
  chrome.kill()
}

run().catch(e => {
  console.error(e)
  chrome.kill()
})
