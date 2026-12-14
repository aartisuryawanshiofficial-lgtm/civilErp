import { useEffect, useState } from 'react'

// Chrome/Edge (Android and desktop) fire this before they'd otherwise show
// their own install UI — capturing it lets us trigger that same native
// prompt from our own menu instead. Not part of the standard DOM lib types.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export type InstallPlatform = 'ios' | 'android' | 'desktop'

function detectPlatform(): InstallPlatform {
  const ua = navigator.userAgent
  if (/iPad|iPhone|iPod/.test(ua)) return 'ios'
  // iPadOS 13+ reports as a Mac but is touch-capable — the one reliable way
  // to tell it apart from an actual Mac.
  if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return 'ios'
  if (/Android/.test(ua)) return 'android'
  return 'desktop'
}

function detectStandalone(): boolean {
  if (window.matchMedia('(display-mode: standalone)').matches) return true
  // iOS Safari's own (non-standard) way of reporting "launched from the
  // home screen icon" — there's no matchMedia equivalent there.
  return (navigator as Navigator & { standalone?: boolean }).standalone === true
}

// Drives the "Install app" menu item: which platform to word it for, whether
// the browser already has a native prompt ready to fire, and whether the
// app is already installed (in which case the caller should show nothing).
export function useInstallPrompt() {
  const [platform] = useState<InstallPlatform>(detectPlatform)
  const [isInstalled, setIsInstalled] = useState(detectStandalone)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    function onBeforeInstallPrompt(e: Event) {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    function onAppInstalled() {
      setIsInstalled(true)
      setDeferredPrompt(null)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [])

  // iOS has no programmatic install API at all — Safari only offers it
  // through its own Share sheet — so there we can only ever show
  // instructions, never a real "it worked" signal. Chromium platforms do
  // have one (the deferred prompt), so there we wait for it before
  // offering anything clickable.
  const canOfferInstall = !isInstalled && (platform === 'ios' || deferredPrompt !== null)

  async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    if (!deferredPrompt) return 'unavailable'
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    setDeferredPrompt(null)
    if (outcome === 'accepted') setIsInstalled(true)
    return outcome
  }

  return { platform, isInstalled, canOfferInstall, hasNativePrompt: deferredPrompt !== null, promptInstall }
}
