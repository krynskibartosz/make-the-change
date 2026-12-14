import { sandboxBackPath } from './stripe-sandbox-checkout'
import { sandboxCopy, type SandboxLocale } from './stripe-sandbox-contract'
import { sandboxHeaders } from './stripe-sandbox-security'

const projects = {
  'oliviers-sardaigne': {
    titles: { fr: 'Oliveraie toscane', en: 'Tuscan olive grove', nl: 'Toscaanse olijfgaard' },
    locations: { fr: 'Sassari · Italie', en: 'Sassari · Italy', nl: 'Sassari · Italië' },
    art: 'oliveraie-700.webp', species: 'species-olivier',
    names: { fr: 'L’olivier', en: 'The olive tree', nl: 'De olijfboom' },
  },
  'recifs-coraux-karimunjawa': {
    titles: { fr: 'Restauration des récifs coralliens', en: 'Coral reef restoration', nl: 'Herstel van koraalriffen' },
    locations: { fr: 'Île de Cilik · Indonésie', en: 'Cilik Island · Indonesia', nl: 'Cilik · Indonesië' },
    art: 'cilik-800.webp', species: 'species-acropora-corail-cerf',
    names: { fr: 'Le corail corne de cerf', en: 'Staghorn coral', nl: 'Hertshoornkoraal' },
  },
} as const

const messages = {
  fr: { kicker:'Soutien · Mode test', project:'Projet', simulated:'Montant simulé', expected:'Montant prévu', resume:'Revenir au projet', details:'Récapitulatif de la simulation', learn:'Continuer à explorer', explore:'Voir dans le BioDex', pending:'Aucun paiement de test n’a encore été confirmé. Vous pouvez recharger cette page pour vérifier son état, sans relancer le paiement.', missing:'Impossible de retrouver ce paiement de test.', check:'Vérifiez que vous êtes dans le même navigateur et que le mode test est toujours actif.', cancelled:'La simulation s’est arrêtée avant confirmation.', paid:'Le parcours de test Stripe est terminé.', noEmail:'Aucun e-mail n’a été envoyé.' },
  en: { kicker:'Support · Test mode', project:'Project', simulated:'Simulated amount', expected:'Expected amount', resume:'Back to project', details:'Simulation summary', learn:'Keep exploring', explore:'View in BioDex', pending:'No test payment has been confirmed yet. Reload this page to check its status without starting another payment.', missing:'We couldn’t find this test payment.', check:'Make sure you’re using the same browser and that test mode is still active.', cancelled:'The simulation stopped before confirmation.', paid:'Your Stripe test checkout is complete.', noEmail:'No email was sent.' },
  nl: { kicker:'Steun · Testmodus', project:'Project', simulated:'Gesimuleerd bedrag', expected:'Verwacht bedrag', resume:'Terug naar het project', details:'Overzicht van de simulatie', learn:'Verder ontdekken', explore:'Bekijk in BioDex', pending:'Er is nog geen testbetaling bevestigd. Vernieuw deze pagina om de status te controleren zonder opnieuw te betalen.', missing:'We konden deze testbetaling niet vinden.', check:'Gebruik dezelfde browser en controleer of de testmodus nog actief is.', cancelled:'De simulatie stopte vóór de bevestiging.', paid:'Je Stripe-testbetaling is afgerond.', noEmail:'Er is geen e-mail verzonden.' },
} as const

function escape(value: string) {
  return value.replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char] ?? char))
}

type Result = { locale: SandboxLocale; state: 'paid' | 'pending' | 'cancelled' | 'missing'; slug: string | null; amountCents?: number }

export function stripeSandboxResultView({ locale, state, slug, amountCents }: Result) {
  const t = messages[locale], copy = sandboxCopy(locale)
  const project = slug && Object.hasOwn(projects, slug) ? projects[slug as keyof typeof projects] : null
  const heading = state === 'paid' ? copy.paid : state === 'pending' ? copy.waiting : state === 'cancelled' ? copy.cancelled : t.missing
  const lead = state === 'paid' ? t.paid : state === 'pending' ? t.pending : state === 'cancelled' ? t.cancelled : t.check
  const symbol = state === 'paid' ? '✓' : state === 'pending' ? '…' : state === 'cancelled' ? '×' : '!'
  const back = state === 'missing' ? `/${locale}/projects` : sandboxBackPath(locale, slug)
  const amount = amountCents === undefined ? null : new Intl.NumberFormat(locale, { style:'currency', currency:'EUR' }).format(amountCents / 100)
  const receipt = amount || project ? `<dl aria-label="${escape(t.details)}">${amount ? `<div><dt>${state === 'paid' ? t.simulated : t.expected}</dt><dd>${escape(amount)}</dd></div>` : ''}${project ? `<div><dt>${t.project}</dt><dd>${escape(project.titles[locale])}</dd></div>` : ''}</dl>` : ''
  const art = project && state === 'paid' ? `<figure><img src="/images/lisiaro/carnet-v1/${project.art}" alt="" width="700" height="500"><figcaption>${escape(project.locations[locale])}</figcaption></figure>` : ''
  const next = project && state === 'paid' ? `<section class="next"><p class="eyebrow">${t.learn}</p><h2>${escape(project.names[locale])}</h2><a href="/${locale}/profile/biodex/${project.species}">${t.explore}<span aria-hidden="true"> ↗</span></a></section>` : ''
  return new Response(`<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${escape(heading)} · Lisiaro</title><link rel="icon" href="/brand/lisiaro-support-32.png"><link rel="stylesheet" href="/presentation/stripe-review-result.css"></head><body><header class="frame"><a class="brand" href="/${locale}"><img src="/brand/lisiaro-support.svg" alt="" width="32" height="32">Lisiaro</a></header><main class="frame"><section class="result${art ? ' editorial' : ''}"><div class="summary"><span class="symbol" aria-hidden="true">${symbol}</span><p class="eyebrow">${t.kicker}</p><h1>${escape(heading)}</h1><p class="lead">${escape(lead)}</p>${receipt}<p class="note">${escape(copy.end)} ${escape(t.noEmail)}${state === 'cancelled' ? ' ' + escape(copy.preserved) : ''}</p><a class="action" href="${escape(back)}">${escape(slug ? t.resume : copy.back)}<span aria-hidden="true"> ↗</span></a></div>${art}</section>${next}</main></body></html>`, {
    status: state === 'missing' ? 404 : 200,
    headers: {
      ...sandboxHeaders,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'self'; img-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
    },
  })
}
