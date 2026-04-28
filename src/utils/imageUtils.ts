export function fileToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      const base64 = result.split(',')[1]
      resolve({ base64, mimeType: file.type || 'image/jpeg' })
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function downloadBase64Image(base64: string, mimeType: string, filename: string) {
  const link = document.createElement('a')
  link.href = `data:${mimeType};base64,${base64}`
  link.download = filename
  link.click()
}

export function downloadImageUrl(url: string, filename: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
}

export function buildHeroPrompt(params: {
  productName: string
  title: string
  sellingPoints: string[]
  platform: string
  background: string
  size: string
}): string {
  const { productName, title, sellingPoints, platform, background, size } = params

  const backgroundMap: Record<string, string> = {
    'dark':  'dark textured background — deep charcoal or midnight black with subtle grain/fabric texture, dramatic studio lighting that makes the product pop',
    'white': 'clean white or very light gray studio background, soft even lighting, bright and fresh product photography feel',
    'scene': 'lifestyle scene background — warm ambient lighting, natural environment that fits the product category (infer the most appropriate scene)',
  }

  const platformMap: Record<string, string> = {
    'meta':    'Meta Facebook / Instagram feed advertisement',
    'ig':      'Instagram post',
    'general': 'general-purpose e-commerce listing image',
  }

  const sizeMap: Record<string, string> = {
    '2000': '2000×2000 pixels (1:1 square)',
    '1080': '1080×1080 pixels (1:1 square)',
    '1350': '1080×1350 pixels (4:5 portrait)',
  }

  const pointsList = sellingPoints.filter(Boolean)
    .map((p, i) => `  ${i + 1}. "${p}"`)
    .join('\n')

  return `Task: Create a ${sizeMap[size] || sizeMap['2000']} professional e-commerce HERO image for ${platformMap[platform] || platformMap['general']}. Generate ALL visual elements — product, background, text overlays, badges, and decorative tags — in a single pass. Do NOT leave any blank placeholder areas for post-processing.

PHOTOREALISTIC RULE:
- The ENTIRE base image (product, background, props, lighting, shadows) MUST look like a REAL PHOTOGRAPH.
- Do NOT render the product or background in illustration, cartoon, anime, watercolor, or any stylized/drawn look.
- The ONLY "graphic" elements are the text overlays and badge/tag graphics layered on top of the photographic base.

PRODUCT CONTEXT:
- Product name: "${productName}"
- The uploaded product photo is the SOURCE OF TRUTH — preserve its exact shape, color, material, and texture. Do NOT invent a different product or redraw it in a different style.
- The product must be the clear hero of the image, prominently featured in the center or dominant area.

MAIN TITLE:
- Text: "${title}"
- Language: Traditional Chinese (繁體中文)
- Style: bold heavy weight, large size, dominant presence
- Required treatments (ALL must be applied): thick dark stroke/outline (2–4px) + soft drop shadow (offset, 30–50% opacity) + highlight 1–2 key characters in gold or orange-gold color
- Position: upper portion of the image

SELLING-POINT TAGS:${pointsList ? '\n' + pointsList : ' (none provided — infer 2-3 relevant points from the product)'}
- Style: Premium badge design — use a MIX of hexagonal shield badges AND ribbon-wrapped banners
- Finish: gold foil metallic sheen, embossed look, luxurious feel
- Each tag: bold Traditional Chinese text (2–6 characters) + a small relevant icon
- Treatment per tag: double-line border + subtle gradient fill + soft drop shadow
- Arrangement: balanced layout surrounding or below the product — do NOT stack all on one side

BACKGROUND:
${backgroundMap[background] || backgroundMap['dark']}

NO BRAND LOGO:
- Do NOT invent any logo, brand mark, or watermark.

CRITICAL TEXT & QUALITY REQUIREMENTS:
A. Language:
- ALL text on the image MUST be Traditional Chinese (繁體中文) — absolutely no Simplified Chinese characters
- Do NOT add random English words or numbers that were not requested
- Every character must be sharp, clear, and fully legible — no blur, distortion, or garbled glyphs
- If uncertain about a character, render it larger and bolder rather than smaller

B. Text treatments (PREMIUM LOOK — non-negotiable):
- Headlines: bold weight + dark outline (2–4px) + drop shadow — ALL THREE required, no exceptions
- Tags/badges: at minimum a subtle outline or drop shadow for contrast against the background
- Never render text as flat, single-color, unstyled sans-serif — plain text = rejected

C. Overall quality:
- Output must look like professional commercial photography with premium graphic overlays
- The image should feel like a top-selling Shopee / momo / Taiwanese e-commerce product listing — polished, high-end, conversion-ready
- Photography first, graphics second — but graphics must feel refined, not templated`
}

export function buildBgPrompt(bgStyle: string): string {
  return `Task: Background removal / replacement.

You will receive ONE input image showing a product. Keep the product EXACTLY as it appears in the input — same shape, same colors, same materials, same textures, same branding/logos, same proportions, same fine details. Do NOT redraw, restyle, regenerate, or imagine a different product. The product must be pixel-faithful to the input.

ONLY change the background:
- Replace whatever background surrounds the product with: ${bgStyle}
- Clean up cast shadows / reflections that were caused by the original background
- Preserve natural subtle shadows directly beneath the product so it doesn't look pasted (light, soft, realistic contact shadow is OK)
- Isolate the product cleanly — no leftover edges, halos, or fringing from the original background

Requirements:
- Output square 1:1 format (or match input aspect ratio if very different)
- High resolution (1024+ px on longer side)
- Sharp focus on product, no blur
- Professional studio / e-commerce product photography feel

Output: the exact same product, rendered on the new background. Nothing else.`
}
