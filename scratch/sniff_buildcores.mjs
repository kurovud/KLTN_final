import { spawn } from 'child_process'

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const chrome = spawn(chromePath, [
  '--headless=new',
  '--remote-debugging-port=9224',
  '--disable-gpu-sandbox',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--window-size=1500,1000',
  'https://buildcores.com/new-build'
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
  const networkUrls = []

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data)
    if (msg.method === 'Network.requestWillBeSent') {
      const url = msg.params.request.url
      networkUrls.push(url)
      if (url.match(/\.(glb|gltf|bin|obj|fbx|json|png|jpg|webp)/i) || url.includes('3d') || url.includes('model') || url.includes('api')) {
        console.log('[REQ]', url)
      }
    }
  }

  await new Promise(r => { ws.onopen = r })
  let id = 1
  ws.send(JSON.stringify({ id: id++, method: 'Network.enable' }))
  ws.send(JSON.stringify({ id: id++, method: 'Page.enable' }))

  await new Promise(r => setTimeout(r, 6000))
  console.log(`Total requests captured: ${networkUrls.length}`)

  ws.close()
  chrome.kill()
}

run().catch(e => {
  console.error(e)
  chrome.kill()
})
