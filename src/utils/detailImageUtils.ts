export interface DetailImageParams {
  productName: string
  sellingPoints: string[]
  style?: 'auto' | 'tech' | 'food' | 'beauty' | 'fashion' | 'home' | 'pet' | 'tools'
  specMaterial?: string
  specColor?: string
  specSize?: string
  hasSceneRef?: boolean
}

export interface DetailPromptResult {
  page: string
  label: string
  prompt: string
  needsSceneRef: boolean
}

const STYLE_MAP: Record<string, string> = {
  auto: '預設（依品類自動判斷）',
  tech: '科技 / 電子產品',
  food: '食品 / 飲料',
  beauty: '保養 / 美妝',
  fashion: '服飾 / 配件',
  home: '居家 / 家居',
  pet: '寵物 / 玩具',
  tools: '工具 / 配件',
}

function buildSharedBase(params: DetailImageParams): string {
  const { productName, sellingPoints, style = 'auto' } = params
  const styleLabel = STYLE_MAP[style] || STYLE_MAP['auto']
  const pointsList = sellingPoints
    .filter(Boolean)
    .map((p, i) => `  ${i + 1}. "${p}"`)
    .join('\n')

  return `Task: Create a polished 1024×1024 (1:1 square) e-commerce product DETAIL image for a Taiwanese e-commerce listing (Shopee / momo). Render all text, tags, badges, and decorative pills directly in the final image — do NOT leave blank areas for post-processing. The final image should look like professional product photography with clean graphic text overlays.

CRITICAL — PHOTOREALISTIC RULE (applies to the ENTIRE image):
- The ENTIRE visual content of the output image (product, props, plates, containers, scene, background, hands, furniture, lighting, shadows — everything you can see) MUST look like a REAL PHOTOGRAPH.
- Do NOT render anything in illustration style, cartoon style, watercolor style, anime style, sticker style, sketch style, painterly style, or any stylized/drawn look. This includes dishes, plates, utensils, tables, walls, cloth, people's hands, etc.
- The ONLY "graphic" elements in the image are the TEXT overlays: headlines, subtitle pills, bullet-point pills, label brackets 【】, certification badges, stamps, and seal medallions. Those graphic elements sit ON TOP of a photographic base.
- Think: a real e-commerce catalog photograph, with clean Traditional Chinese text overlays composed on top. NOT a hand-drawn poster.

PRODUCT CONTEXT:
- Product name: "${productName}"
- Category: (infer from the uploaded product image)
- The uploaded photo(s) are the SOURCE OF TRUTH for the product's shape, color, material, texture, and proportions. Do NOT invent a different product — it MUST be the same product shown in the uploaded image(s).
- The product's visual appearance must match the uploaded photograph's realistic texture, materials, and lighting. Do NOT redraw it in any stylized form.

OVERALL VISUAL STYLE:
- Style = ${styleLabel}. You are a senior e-commerce graphic designer — decide the color palette, typography style, and decorative treatment that best fits this product category.
- Tech products → modern, sleek, cool tones. Food/beverage → warm, appetizing. Pet/plush → warm, cozy, playful. Beauty → clean, soft, premium. Fashion → stylish, bold. Tools → industrial, sturdy.
- Do NOT use a rigid template — let the product's character guide the visual style.

KEY SELLING POINTS PROVIDED BY SELLER (use naturally where relevant):
${pointsList || '  (none provided)'}

CRITICAL RULE ABOUT TEXT CONTENT:
- ALL text placed on the image (headlines, subtitle pills, bullet points, captions) MUST be newly composed IN TRADITIONAL CHINESE based on THIS specific product's nature, use cases, and selling points.
- When examples or "e.g." phrases appear in the instructions below, they are ONLY illustrating the style/tone/length of the phrase — they are NEVER to be copied verbatim into the output.
- If an example phrase mentions something irrelevant to THIS product (e.g. an example talks about a plush toy but the product is food), you MUST invent new text that fits the actual product.
- Before writing any text, ask: "Does this sentence logically apply to ${productName}?" If no, rewrite it.`
}

