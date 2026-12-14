# Lisiaro Soutenir · source de production versionnée

Le dossier [2026-12-14](./2026-12-14/) reproduit le workspace autonome de cette version de **Soutenir**, vérifiée en production sur `lisiaro-soutien.vercel.app`. Il n’est ni connecté à Vercel ni activé par ce commit.

| Repère | Référence |
|---|---|
| Source de la livraison | `2c65cfb4007f9c8dc31afebdee63b9407d7533ba` (`lisiaro/soutenir-production-2026-12-14`) |
| Déploiement contrôlé lors de la livraison | `dpl_7qUBJjyaWaacPLiYd8k4qsaGidJk` |
| Destination active lors de la livraison | [Lisiaro Soutenir](https://lisiaro-soutien.vercel.app) |
| Outillage du snapshot | Node.js 24 recommandé, pnpm 10.34.1, Next.js 16.5.1, React 19.3.1 |

## Vérifier ou lancer en local

Extraire d’abord **le contenu** du dossier de release dans un répertoire indépendant du checkout parent. Cela évite de mélanger les deux locks et les deux ensembles de paquets qui partagent les mêmes noms.

```sh
release_dir=$(mktemp -d)
git archive HEAD:releases/soutenir/2026-12-14 | tar -x -C "$release_dir"
cd "$release_dir"
corepack pnpm install --frozen-lockfile
MTC_APP_SURFACE=support MTC_LISIARO_PREVIEW=1 NEXT_PUBLIC_MTC_DATA_SOURCE=mock corepack pnpm --filter @make-the-change/web-client build
```

La commande ci-dessus utilise le mode de simulation local, pas les services de production. Les références backend éventuellement nécessaires au build local ou à une intégration contrôlée se configurent séparément avec des valeurs de test autorisées, jamais dans Git. Aucun `.vercel/`, fichier `.env`, jeton, mot de passe ou valeur d’environnement de Vercel n’est archivé ici.

## Isolation vis-à-vis du dépôt principal

- Le workspace racine conserve son lock, son pipeline, `apps/web`, `apps/web-client`, `packages/core`, et les autres sources historiques sans changement. La liste explicite de ses workspaces ne contient pas ce dossier.
- L’archive inclut seulement la surface Soutenir et sa dépendance `core`. Ce n’est ni une intégration au workspace racine ni une migration de Studio ou d’Atlas.
- Aucun changement des réglages GitHub/Vercel, des liens de projet ou des domaines. Ne pas lancer `vercel link`/un déploiement depuis le dépôt principal pour ce snapshot. Si un déploiement est demandé ultérieurement, isoler la release et contrôler précisément projet, environnement et domaines avant toute publication.

L’entrée de revue Stripe est facultative et temporaire : variable serveur `LISIARO_STRIPE_REVIEW_ENTRY=1`, seul projet cible Soutenir, lien vers le labo indépendant protégé, aucun paiement réel, arrêt automatique le 17 décembre 2026 à 14:44:28 UTC. Aucun identifiant d’accès n’est dans cette release.
