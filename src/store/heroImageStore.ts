import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface HeroImageState {
  productDesc: string
  title: string
  sellingPoints: string[]
  platform: string
  style: string
  aspectRatio: string
  customWidth: string
  customHeight: string
  count: number

  setProductDesc: (v: string) => void
  setTitle: (v: string) => void
  setSellingPoints: (v: string[]) => void
  setPlatform: (v: string) => void
  setStyle: (v: string) => void
  setAspectRatio: (v: string) => void
  setCustomWidth: (v: string) => void
  setCustomHeight: (v: string) => void
  setCount: (v: number) => void
}

export const useHeroImageStore = create<HeroImageState>()(
  persist(
    (set) => ({
      productDesc: '',
      title: '',
      sellingPoints: [''],
      platform: 'meta',
      style: 'dark',
      aspectRatio: '2000',
      customWidth: '1080',
      customHeight: '1080',
      count: 1,

      setProductDesc: (v) => set({ productDesc: v }),
      setTitle: (v) => set({ title: v }),
      setSellingPoints: (v) => set({ sellingPoints: v }),
      setPlatform: (v) => set({ platform: v }),
      setStyle: (v) => set({ style: v }),
      setAspectRatio: (v) => set({ aspectRatio: v }),
      setCustomWidth: (v) => set({ customWidth: v }),
      setCustomHeight: (v) => set({ customHeight: v }),
      setCount: (v) => set({ count: v }),
    }),
    { name: 'steve-ad-hero-form' }
  )
)