const QUALITY_REQUIREMENTS = `

CRITICAL TEXT & DESIGN QUALITY REQUIREMENTS:

A. Character rendering (readability):
- Output size MUST be 1024×1024 pixels (1:1 square, or as close as the model supports — never smaller than 1024)
- Every Traditional Chinese character must be CLEAR, sharp, and legible — no blur, no distortion, no missing strokes, no garbled glyphs
- If you cannot render a Traditional Chinese character cleanly, render it slightly larger and bolder rather than smaller
- Do NOT mix Simplified Chinese with Traditional Chinese
- Do NOT add random English/numbers that weren't requested
- All layout text must be visible with strong contrast against its background

B. Text aesthetic quality (PREMIUM LOOK — very important):
- NEVER render text as flat, single-color, thin sans-serif without any styling. Plain text = rejected.
- Headlines must have ALL of these treatments combined: bold heavy weight + thick dark stroke/outline (2-4px) + soft drop shadow (offset, 30-50% opacity). Optional extras: subtle gradient fill (e.g. deep color → slightly lighter), highlight color-accent on 1-3 key characters (orange/red/yellow/gold).
- Body / bullet text must have at least a subtle outline or a soft drop shadow so it doesn't blend into the background.

C. Pill / badge / label box design (PREMIUM LOOK):
- Pills, badges, and label boxes (including 【bracket】 labels) must NEVER be flat single-color rounded rectangles. They must feel designed, not basic.
- Apply a combination (not all, but pick 2-3 per pill) of these treatments:
  • Double-line border (an outer stroke plus an inner thinner stroke with tiny gap)
  • Soft drop shadow for floating depth
  • Subtle gradient fill (e.g. cream → light yellow, or white → pale beige)
  • Embossed / bevel highlight along the top edge
  • Small decorative element on the side (a dot, a star, a tiny stitch, a ribbon fold)
  • For highlighted pills: add a thin contrasting accent strip or a small corner fold
- Ribbon banners, shield shapes, hexagon stamps, wax-seal medallions are encouraged for certifications or emphasis pills.
- The overall feel should be "refined e-commerce designer's work" — like a Taiwanese Shopee top seller's pro graphics. NOT a default Figma rounded rectangle.

Output: a finished, ready-to-use product detail image composed of a photographic base layer with Traditional Chinese text overlays on top. The text and pills must be styled with premium design treatments — not plain. Photography first, graphics second, but graphics must feel refined.`

const NO_BRAND_LOGO = `
NO BRAND LOGO:
- Do NOT invent any logo, brand mark, or watermark.`

const SCENE_REF_NOTE = `
SCENE REFERENCE IMAGES:
- The final 1 input image(s) are SCENE AMBIENCE REFERENCES supplied by the seller — use them to guide the MOOD, LIGHTING, COLOR PALETTE, CAMERA ANGLE, and SPATIAL COMPOSITION of this page's scene.
- These are NOT the product itself — the actual product comes from the FIRST image(s). Do NOT use elements from these reference images as if they were the product.
- Do NOT copy the reference images literally — absorb their atmosphere (e.g. warm evening light / morning sun / cafe vibe / minimalist bedroom) and reimagine the scene around THIS product.
- If a reference contradicts the chosen style or custom prompt, those take priority over the reference.`

// ─── P1 規格卡 ────────────────────────────────────────────────────────────────

