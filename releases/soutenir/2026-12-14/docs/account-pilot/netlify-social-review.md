# Lisiaro Soutenir: connexions externes (ne pas activer en production)

## État et choix

- Le 15 décembre 2026, le réglage public Netlify indique e-mail actif, inscriptions ouvertes, confirmation imposée, Google désactivé. L’inscription et la connexion existantes restent intactes.
- [Netlify Identity : configuration](https://docs.netlify.com/manage/security/secure-access-to-sites/identity/registration-login/#external-provider-authentication) : **Identity → Registration → External providers → Add provider → Google**. L’offre [Free](https://docs.netlify.com/manage/security/secure-access-to-sites/identity/plans-and-pricing/) inclut le fournisseur. En mode non personnalisé, Netlify présente sa propre application OAuth ; aucun secret Google propre à Lisiaro n’est nécessaire. Un client personnalisé n’est pas requis pour cet essai.
- Apple n’est ni dans la liste des fournisseurs Netlify ni dans le SDK utilisé. [Apple pour le Web](https://developer.apple.com/help/account/capabilities/configure-sign-in-with-apple-for-the-web) exige un Services ID associé à un App ID principal éligible. Une autre architecture avec compte Apple Developer, clé privée et validation dédiée serait un projet distinct. Aucun bouton Apple factice.

## Condition non négociable: un mot de passe non confirmé ne doit jamais profiter d’une autre identité

Le [GoTrue public de Netlify](https://github.com/netlify/gotrue/blob/master/api/external.go) recherche un ancien compte par adresse vérifiée du fournisseur, puis peut confirmer un utilisateur encore non confirmé. Ceci ne prouve pas le comportement de la version hébergée. Les docs Netlify consultées n’exposent pas de réglage imposant une liaison explicite après authentification des deux côtés.

Il faut une garantie du fournisseur sur l’isolation ou l’invalidation du mot de passe au moment de ce rapprochement, et une recette isolée. Les barrières dans Lisiaro ne contrôlent pas l’endpoint Identity lui-même. Ne pas activer Google dans le dashboard de production sous prétexte que le bouton est encore masqué. Ne pas activer l’autoconfirmation, ne pas déplacer les comptes et ne pas fusionner des données par adresse e-mail. Pour les identités Google, l’application limite ce premier parcours aux adresses Gmail gérées par Google ; [Google distingue](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token) les adresses tiers qu’il ne peut pas attester durablement.

Si Netlify ne confirme pas une jonction sûre: un espace d’auth séparé, uniquement Google, avec PKCE et une clé d’application propre par émetteur+identifiant ; aucun rattachement aux comptes Netlify/Studio ni synchronisation d’e-mail. Le client Google, une instance isolée et la recette de retour sont des dépendances de cette variante, pas des promesses d’activation.

## Recette préalable dans un site d’essai, séparé du site et de l’annuaire publics

1. Reprendre cette branche sur un site gratuit réservé à l’essai et épingler temporairement le nom d’hôte de ce site dans la copie d’essai. Ne pas réutiliser l’instance Identity publique. Préserver la confirmation d’adresse.
2. Confirmer le comportement côté fournisseur sur la jonction d’identité. Les comptes existants doivent garder leurs droits, un mot de passe non confirmé ne peut jamais acquérir ces droits, une identité ne se rattache pas par un champ modifiable. L’absence de preuve est bloquante.
3. Vérifier que le SDK revient dans le même onglet et à la route d’origine `/<locale>/member/google?attempt=…`. Cette route requiert l’identifiant d’essai local de l’onglet, à usage unique et à courte durée de vie. Si Netlify revient à la racine ou si la politique de navigateur retire la référence, **ne pas accepter un fragment par défaut**; utiliser un mécanisme avec état validé pris en charge par le fournisseur.
4. Safari iPhone et desktop : fournisseur absent = aucun bouton ; FR/EN/NL ; lien Confidentialité ; Gmail contrôlé ; annulation ; onglet différent ; actualisation du profil ; déconnexion ; méthodes e-mail inchangées ; aucune autorisation Studio ni donnée d’essai ou de paiement transférée. Ne pas copier de jeton, d’adresse privée ni de mot de passe dans la recette.
5. Avant ouverture : choisir et vérifier un vrai canal de confidentialité surveillé. Le lien formulaires → notice ne suffit pas si Contact ne fournit aucun moyen de joindre l’équipe.

## Déploiement si et seulement si les contrôles ci-dessus sont verts

- `MTC_SUPPORT_NETLIFY_GOOGLE_ENABLED=1` est une autorisation applicative distincte, uniquement sur l’hôte Netlify de Soutenir. Le bouton exige aussi `getSettings().providers.google === true`. La découverte s’effectue côté navigateur, sans attendre la réponse pour afficher le formulaire e-mail. La configuration initiale n’active ni le drapeau ni le fournisseur distant.
- Pour revenir en arrière : d’abord désactiver le fournisseur dans Netlify Identity, puis enlever le drapeau et redéployer. Cela ne supprime aucun utilisateur et ne change pas la connexion par mot de passe.
- Le logo est repris sans modification de ses tracés depuis l’[asset officiel Google](https://developers.google.com/static/identity/images/branding_guideline_sample_lt_sq_sl.svg).
- La typographie du bouton suit [Google Branding Guidelines](https://developers.google.com/identity/branding-guidelines), via Google Sans Medium hébergé localement sous [SIL OFL](https://github.com/google/fonts/blob/main/ofl/googlesans/OFL.txt). Pas d’appel à Google Fonts au rendu.

## Vérifié sur le code préparé, hors production

- 12 contrôles ciblés : les cinq contrôles de la connexion e-mail sont rejoués, plus sept pour les transitions Google, aucune modification des accès Studio, confirmation et confidentialité des fragments. Le nouveau type a été contrôlé avec les types réels du SDK Netlify 2.0.1, de React 19 et de Next 16.
- Rendu WebKit : 320×680 clair FR inscription, 390×844 sombre EN connexion, 1440×900 sombre NL connexion, puis 320×680 NL sans fournisseur. Le bouton apparaît uniquement quand autorisé, mesure au moins 44 px, fonctionne au clavier, et reste visible au premier écran à l’inscription. Le titre n’est pas coupé et la notice reste accessible au scroll.
- Second essai avec le vrai SDK 2.0.1, deux serveurs **locaux TLS** et un IdP synthétique : l’état navigateur passe par la redirection, le cookie est reçu par le serveur de profil puis après actualisation, la déconnexion efface les cookies et l’annulation revient à la connexion sans vérifier un profil. Aucun compte réel, fournisseur distant ou Secret n’a été utilisé.
- La documentation et ces tests ne valident pas la jonction d’identité du vrai service ni son URL de retour. Google reste désactivé.
