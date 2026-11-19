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
  'https://www.buildcores.com/new-build'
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
  const allReqs = []

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data)
    if (msg.method === 'Network.requestWillBeSent') {
      const url = msg.params.request.url
      allReqs.push(url)
      if (url.includes('.glb') || url.includes('.gltf') || url.includes('.bin') || url.includes('3d-assets') || url.includes('static.buildcores.com') || url.includes('models')) {
        console.log('[INTERESTING REQ]', url)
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

  // Wait 3s
  await new Promise(r => setTimeout(r, 3000))

  // Close the popup by clicking the 'x' close button
  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const xBtn = document.querySelector('button[aria-label="Close"], svg.lucide-x, div[role="dialog"] button');
        // Or find SVG close
        const svgs = Array.from(document.querySelectorAll('svg'));
        const closeSvg = svgs.find(s => s.innerHTML.includes('line') || s.classList.contains('lucide-x'));
        if (closeSvg && closeSvg.parentElement) closeSvg.parentElement.click();
      })()
    `
  })

  await new Promise(r => setTimeout(r, 1000))

  // Click "+ Add Case"
  const clickAddCase = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button'));
        const addCase = btns.find(b => b.textContent && b.textContent.includes('Add Case'));
        if (addCase) {
          addCase.click();
          return 'clicked Add Case';
        }
        return 'Add Case not found';
      })()
    `,
    returnByValue: true
  })
  console.log('Add Case:', clickAddCase.result?.value)

  await new Promise(r => setTimeout(r, 3000))

  const shot = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync('scratch/s_buildcores_add_case.png', Buffer.from(shot.result.data, 'base64'))

  ws.close()
  chrome.kill()
}

run().catch(e => {
  console.error(e)
  chrome.kill()
})