function buildP1(params: DetailImageParams): string {
  const { productName, specMaterial, specColor, specSize } = params
  const material = specMaterial || '(AI 推測)'
  const color = specColor || '(AI 推測)'
  const size = specSize || '(AI 推測)'

  const pagePurpose = `
PAGE PURPOSE: P1 — PRODUCT SPEC CARD.
Layout:
  - Bold Traditional Chinese title at top, e.g. "產品規格" / "商品資訊" (you choose the exact phrasing)
  - Main product as the center focal point — large, well-lit, integrated into a tasteful contextual background
  - At the bottom: 4 spec pills/badges in a neat 2×2 grid or single row, each in a rounded pill/bracket style with a colored accent (e.g. yellow highlight):
    • 【產品名稱】${productName}
    • 【產品材質】${material === '(AI 推測)' ? '(infer briefly from the uploaded product image, 2-6 Traditional Chinese characters)' : material}
    • 【產品顏色】${color === '(AI 推測)' ? '(infer from the uploaded product image, 2-6 Traditional Chinese characters)' : color}
    • 【產品尺寸】${size === '(AI 推測)' ? '(estimate a plausible size in Traditional Chinese)' : size}
  - All 4 spec pills must have consistent shape and styling.`

  return buildSharedBase(params) + pagePurpose + NO_BRAND_LOGO + QUALITY_REQUIREMENTS
}

// ─── P2 痛點對比 ───────────────────────────────────────────────────────────────

function buildP2(params: DetailImageParams): string {
  const pagePurpose = `
PAGE PURPOSE: P2 — PAIN-POINT COMPARISON (within the same product category).
YOU decide the comparison theme by asking: "what specifically makes THIS product better than a typical / low-quality alternative in the same category?"
Layout:
  - Top: a strong question-style Traditional Chinese headline in bold with outline, e.g. "差在哪？" / "品質對比" / "比一比就知道" (you choose)
  - Split the canvas left/right with a subtle vertical divider
  - LEFT side ("普通款" / "普通版" or similar label): a generic / weaker version of this product category. Do NOT use the uploaded image here — invent a plausible "common alternative". CRITICAL: render this alternative as a REAL PHOTOGRAPH of a generic, real-looking product. Use slightly muted / less vibrant tone. Do NOT draw it as a cartoon, sticker, illustration, or painterly image.
  - RIGHT side ("本款" / "升級款" or similar label): THIS product (based on the uploaded image). Render it as a REAL PHOTOGRAPH with full color and premium lighting — preserve the uploaded photo's realistic texture and materials.
  - Below each side, 2-3 bullet points on white/cream rounded pills:
    • LEFT: 3 NEGATIVE traits of the weaker alternative, each 2-6 Traditional Chinese characters, newly invented to fit THIS product category
    • RIGHT: 3 POSITIVE traits of THIS product, each 2-6 Traditional Chinese characters (use the provided selling points if any)
  - OVERALL STYLE: both sides must look like real e-commerce product photography, not illustrations.`

  return buildSharedBase(params) + pagePurpose + NO_BRAND_LOGO + QUALITY_REQUIREMENTS
}

// ─── P3 Before/After 場景對比 ──────────────────────────────────────────────────

function buildP3(params: DetailImageParams): string {
  const pagePurpose = `
PAGE PURPOSE: P3 — BEFORE / AFTER SCENE COMPARISON (lifestyle / emotional / functional upgrade in the SAME setting).
Layout:
  - Top: a contrast-style Traditional Chinese headline in the form "XXX vs YYY" where YOU invent both sides based on what THIS product improves
  - LEFT side (pill label at top like "使用前" / "原本"): a realistic photograph showing the BEFORE state. Fill it with a VISUALLY MATCHING placeholder representing the problem the product solves — NOT an empty frame.
  - RIGHT side (pill label at top like "使用後" / "現在"): the SAME setting, same camera angle, same lighting — but with THIS product replacing the placeholder.
  - CRITICAL — SCENE IDENTITY: both sides MUST share the SAME environment: same table / counter / room, same camera angle, same lighting direction, same background, same props (except the central swap).
  - Pick the SCENE CONTEXT that naturally fits THIS product's use.
  - Bottom of each side: a short description pill (4-8 Traditional Chinese characters each) summarizing the feeling — invent original text that matches what's shown.
  - The product in the RIGHT side must look photorealistic (matching the uploaded photo's texture/material), not illustrated.`

  return buildSharedBase(params) + pagePurpose + NO_BRAND_LOGO + QUALITY_REQUIREMENTS
}

