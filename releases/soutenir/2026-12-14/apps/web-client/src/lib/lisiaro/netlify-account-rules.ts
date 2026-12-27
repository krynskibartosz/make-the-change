export const identityHost = 'lisiaro-soutenir-preversion.netlify.app'

export function netlifyIdentityAvailable(host: string | null) {
  return host === identityHost
}

export function onlyConfirmationHash(hash: string) {
  const values = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash)
  const token = values.get('confirmation_token')
  return Array.from(values).length === 1 && token !== null && /^[a-zA-Z0-9._~-]{12,512}$/.test(token)
}

export function validIdentityPassword(value: string) {
  return [...value].length >= 15 && new TextEncoder().encode(value).length <= 72
}
