import { spawn } from 'child_process'
import { writeFileSync } from 'fs'

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const chrome = spawn(chromePath, [
  '--headless=new',
  '--remote-debugging-port=9228',
  '--disable-gpu-sandbox',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--window-size=1500,1000',
  'https://www.buildcores.com/new-build'
])

async function run() {
  await new Promise(r => setTimeout(r, 4000))
  const targets = await fetch('http://127.0.0.1:9228/json').then(r => r.json())
  const pageTarget = targets.find(t => t.type === 'page')
  if (!pageTarget) {
    chrome.kill()
    return
  }

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl)
  const captured3dUrls = []

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data)
    if (msg.method === 'Network.requestWillBeSent') {
      const url = msg.params.request.url
      if (!url.includes('bing.com') && !url.includes('google') && !url.includes('clarity.ms') && !url.includes('_next/static/chunks')) {
        console.log('[ALL REQ]', url)
      }
      if (url.match(/\.(glb|gltf|bin|draco|hdr|env|obj|fbx)/i) || url.includes('3d-assets') || url.includes('/models/')) {
        console.log('[>>> 3D MODEL FILE <<<]', url)
        captured3dUrls.push(url)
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

  await new Promise(r => setTimeout(r, 3000))

  // Accept cookies
  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button'));
        const accept = btns.find(b => b.textContent.includes('Accept'));
        if (accept) accept.click();
      })()
    `
  })
  await new Promise(r => setTimeout(r, 1000))

  // Click "+ Add Case"
  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button'));
        const addCase = btns.find(b => b.textContent && b.textContent.includes('Add Case'));
        if (addCase) addCase.click();
      })()
    `
  })

  await new Promise(r => setTimeout(r, 3000))

  // Click first "+ Add to build" button
  const addRes = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button'));
        const addToBuild = btns.find(b => b.textContent && b.textContent.includes('Add to build'));
        if (addToBuild) {
          addToBuild.click();
          return 'clicked add to build: ' + addToBuild.closest('div').textContent.slice(0, 40);
        }
        return 'not found';
      })()
    `,
    returnByValue: true
  })
  console.log('Add to build result:', addRes.result?.value)

  // Wait 10 seconds for 3D engine and assets to load!
  await new Promise(r => setTimeout(r, 10000))

  const shot = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync('scratch/s_buildcores_with_case.png', Buffer.from(shot.result.data, 'base64'))
  writeFileSync('scratch/captured_3d_urls.json', JSON.stringify(captured3dUrls, null, 2))

  ws.close()
  chrome.kill()
}

run().catch(e => {
  console.error(e)
  chrome.kill()
})