// ─── P4 傳統 vs 新款 ───────────────────────────────────────────────────────────

function buildP4(params: DetailImageParams): string {
  const pagePurpose = `
PAGE PURPOSE: P4 — TRADITIONAL vs NEW VARIANT comparison within the SAME product category.
Layout:
  - CRITICAL — STAY IN THE SAME CATEGORY: the LEFT side MUST be a different VARIANT of the SAME product category as THIS product, not a completely different type of product.
  - Top headline: "{traditional variant name} vs {this product variant name}" in Traditional Chinese — both parts must be within the same category. Invent both parts to fit THIS specific product.
  - LEFT side: the traditional / lesser variant, rendered as a realistic photograph.
    • Label pill (top): e.g. "傳統方式" / "舊選擇"
    • Below: a 1-2 line Traditional Chinese description of the LIMITATIONS. This text MUST be present.
  - RIGHT side: THIS product (from the uploaded image), rendered as a photorealistic photograph preserving the uploaded photo's texture/material.
    • Label pill (top): e.g. "新選擇" / "新世代"
    • Below: a 1-2 line Traditional Chinese description of the BENEFITS. Same text density as left side.
  - Both sides must have matching structure (top label + bottom description) and feel balanced.
  - Differ from P3: P3 contrasts scenes (same setting with/without product); P4 contrasts PRODUCT VARIANTS within the same category.`

  return buildSharedBase(params) + pagePurpose + NO_BRAND_LOGO + QUALITY_REQUIREMENTS
}

// ─── P5 四格細節特寫 ───────────────────────────────────────────────────────────

function buildP5(params: DetailImageParams): string {
  const pagePurpose = `
PAGE PURPOSE: P5 — FOUR-QUADRANT DETAIL CLOSE-UPS OF THE PRODUCT ITSELF.
Layout:
  - Top: Traditional Chinese headline, e.g. "四大細節" / "精緻細節" / "四項亮點" (you invent the exact wording)
  - Below the title: a clean 2×2 grid of FOUR different zoomed-in crops
  - CRITICAL — WHAT TO SHOW in each crop: each of the 4 crops MUST be a close-up of THE PRODUCT ITSELF (an intrinsic feature or quality). Each crop must focus on something the seller is actually selling.
    • DO show: texture, material, craftsmanship, a distinctive feature, structural detail, sensory quality
    • DO NOT show: the plate / dish / container / packaging / background / accessories — these are NOT the product
  - Each quadrant has a distinctive 【bracket-style label】 in Traditional Chinese below or above the crop (2-6 characters each)
  - YOU invent 4 distinct detail labels. Each label must name a PRODUCT feature visibly present in the crop.
  - Subtle grid / dotted / graph-paper background between the 4 quadrants
  - Each crop should look like a real photograph close-up, not flat illustration`

  return buildSharedBase(params) + pagePurpose + NO_BRAND_LOGO + QUALITY_REQUIREMENTS
}

// ─── P6 居家情境 ───────────────────────────────────────────────────────────────

function buildP6(params: DetailImageParams): string {
  const pagePurpose = `
PAGE PURPOSE: P6 — LIFESTYLE SCENE A (home / indoor).
Layout:
  - Top: a large bold 2-line Traditional Chinese headline with outline + subtle shadow. YOU invent both lines (4-6 characters each) based on how THIS product is actually used at home.
  - Directly below the headline: a yellow or highlight-colored rounded pill with a short subtitle phrase (6-10 Traditional Chinese characters) describing a specific selling point relevant to home use.
  - Main scene: THIS product (from the uploaded image) placed / used naturally in an indoor home setting. PICK THE ROOM that makes natural sense for THIS product.
  - Scene must feel like a real photograph with natural lighting.
  - Product must be clearly visible as the focal point, integrated into the scene in a REALISTIC use state.`

  const sceneRef = params.hasSceneRef ? SCENE_REF_NOTE : ''
  return buildSharedBase(params) + pagePurpose + NO_BRAND_LOGO + sceneRef + QUALITY_REQUIREMENTS
}

