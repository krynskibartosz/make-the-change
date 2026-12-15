# Lisiaro Stripe #7 — recette hybride en environnement de test

Le 14 décembre 2026, Chrome a ouvert le vrai Checkout Stripe, qui a affiché son environnement de test. L'essai portait sur l'article fictif à **13,50 EUR**. Avec le moyen de paiement de test documenté et une adresse fictive, Stripe a retourné un Checkout payé en mode test. Le listener Stripe CLI a transmis la vraie notification signée jusqu'à la route avec son code exact compilé.

- La première tentative a créé la session mais la liaison en base a été volontairement indisponible : réponse 503, aucune URL divulguée. La seconde a réutilisé la session et l'a liée, la troisième a repris cette session sans la recréer.
- La notification signée a persisté un événement, une tentative payée et un seul marqueur pour vérification humaine. Deux rapprochements opérateur successifs ont conservé ces quantités.
- Deux essais non soumis ont été clôturés par expiration via l'API Stripe. La notification d'expiration signée a atteint le webhook, a reçu 204 comme événement hors de son périmètre et n'a déclenché aucun effet de commande.
- Les trois suites locales, dont TypeScript strict, signature Stripe SDK et PostgreSQL PGlite, ont aussi passé après la mise à jour des formats de clés test et le prix fixe EUR.

**Limite importante : Stripe était réellement hébergé ; les routes et PostgreSQL tournaient localement.** Le pont a converti les appels PostgREST en exécution PostgreSQL avec le rôle serveur. Rien n'a été appliqué à un projet Supabase hébergé. Ce n'est pas une validation des permissions du Supabase hébergé, d'une livraison webhook vers Vercel Preview ni des accès opérateur réels. Aucun code n'a été déployé depuis cette recette ; aucun argent réel, e-mail ou envoi physique. Ne pas utiliser les bases actuelles Lisiaro ou Virdel pour la suite.
