import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface BgRemoverState {
  selectedPreset: string
  customBg: string
  setSelectedPreset: (v: string) => void
  setCustomBg: (v: string) => void
}

export const useBgRemoverStore = create<BgRemoverState>()(
  persist(
    (set) => ({
      selectedPreset: '',
      customBg: '',
      setSelectedPreset: (v) => set({ selectedPreset: v }),
      setCustomBg: (v) => set({ customBg: v }),
    }),
    { name: 'steve-ad-bg-form' }
  )
)