// ─── P7 陳列情境 ───────────────────────────────────────────────────────────────

function buildP7(params: DetailImageParams): string {
  const pagePurpose = `
PAGE PURPOSE: P7 — LIFESTYLE SCENE B (a second distinct context showing the product's appeal).
Must be a CLEARLY DIFFERENT context from P6 (different location, different angle, different use moment).
Layout:
  - Top: 2-line bold Traditional Chinese headline with outline. YOU invent both lines (4-6 characters each) to highlight a DIFFERENT angle of appeal than P6.
  - Yellow / highlight pill subtitle below (6-10 Traditional Chinese characters) — invent original text relevant to THIS product.
  - Main scene: THIS product shown in a SECOND distinct real-life context. Pick what makes sense for this specific product category (e.g. as a gift being opened / in a retail display / being used by someone / as part of a flat-lay / at a dining table / on a vanity). Do NOT default to a bookshelf unless it genuinely fits.
  - Scene should feel like a real photograph, aspirational and intentional.
  - Product must be clearly visible as the focal point.`

  const sceneRef = params.hasSceneRef ? SCENE_REF_NOTE : ''
  return buildSharedBase(params) + pagePurpose + NO_BRAND_LOGO + sceneRef + QUALITY_REQUIREMENTS
}

// ─── P8 外出情境 ───────────────────────────────────────────────────────────────

function buildP8(params: DetailImageParams): string {
  const pagePurpose = `
PAGE PURPOSE: P8 — LIFESTYLE SCENE C: OUTDOOR, TRAVEL, or GIFT context.
This MUST be visibly distinct from P6 (home / indoor daily use) and P7 (styled display / second indoor context).
CRITICAL — must NOT be another indoor dining scene or indoor room. It must be one of these categories:
  • OUTDOOR: park, picnic blanket on grass, beach, garden, rooftop, balcony, countryside, street market, outdoor food stall, sports field, sidewalk cafe (visibly outdoor)
  • TRAVEL: airplane tray table, hotel room, luggage packing, road trip scenery visible through a window, train seat, vacation destination
  • GIFT / PACKAGING: product being presented as a gift in gift wrap, in a gift box being opened, being handed over as a present, gift card tied on
  • DELIVERY / TAKEAWAY: product arriving at the door, in a delivery bag/box on a doorstep, being unboxed from shipping
Layout:
  - Top: 2-line bold Traditional Chinese headline (4-6 characters each line). Invent original text reflecting the specific outdoor/travel/gift scene you chose for THIS product.
  - Yellow / highlight pill subtitle below (6-10 Traditional Chinese characters) — invent original text relevant to THIS product in this specific scene.
  - Main scene: the product shown in your chosen OUTDOOR / TRAVEL / GIFT context. Pick the category most natural for THIS product's actual use.
  - The CHOSEN scene must contain VISIBLE ENVIRONMENTAL CUES confirming it's outdoor / travel / or gift.
  - Product must be clearly visible as the focal point.`

  const sceneRef = params.hasSceneRef ? SCENE_REF_NOTE : ''
  return buildSharedBase(params) + pagePurpose + NO_BRAND_LOGO + sceneRef + QUALITY_REQUIREMENTS
}

// ─── P9 品牌信賴 ───────────────────────────────────────────────────────────────

