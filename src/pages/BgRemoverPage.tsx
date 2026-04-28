import { useState } from 'react'
import { Copy, Check, ChevronDown, ChevronUp } from 'lucide-react'
import { buildBgPrompt } from '../utils/imageUtils'
import { useBgRemoverStore } from '../store/bgRemoverStore'

const BG_PRESETS = [
  { label: '白色工作室', value: '純白工作室背景，柔和均勻打光，明亮乾淨的商品攝影感' },
  { label: '深色質感', value: '深色高科技質感背景，炭黑色細緻紋理，戲劇性工作室燈光' },
  { label: '大理石質感', value: '白色大理石紋理台面，奢華簡約風格，頂部柔光' },
  { label: '木紋溫潤', value: '深色木紋桌面，溫暖氛圍燈光，質感生活感' },
  { label: '漸層粉色', value: '柔和粉色漸層背景，夢幻清新，女性保養品風格' },
  { label: '戶外自然', value: '戶外自然光，淺景深綠葉散景，清新有機感' },
  { label: '奢華金色', value: '深色背景搭配細緻金色光暈，奢華精品感，柔和環形補光' },
  { label: '清水模', value: '清水混凝土質感牆面，北歐極簡工業風，漫射自然光' },
]

export default function BgRemoverPage() {
  const {
    selectedPreset, setSelectedPreset,
    customBg, setCustomBg,
  } = useBgRemoverStore()

  const [prompt, setPrompt] = useState('')
  const [generated, setGenerated] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const bgStyle = customBg.trim() || selectedPreset

  const handleGenerate = () => {
    if (!bgStyle) {
      alert('請選擇或填入背景描述')
      return
    }
    setPrompt(buildBgPrompt(bgStyle))
    setGenerated(true)
    setExpanded(false)
    setCopied(false)
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(prompt)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const activePreset = !customBg.trim() ? selectedPreset : ''

  return (
    <div className="flex h-full">
      {/* 左側表單 */}
      <div className="w-[420px] border-r border-gray-200 bg-white overflow-y-auto">
        <div className="p-6 space-y-5">
          <h2 className="text-lg font-semibold text-gray-800">智慧換背景 Prompt 生成</h2>
          <p className="text-xs text-gray-400 -mt-3">產品圖保持不動，只換背景 — 生成 Prompt 後貼到 Gemini / ChatGPT 搭配產品圖使用</p>

          {/* 背景預設 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">背景風格</label>
            <div className="grid grid-cols-2 gap-2">
              {BG_PRESETS.map(p => (
                <button
                  key={p.value}
                  onClick={() => { setSelectedPreset(p.value); setCustomBg('') }}
                  className={`py-2 px-3 rounded-lg text-sm border text-left transition-colors ${
                    activePreset === p.value
                      ? 'bg-blue-50 border-blue-400 text-blue-700 font-medium'
                      : 'bg-white border-gray-300 text-gray-600 hover:border-blue-300'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* 自訂描述 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              或自訂背景描述
            </label>
            <textarea
              value={customBg}
              onChange={e => { setCustomBg(e.target.value); if (e.target.value) setSelectedPreset('') }}
              placeholder="例：咖啡廳木桌，溫暖燈光，散景效果"
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <p className="text-xs text-gray-400 mt-1">填中文或英文都可以，AI 會理解</p>
          </div>

          {/* 目前選擇的背景描述預覽 */}
          {bgStyle && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">將套用的背景描述：</p>
              <p className="text-xs text-gray-700 leading-relaxed">{bgStyle}</p>
            </div>
          )}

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
            <div className="text-6xl">🎨</div>
            <p className="text-sm">選好背景風格，按「生成 Prompt」</p>
            <p className="text-xs text-gray-300">產出後複製貼到 Gemini / ChatGPT，搭配一張產品圖送出</p>
          </div>
        ) : (
          <div className="space-y-4 max-w-2xl">
            {/* 使用說明 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-xs text-blue-800 space-y-2">
              <p className="font-semibold text-sm">如何使用這個 Prompt？</p>
              <ol className="list-decimal list-inside space-y-1 text-blue-600">
                <li>點「複製 Prompt」</li>
                <li>開 Gemini 或 ChatGPT，上傳 <span className="font-medium">1 張產品圖</span></li>
                <li>貼上 Prompt 送出，AI 保留產品、只換背景</li>
              </ol>
              <p className="text-blue-500 pt-1">重點：Prompt 會明確告知 AI 不得更動產品外觀，只替換背景。</p>
            </div>

            {/* Prompt 卡片 */}
            <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-white bg-purple-500 rounded-md px-2 py-0.5">換背景</span>
                  <span className="text-sm font-medium text-gray-700 truncate max-w-[180px]">
                    {customBg.trim() || BG_PRESETS.find(p => p.value === selectedPreset)?.label || '自訂背景'}
                  </span>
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

            {/* Prompt 說明摘要 */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-xs text-gray-600 space-y-1.5">
              <p className="font-medium text-gray-700">這張 Prompt 做了什麼？</p>
              <ul className="space-y-1 text-gray-500">
                <li>• 嚴格指示 AI 保留產品原貌（形狀、顏色、材質、比例、細節全不動）</li>
                <li>• 只替換背景為：<span className="text-gray-700 font-medium">{customBg.trim() || BG_PRESETS.find(p => p.value === selectedPreset)?.label}</span></li>
                <li>• 清除原背景造成的陰影 / 反光</li>
                <li>• 保留產品底部自然接地陰影，看起來不像去背貼圖</li>
                <li>• 輸出 1:1 高解析度，電商攝影品質</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
