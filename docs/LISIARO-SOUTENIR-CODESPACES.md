# Essayer Lisiaro Soutenir sans serveur Mac

Ouvrir GitHub Codespaces sur **la branche qui contient le changement à essayer**, avec la configuration **Lisiaro Soutenir (démo privée)**. Node.js 24 et le port 3001 sont préconfigurés. Au premier démarrage, le conteneur installe la version pnpm du dépôt (10.34.1) et les dépendances du snapshot Soutenir, sans modifier son lockfile. Aucun serveur ne se lance tout seul.

1. Quand l’installation se termine, lancer à la racine du dépôt :

   ```bash
   node releases/soutenir/2026-12-14/scripts/dev-soutenir.mjs
   ```

2. Dans **Ports**, vérifier que **3001** est bien **Private**. Ne choisir ni **Public** ni **Private to Organization**. Ouvrir l’URL depuis cet onglet et aller à `/fr` ou `/fr/projects`. Le serveur tourne dans le Codespace ; fermer le Mac ne lance ni ne redéploie rien sur Vercel. Les changements apportés dans ce Codespace se voient après l’actualisation à chaud du serveur.
3. **Ctrl+C** arrête le serveur. Dans [Vos Codespaces](https://github.com/codespaces), choisir **Stop codespace** pour arrêter le calcul quand l’essai est terminé. Fermer l’onglet seul ne l’arrête pas immédiatement ; les quotas et frais éventuels dépendent du compte GitHub.

Les ports Codespaces sont [privés par défaut](https://docs.github.com/en/codespaces/reference/security-in-github-codespaces#port-forwarding), mais ce fichier ne peut pas empêcher un propriétaire de rendre le port public. Dans une organisation, seule une [politique Codespaces](https://docs.github.com/en/codespaces/managing-codespaces-for-your-organization/restricting-the-visibility-of-forwarded-ports) peut interdire les autres modes de visibilité. Aucun port autre que 3001 n’est prévu pour cet essai. Pour l’actualisation à chaud, Next.js accepte seulement l’origine du port 3001 de ce Codespace ; aucun domaine générique n’est autorisé.

## Démo, sans identifiants

Le serveur écoute sur `127.0.0.1:3001`. Le lanceur utilise les données fictives de Soutenir, ne transmet aucun secret Codespaces au serveur et refuse les fichiers `.env` actifs dans le snapshot ou l’application. **Ne pas créer de fichier d’environnement, copier de configuration Vercel, activer les vrais comptes, Stripe ou Supabase hébergé.** Certains médias ou fonds de carte publics peuvent toujours nécessiter Internet.

Sur un autre cloud avec Node.js 24, l’installation manuelle depuis la racine est également possible :

```bash
cd releases/soutenir/2026-12-14
npm exec --yes --package=pnpm@10.34.1 -- pnpm install --frozen-lockfile
node scripts/dev-soutenir.mjs
```

Rester sur le snapshot `releases/soutenir/2026-12-14`, pas sur la racine monorepo : Atlas, Studio, Studio partenaire et le déploiement Vercel ne font pas partie de cette recette. Une préversion Netlify est un déploiement séparé : elle ne remplace pas l’actualisation à chaud du Codespace.
