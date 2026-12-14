# Lisiaro Soutenir · ouverture des comptes
Brouillon de revue. Ne pas activer les comptes ni modifier les modèles d’e-mail partagés avec Studio sur la base de cette branche seule.

## Garde-fous avant ouverture
- Vérifier le projet Supabase Lisiaro, distinct de Virdel, ainsi que l’envoi SMTP depuis un domaine autorisé, les confirmations obligatoires, les limites, les modèles d’e-mail et les trois URL de retour explicites.
- Tester les modèles de confirmation et récupération sans activer le suivi des clics. L’ouverture du lien GET ne consomme pas le jeton : confirmation explicite en POST. Vérifier la compatibilité des flux Studio séparément avant toute modification des modèles partagés.
- Compléter la notice avant collecte : responsable du traitement et coordonnées, finalités et bases légales, destinataires et transferts vérifiés, durées et droits. Le formulaire Contact actuel ne transmet pas les messages ; il n’est pas à présenter comme canal d’exercice des droits. Confirmer une adresse surveillée et tester son fonctionnement.
- En préversion isolée, tester deux boîtes externes contrôlées : A FR et B NL, parcours EN également vérifié. Confirmer aucune session avant vérification, connexion dans un navigateur vierge, isolation des profils et rôles Studio, récupération B avec rejet de l’ancien mot de passe, et rejet du lien réutilisé. Ne pas consigner adresses, mots de passe ou jetons.
- Garder les encaissements séparés. Une inscription ne doit ni confirmer un paiement ni donner de rôle Studio.

Références : [SMTP](https://supabase.com/docs/guides/auth/auth-smtp), [modèles e-mail](https://supabase.com/docs/guides/auth/auth-email-templates), [redirections](https://supabase.com/docs/guides/auth/redirect-urls), [RGPD art. 13](https://eur-lex.europa.eu/eli/reg/2016/679/oj/fra).