function buildP9(params: DetailImageParams): string {
  const pagePurpose = `
PAGE PURPOSE: P9 — BRAND TRUST & GUARANTEE page (build buyer confidence).
Layout:
  - Top: bold Traditional Chinese trust-oriented headline (4-8 characters) — YOU invent based on what trust angle most suits THIS product (e.g. "品質保證" / "安心購買" / "信賴首選" / "嚴選把關" — but invent an appropriate one, don't copy).
  - Sub-headline pill directly below the headline (6-10 Traditional Chinese characters) summarizing the core guarantee/trust promise.
  - Central section: THIS product displayed as a photorealistic photograph — the hero of the image, clearly visible.
  - Surrounding the product: 3-4 CERTIFICATION / TRUST BADGES arranged tastefully (as graphic stamps / seal medallions / pills — these ARE graphic overlays, not real physical objects).

CRITICAL — BADGE TRUTH / SEMANTIC FIT RULE:
  - Each badge text MUST make a claim that is LITERALLY PLAUSIBLE AND SEMANTICALLY CORRECT for THIS specific product.
  - Before placing any badge, check: "Does this claim actually apply to this product?" If NO, pick a different badge.
  - NEVER use a badge that describes a property this product does not have.

SAFE BADGE POOLS (pick 3-4 total, mixing category-specific + universal):
  A. Universal (safe for ALL products): 品質保證 / 嚴選把關 / 七天鑑賞期 / 售後服務 / 好評推薦 / 24H 出貨
  B. Tech / electronics: BSMI 認證 / 安規認證 / 1 年保固 / 原廠公司貨
  C. Food / beverage: 食安檢驗 / HACCP 認證 / 新鮮直送 (only if perishable)
  D. Skincare / beauty: 膚感檢測 / 低敏配方 / 實驗室檢測
  E. Textile / apparel: 親膚透氣 / 純棉材質 / 抗菌處理 (only if true)
  F. Home decor / furniture: 環保材質 / 耐用品質 / 精緻工藝
  G. Plush / toys: 安全檢驗通過 / 無毒材質 / 精緻工藝

Badge style: rounded medallions, stamp/seal look, ribbon-wrapped, or hexagonal shields — pick a style that matches the overall design style. Clear icons/symbols inside each badge and Traditional Chinese labels.`

  return buildSharedBase(params) + pagePurpose + NO_BRAND_LOGO + QUALITY_REQUIREMENTS
}

// ─── 主要輸出函式 ──────────────────────────────────────────────────────────────

export function buildAllDetailPrompts(params: DetailImageParams): DetailPromptResult[] {
  return [
    { page: 'P1', label: '規格卡', prompt: buildP1(params), needsSceneRef: false },
    { page: 'P2', label: '痛點對比', prompt: buildP2(params), needsSceneRef: false },
    { page: 'P3', label: 'Before/After', prompt: buildP3(params), needsSceneRef: false },
    { page: 'P4', label: '傳統 vs 新款', prompt: buildP4(params), needsSceneRef: false },
    { page: 'P5', label: '四格細節', prompt: buildP5(params), needsSceneRef: false },
    { page: 'P6', label: '居家情境', prompt: buildP6(params), needsSceneRef: params.hasSceneRef ?? false },
    { page: 'P7', label: '陳列情境', prompt: buildP7(params), needsSceneRef: params.hasSceneRef ?? false },
    { page: 'P8', label: '外出情境', prompt: buildP8(params), needsSceneRef: params.hasSceneRef ?? false },
    { page: 'P9', label: '品牌信賴', prompt: buildP9(params), needsSceneRef: false },
  ]
}

export function buildSingleDetailPrompt(
  page: 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7' | 'P8' | 'P9',
  params: DetailImageParams
): string {
  const builders = {
    P1: buildP1, P2: buildP2, P3: buildP3,
    P4: buildP4, P5: buildP5, P6: buildP6,
    P7: buildP7, P8: buildP8, P9: buildP9,
  }
  return builders[page](params)
}
