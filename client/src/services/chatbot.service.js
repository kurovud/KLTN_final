import { getApiBaseUrls, requestJson } from './api.js'

export async function trainChatbot(texts) {
  const { data } = await requestJson('post', '/chatbot/train', { data: { texts } })
  return data
}

export async function askChatbot(question) {
  const { data } = await requestJson('post', '/chatbot/ask', { data: { question } })
  return data
}

export async function streamChatbot(question, onChunk) {
  let lastError = null

  for (const baseURL of getApiBaseUrls()) {
    try {
      const response = await fetch(`${baseURL}/chatbot/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(localStorage.getItem('token') ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {})
        },
        body: JSON.stringify({ question })
      })

      if (!response.ok || !response.body) {
        if (response.status >= 400 && response.status < 500) {
          throw new Error('Không thể kết nối tới chatbot')
        }
        throw new Error('Không thể kết nối tới chatbot')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder('utf-8')
      let done = false
      while (!done) {
        const result = await reader.read()
        done = result.done
        if (result.value) {
          onChunk(decoder.decode(result.value, { stream: true }))
        }
      }
      return
    } catch (error) {
      lastError = error
      if (error?.response) {
        throw error
      }
    }
  }

  throw lastError || new Error('Không thể kết nối tới chatbot')
}
