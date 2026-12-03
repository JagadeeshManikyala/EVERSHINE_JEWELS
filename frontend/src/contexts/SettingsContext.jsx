import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { storefrontApi } from '../services/jewelleryService'

const DEFAULT_SETTINGS = {
  business_name: 'EVERSHINE JEWELS',
  logo_url: '',
  whatsapp_number: '',
  contact_number: '',
  address: '',
  business_hours: '',
  instagram_url: '',
  facebook_url: '',
  google_maps_url: '',
  homepage_banner_title: 'Elegance That Lasts Forever',
  homepage_banner_description:
    'Discover timeless gold jewellery crafted to make every moment special.',
  homepage_banner_image_url: '/images/samples/hero-banner.jpg',
  about_title: 'Crafted in Pure Gold, Inspired by Heritage',
  about_story: '',
}

const SettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  loading: true,
  refreshSettings: async () => {},
})

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)

  const refreshSettings = useCallback(async () => {
    try {
      const data = await storefrontApi.getSettings()
      setSettings((prev) => ({ ...prev, ...data }))
    } catch {
      // Keep graceful defaults if API temporarily unreachable
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshSettings()
  }, [refreshSettings])

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  return useContext(SettingsContext)
}
