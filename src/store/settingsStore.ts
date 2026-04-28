import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SettingsState {
  openaiApiKey: string
  geminiApiKey: string
  setOpenaiApiKey: (key: string) => void
  setGeminiApiKey: (key: string) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      openaiApiKey: '',
      geminiApiKey: '',
      setOpenaiApiKey: (key) => set({ openaiApiKey: key }),
      setGeminiApiKey: (key) => set({ geminiApiKey: key }),
    }),
    { name: 'steve-ad-tool-settings' }
  )
)
