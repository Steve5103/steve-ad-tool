import { useState } from 'react'
import { Plus, X, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react'
import { buildAllDetailPrompts } from '../utils/detailImageUtils'
import type { DetailPromptResult } from '../utils/detailImageUtils'
import { useDetailImageStore } from '../store/detailImageStore'

const STYLE_OPTIONS = [
  { value: 'auto',    label: '自動（依品類）' },
  { value: 'tech',    label: '科技 / 電子' },
  { value: 'food',    label: '食品 / 飲料' },
  { value: 'beauty',  label: '保養 / 美妝' },
  { value: 'fashion', label: '服飾 / 配件' },
  { value: 'home',    label: '居家 / 家居' },
  { value: 'pet',     label: '寵物 / 玩具' },
  { value: 'tools',   label: '工具 / 配件' },
]

const ALL_PAGES = ['P1','P2','P3','P4','P5','P6','P7','P8','P9'] as const

const PAGE_LABELS: Record<string, string> = {
  P1: '規格卡',
  P2: '痛點對比',
  P3: 'Before/After',
  P4: '傳統 vs 新款',
  P5: '四格細節',
  P6: '居家情境',
  P7: '陳列情境',
  P8: '外出情境',
  P9: '品牌信賴',
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={handleCopy}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-colors ${
        copied
          ? 'bg-green-50 text-green-600 border-green-300'
          : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'
      }`}
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? '已複製' : '複製'}
    </button>
  )
}

function PromptCard({ result }: { result: DetailPromptResult }) {
  const [expanded, setExpanded] = useState(false)
  const charCount = result.prompt.length

  return (
    <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-white bg-blue-500 rounded-md px-2 py-0.5">
            {result.page}
          </span>
          <span className="text-sm font-medium text-gray-700">{result.label}</span>
          {result.needsSceneRef && (
            <span className="text-xs text-orange-500 border border-orange-200 bg-orange-50 rounded px-1.5 py-0.5">
              需情境參考圖
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">{charCount.toLocaleString()} 字</span>
          <CopyButton text={result.prompt} />
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>
      {expanded && (
        <div className="border-t border-gray-100 px-4 py-3 bg-gray-50 max-h-64 overflow-y-auto">
          <pre className="text-xs text-gray-600 whitespace-pre-wrap font-mono leading-relaxed">
            {result.prompt}
          </pre>
        </div>
      )}
    </div>
  )
}

export default function DetailImagePage() {
  const {
    productName, setProductName,
    sellingPoints, setSellingPoints,
    style, setStyle,
    specMaterial, setSpecMaterial,
    specColor, setSpecColor,
    specSize, setSpecSize,
    hasSceneRef, setHasSceneRef,
    selectedPages: selectedPagesArr, setSelectedPages: setSelectedPagesArr,
    showSpec, setShowSpec,
  } = useDetailImageStore()

  const selectedPages = new Set(selectedPagesArr)
  const setSelectedPages = (next: Set<string>) => setSelectedPagesArr([...next])

  const [results, setResults] = useState<DetailPromptResult[]>([])
  const [generated, setGenerated] = useState(false)

  const togglePage = (page: string) => {
    const next = new Set(selectedPages)
    next.has(page) ? next.delete(page) : next.add(page)
    setSelectedPages(next)
  }

  const toggleAll = () => {
    if (selectedPages.size === ALL_PAGES.length) {
      setSelectedPages(new Set())
    } else {
      setSelectedPages(new Set(ALL_PAGES))
    }
  }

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
    if (selectedPages.size === 0) {
      alert('請至少選擇一張詳情圖')
      return
    }

    const all = buildAllDetailPrompts({
      productName: productName.trim(),
      sellingPoints: sellingPoints.filter(Boolean),
      style: style as never,
      specMaterial: specMaterial.trim() || undefined,
      specColor: specColor.trim() || undefined,
      specSize: specSize.trim() || undefined,
      hasSceneRef,
    })

    setResults(all.filter(r => selectedPages.has(r.page)))
    setGenerated(true)
  }

  const handleCopyAll = async () => {
    const combined = results
      .map(r => `=== ${r.page} ${r.label} ===\n\n${r.prompt}`)
      .join('\n\n' + '─'.repeat(60) + '\n\n')
    await navigator.clipboard.writeText(combined)
  }

  return (
    <div className="flex h-full">
      {/* 左側表單 */}
      <div className="w-[420px] border-r border-gray-200 bg-white overflow-y-auto">
        <div className="p-6 space-y-5">
          <h2 className="text-lg font-semibold text-gray-800">商品詳情圖 Prompt 生成</h2>
          <p className="text-xs text-gray-400 -mt-3">生成 P1~P9 電商詳情圖 Prompt，複製後貼到 ChatGPT / Gemini 搭配商品圖使用</p>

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

          {/* 賣點 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              賣點（最多 5 個）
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

          {/* 商品風格 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">商品風格</label>
            <div className="grid grid-cols-2 gap-2">
              {STYLE_OPTIONS.map(o => (
                <button
                  key={o.value}
                  onClick={() => setStyle(o.value)}
                  className={`py-1.5 rounded-lg text-sm border transition-colors ${
                    style === o.value
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-300'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {/* 選填規格（可折疊） */}
          <div>
            <button
              onClick={() => setShowSpec(!showSpec)}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
            >
              {showSpec ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              選填規格（材質 / 顏色 / 尺寸）
            </button>
            {showSpec && (
              <div className="mt-3 space-y-2">
                <input
                  type="text"
                  value={specMaterial}
                  onChange={e => setSpecMaterial(e.target.value)}
                  placeholder="材質，例：CTK制震材料（留空由 AI 推測）"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  value={specColor}
                  onChange={e => setSpecColor(e.target.value)}
                  placeholder="顏色，例：霧面黑（留空由 AI 推測）"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  value={specSize}
                  onChange={e => setSpecSize(e.target.value)}
                  placeholder="尺寸，例：四輪套餐（留空由 AI 推測）"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          {/* 情境參考圖 */}
          <div className="flex items-start gap-3 bg-orange-50 border border-orange-200 rounded-lg p-3">
            <input
              type="checkbox"
              id="sceneRef"
              checked={hasSceneRef}
              onChange={e => setHasSceneRef(e.target.checked)}
              className="mt-0.5 accent-orange-500"
            />
            <label htmlFor="sceneRef" className="text-sm text-gray-700 cursor-pointer">
              <span className="font-medium">有提供情境參考圖</span>
              <span className="block text-xs text-gray-500 mt-0.5">
                勾選後 P6/P7/P8 的 Prompt 會加入「SCENE REFERENCE」說明，告知 AI 最後那張圖是氛圍參考
              </span>
            </label>
          </div>

          {/* 選擇頁面 */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">選擇要生成的頁面</label>
              <button
                onClick={toggleAll}
                className="text-xs text-blue-500 hover:text-blue-700"
              >
                {selectedPages.size === ALL_PAGES.length ? '全部取消' : '全選'}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {ALL_PAGES.map(page => (
                <button
                  key={page}
                  onClick={() => togglePage(page)}
                  className={`py-1.5 px-2 rounded-lg text-xs border transition-colors text-left ${
                    selectedPages.has(page)
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-white text-gray-500 border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <span className="font-bold">{page}</span>
                  <span className="ml-1 opacity-80">{PAGE_LABELS[page]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 生成按鈕 */}
          <button
            onClick={handleGenerate}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 flex items-center justify-center gap-2 transition-colors"
          >
            生成 {selectedPages.size} 張 Prompt
          </button>
        </div>
      </div>

      {/* 右側 Prompt 列表 */}
      <div className="flex-1 p-6 overflow-y-auto">
        {!generated ? (
          <div className="h-full flex items-center justify-center text-gray-300 flex-col gap-3">
            <div className="text-6xl">📋</div>
            <p className="text-sm">填好左側表單，按「生成 Prompt」</p>
            <p className="text-xs text-gray-300">產出後複製貼到 ChatGPT / Gemini，搭配商品圖一起送出</p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* 頂部工具列 */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-700">
                  已生成 {results.length} 張詳情圖 Prompt
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  商品：{productName}
                </p>
              </div>
              <button
                onClick={handleCopyAll}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
              >
                <Copy size={13} /> 全部複製
              </button>
            </div>

            {/* 使用說明 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-xs text-blue-800 space-y-3">
              <p className="font-semibold text-sm">如何使用這些 Prompt？</p>

              <p className="text-blue-600">每個 Prompt 生一張圖，需送出 9 次。建議分兩批進行：</p>

              <div className="space-y-2">
                <div className="bg-white border border-blue-200 rounded-lg p-3 space-y-1.5">
                  <p className="font-medium text-blue-700">批次 1 — P1、P2、P3、P4、P5、P9</p>
                  <ol className="list-decimal list-inside space-y-1 text-blue-600">
                    <li>開一個新的 ChatGPT / Gemini 對話</li>
                    <li>上傳 <span className="font-medium">1~4 張產品圖</span>（不同角度越多越好）</li>
                    <li>複製 P1 Prompt 貼上 → 送出 → 得到圖</li>
                    <li>繼續在同一對話貼 P2、P3...依序送出</li>
                    <li className="text-blue-400">（圖片上傳一次，後面訊息 AI 都記得）</li>
                  </ol>
                </div>

                <div className="bg-white border border-orange-200 rounded-lg p-3 space-y-1.5">
                  <p className="font-medium text-orange-700">批次 2 — P6、P7、P8（需情境參考圖）</p>
                  <ol className="list-decimal list-inside space-y-1 text-orange-600">
                    <li>開新對話，重新上傳產品圖</li>
                    <li>最後加上 <span className="font-medium">1 張情境參考圖</span>（定調氛圍、燈光、色調）</li>
                    <li>複製 P6 Prompt 貼上 → 送出</li>
                    <li>繼續貼 P7、P8</li>
                  </ol>
                </div>
              </div>

              <p className="text-blue-500 pt-1">沒有情境參考圖？取消左側勾選，兩批合一批，9 次全搞定。</p>
            </div>

            {/* Prompt 卡片列表 */}
            {results.map(result => (
              <PromptCard key={result.page} result={result} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
