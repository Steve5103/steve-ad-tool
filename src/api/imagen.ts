import { useSettingsStore } from '../store/settingsStore'

// DALL-E 3 只支援這 3 種尺寸
type DalleSize = '1024x1024' | '1792x1024' | '1024x1792'

const SIZE_MAP: Record<string, DalleSize> = {
  '1:1':  '1024x1024',
  '4:5':  '1024x1792',  // 最接近 4:5 的直式
  '9:16': '1024x1792',  // 直式
  '16:9': '1792x1024',  // 橫式
}

function getClosestDalleSize(width: number, height: number): DalleSize {
  const ratio = width / height
  if (ratio > 1.2) return '1792x1024'
  if (ratio < 0.8) return '1024x1792'
  return '1024x1024'
}

export interface GenerateOptions {
  prompt: string
  aspectRatio: string
  count: number
  customWidth?: number
  customHeight?: number
}

export interface GeneratedImage {
  url: string
}

export async function generateImages(options: GenerateOptions): Promise<GeneratedImage[]> {
  const apiKey = useSettingsStore.getState().openaiApiKey
  if (!apiKey) throw new Error('請先在設定頁填入 OpenAI API Key')

  const size = options.aspectRatio === 'custom'
    ? getClosestDalleSize(options.customWidth || 1024, options.customHeight || 1024)
    : SIZE_MAP[options.aspectRatio] || '1024x1024'

  const results: GeneratedImage[] = []

  // DALL-E 3 每次只能生 1 張，多張要依序呼叫
  for (let i = 0; i < options.count; i++) {
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'dall-e-3',
        prompt: options.prompt,
        n: 1,
        size,
        response_format: 'b64_json',
        quality: 'standard',
      }),
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      const msg = (err as { error?: { message?: string } }).error?.message || `生成失敗 (${response.status})`
      throw new Error(msg)
    }

    const data = await response.json()
    const b64 = data.data?.[0]?.b64_json
    if (!b64) throw new Error('OpenAI 沒有回傳圖片')

    const binary = atob(b64)
    const bytes = new Uint8Array(binary.length)
    for (let j = 0; j < binary.length; j++) bytes[j] = binary.charCodeAt(j)
    const blob = new Blob([bytes], { type: 'image/png' })
    results.push({ url: URL.createObjectURL(blob) })
  }

  return results
}
