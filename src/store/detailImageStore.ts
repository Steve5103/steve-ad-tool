import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface DetailImageState {
  productName: string
  sellingPoints: string[]
  style: string
  specMaterial: string
  specColor: string
  specSize: string
  hasSceneRef: boolean
  selectedPages: string[]
  showSpec: boolean

  setProductName: (v: string) => void
  setSellingPoints: (v: string[]) => void
  setStyle: (v: string) => void
  setSpecMaterial: (v: string) => void
  setSpecColor: (v: string) => void
  setSpecSize: (v: string) => void
  setHasSceneRef: (v: boolean) => void
  setSelectedPages: (v: string[]) => void
  setShowSpec: (v: boolean) => void
}

export const useDetailImageStore = create<DetailImageState>()(
  persist(
    (set) => ({
      productName: '',
      sellingPoints: ['', ''],
      style: 'auto',
      specMaterial: '',
      specColor: '',
      specSize: '',
      hasSceneRef: false,
      selectedPages: ['P1','P2','P3','P4','P5','P6','P7','P8','P9'],
      showSpec: false,

      setProductName: (v) => set({ productName: v }),
      setSellingPoints: (v) => set({ sellingPoints: v }),
      setStyle: (v) => set({ style: v }),
      setSpecMaterial: (v) => set({ specMaterial: v }),
      setSpecColor: (v) => set({ specColor: v }),
      setSpecSize: (v) => set({ specSize: v }),
      setHasSceneRef: (v) => set({ hasSceneRef: v }),
      setSelectedPages: (v) => set({ selectedPages: v }),
      setShowSpec: (v) => set({ showSpec: v }),
    }),
    { name: 'steve-ad-detail-form' }
  )
)
