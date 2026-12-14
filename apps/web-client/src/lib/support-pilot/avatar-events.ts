const portraitChanged = 'lisiaro:profile-portrait-changed'
let revision = 0

export function notifyProfilePortraitChanged() {
  revision += 1
  window.dispatchEvent(new Event(portraitChanged))
}

export const getProfilePortraitRevision = () => revision

export function subscribeProfilePortrait(callback: () => void) {
  window.addEventListener(portraitChanged, callback)
  return () => window.removeEventListener(portraitChanged, callback)
}
