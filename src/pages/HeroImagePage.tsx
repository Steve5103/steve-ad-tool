import { useState } from 'react'
import { Plus, X, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react'
import { buildHeroPrompt } from '../utils/imageUtils'
import { useHeroImageStore } from '../store/heroImageStore'

const BACKGROUND_OPTIONS = [
  { value: 'dark',  label: '深色質感背景' },
  { value: 'white', label: '白底乾淨' },
  { value: 'scene', label: '情境生活感' },
]

const PLATFORM_OPTIONS = [
  { value: 'meta',    label: 'Meta 廣告' },
  { value: 'ig',      label: 'IG 貼文' },
  { value: 'general', label: '通用電商' },
]

const SIZE_OPTIONS = [
  { value: '2000', label: '2000×2000（推薦）' },
  { value: '1080', label: '1080×1080' },
  { value: '1350', label: '1080×1350（4:5 直式）' },
]

export default function HeroImagePage() {
  const {
    productDesc: productName, setProductDesc: setProductName,
    title, setTitle,
    sellingPoints, setSellingPoints,
    platform, setPlatform,
    style: background, setStyle: setBackground,
    aspectRatio: size, setAspectRatio: setSize,
  } = useHeroImageStore()

  const [prompt, setPrompt] = useState('')
  const [generated, setGenerated] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const addSellingPoint = () => {
    if (sellingPoints.length < 5) setSellingPoints([...sellingPoints, ''])
  }

  const updateSellingPoint = (idx: number, val: string) => {
    const next = [...sellingPoints]
    next[idx] = val
    setSellingPoints(next)
  }

  const removeSellingPoint = (idx: number) => {
    if (sellingPoints.length > 1) {
      setSellingPoints(sellingPoints.filter((_, i) => i !== idx))
    }
  }

  const handleGenerate = () => {
    if (!productName.trim()) {
      alert('請填入商品名稱')
      return
    }
    if (!title.trim()) {
      alert('請填入廣告主標題')
      return
    }
    const result = buildHeroPrompt({
      productName: productName.trim(),
      title: title.trim(),
      sellingPoints: sellingPoints.filter(Boolean),
      platform,
      background,
      size,
    })
    setPrompt(result)
    setGenerated(true)
    setExpanded(false)
    setCopied(false)
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(prompt)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex h-full">
      {/* 左側表單 */}
      <div className="w-[420px] border-r border-gray-200 bg-white overflow-y-auto">
        <div className="p-6 space-y-5">
          <h2 className="text-lg font-semibold text-gray-800">廣告首圖 Prompt 生成</h2>
          <p className="text-xs text-gray-400 -mt-3">生成 2000×2000 電商首圖 Prompt，複製後貼到 ChatGPT / Gemini 搭配商品圖使用</p>

          {/* 商品名稱 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              商品名稱 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={productName}
              onChange={e => setProductName(e.target.value)}
              placeholder="例：汽車隔音四輪隔音制震套餐"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* 廣告主標題 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              廣告主標題 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="例：靜音升級，烏克蘭CTK制震材料"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-400 mt-1">會出現在圖片上，建議 8~16 個字，關鍵字用金色強調</p>
          </div>

          {/* 賣點標籤 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              賣點標籤（最多 5 個）
            </label>
            <div className="space-y-2">
              {sellingPoints.map((sp, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    value={sp}
                    onChange={e => updateSellingPoint(i, e.target.value)}
                    placeholder={`賣點 ${i + 1}，例：烏克蘭CTK材質`}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {sellingPoints.length > 1 && (
                    <button onClick={() => removeSellingPoint(i)} className="text-gray-400 hover:text-red-500">
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
              {sellingPoints.length < 5 && (
                <button
                  onClick={addSellingPoint}
                  className="flex items-center gap-1 text-sm text-blue-500 hover:text-blue-700"
                >
                  <Plus size={14} /> 新增賣點
                </button>
              )}
            </div>
          </div>

          {/* 背景風格 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">背景風格</label>
            <div className="flex gap-2">
              {BACKGROUND_OPTIONS.map(o => (
                <button
                  key={o.value}
                  onClick={() => setBackground(o.value)}
                  className={`flex-1 py-1.5 rounded-lg text-sm border transition-colors ${
                    background === o.value
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-300'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {/* 廣告平台 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">廣告平台</label>
            <div className="flex gap-2">
              {PLATFORM_OPTIONS.map(o => (
                <button
                  key={o.value}
                  onClick={() => setPlatform(o.value)}
                  className={`flex-1 py-1.5 rounded-lg text-sm border transition-colors ${
                    platform === o.value
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-300'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {/* 輸出尺寸 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">輸出尺寸</label>
            <div className="flex flex-col gap-2">
              {SIZE_OPTIONS.map(o => (
                <button
                  key={o.value}
                  onClick={() => setSize(o.value)}
                  className={`py-1.5 rounded-lg text-sm border transition-colors ${
                    size === o.value
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-300'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {/* 生成按鈕 */}
          <button
            onClick={handleGenerate}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 flex items-center justify-center gap-2 transition-colors"
          >
            生成 Prompt
          </button>
        </div>
      </div>

      {/* 右側 Prompt 輸出 */}
      <div className="flex-1 p-6 overflow-y-auto">
        {!generated ? (
          <div className="h-full flex items-center justify-center text-gray-300 flex-col gap-3">
            <div className="text-6xl">🖼️</div>
            <p className="text-sm">填好左側表單，按「生成 Prompt」</p>
            <p className="text-xs text-gray-300">產出後複製貼到 ChatGPT / Gemini，搭配商品圖一起送出</p>
          </div>
        ) : (
          <div className="space-y-4 max-w-2xl">
            {/* 使用說明 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-xs text-blue-800 space-y-2">
              <p className="font-semibold text-sm">如何使用這個 Prompt？</p>
              <ol className="list-decimal list-inside space-y-1 text-blue-600">
                <li>點「複製 Prompt」</li>
                <li>開 ChatGPT 或 Gemini，上傳 <span className="font-medium">1~4 張商品圖</span>（不同角度）</li>
                <li>貼上 Prompt 送出，AI 生成完整電商首圖</li>
              </ol>
              <p className="text-blue-500 pt-1">昨天測試確認：詳細版 Prompt 效果遠優於簡單版，金牌徽章、緞帶標籤、底部 icon 全自動生成。</p>
            </div>

            {/* Prompt 卡片 */}
            <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-white bg-blue-500 rounded-md px-2 py-0.5">首圖</span>
                  <span className="text-sm font-medium text-gray-700">{productName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">{prompt.length.toLocaleString()} 字</span>
                  <button
                    onClick={handleCopy}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                      copied
                        ? 'bg-green-50 text-green-600 border-green-300'
                        : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'
                    }`}
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? '已複製' : '複製 Prompt'}
                  </button>
                  <button
                    onClick={() => setExpanded(!expanded)}
                    className="text-gray-400 hover:text-gray-600 p-1"
                  >
                    {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>
              </div>
              {expanded && (
                <div className="border-t border-gray-100 px-4 py-3 bg-gray-50 max-h-96 overflow-y-auto">
                  <pre className="text-xs text-gray-600 whitespace-pre-wrap font-mono leading-relaxed">
                    {prompt}
                  </pre>
                </div>
              )}
            </div>

            {/* Prompt 摘要 */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-xs text-gray-600 space-y-1.5">
              <p className="font-medium text-gray-700">這張 Prompt 包含：</p>
              <ul className="space-y-1 text-gray-500">
                <li>• PHOTOREALISTIC RULE — 強制真實攝影風，禁止卡通/插畫</li>
                <li>• Product Context — 上傳圖作為外觀唯一來源</li>
                <li>• Main Title — 繁中大標，關鍵字金色強調</li>
                <li>• Selling-point Tags — 六角徽章＋緞帶標籤，金箔質感</li>
                <li>• Critical Text Requirements — 繁中清晰，不混簡體</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
