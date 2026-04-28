import { useSettingsStore } from '../store/settingsStore'

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models'
const MODEL = 'gemini-2.0-flash-lite'

function getApiKey(): string {
  return useSettingsStore.getState().geminiApiKey
}

export async function analyzeProductImage(base64Image: string, mimeType: string): Promise<string> {
  const apiKey = getApiKey()
  if (!apiKey) throw new Error('請先在設定頁填入 Gemini API Key')

  const response = await fetch(`${BASE_URL}/${MODEL}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Image,
            },
          },
          {
            text: '請用英文簡短描述這個產品圖片的特徵，包含：產品類型、主色調、材質感、風格氛圍。回答只需要一段話，100字以內，不要列點。',
          },
        ],
      }],
      generationConfig: { maxOutputTokens: 200 },
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Gemini API 錯誤 (${response.status})`)
  }

  const data = await response.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
}
