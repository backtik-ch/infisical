# Infisical Backtik

[Backtik Infisical Release](.github/workflows/backtik-release.yml) vérifie chaque lundi à 03 h 23 UTC les [releases stables d’Infisical](https://github.com/Infisical/infisical/releases). Il fusionne les tags officiels dans la branche `backtik`, conserve les workflows du fork et construit l’image standalone officielle avec les changements de la branche. L’historique Git conserve le lien avec chaque tag amont intégré.

Après la construction de l’image Linux `amd64` pour le serveur Dokploy Backtik, le workflow publie `ghcr.io/backtik-ch/infisical:vX.Y.Z`, met à jour le tag `latest` et crée la release GitHub du même numéro. Lorsque plusieurs versions attendent, il traite les plus anciennes d’abord. Un conflit sur le code ou un build en échec interrompt la publication. Après correction sur `backtik`, utiliser **Run workflow** dans les [Actions du fork](https://github.com/backtik-ch/infisical/actions/workflows/backtik-release.yml).

## Utiliser une release

Dans la configuration de déploiement, sélectionner l’image versionnée indiquée dans les [releases Backtik](https://github.com/backtik-ch/infisical/releases). Le workflow publie les images. Le gestionnaire du déploiement applique les mises à jour et Infisical exécute ses migrations au démarrage. Pour Docker Compose, suivre la [procédure de mise à niveau Infisical](https://infisical.com/docs/self-hosting/deployment-options/docker-compose#upgrade-infisical) et consulter les [notes de mise à niveau de la version amont](https://upgrade.infisical.com/).

## Connexion Authentik

Le bouton **Continue with Authentik** est disponible dans les interfaces v3 et v4. Il utilise la connexion communautaire d’Infisical. Il ouvre une session sur un compte Infisical existant, accepté et vérifié, dont l’adresse correspond à celle vérifiée par Authentik. La politique de méthodes de connexion de l’instance et les règles des organisations s’appliquent.

Créer un fournisseur OAuth2/OpenID Connect confidentiel dans Authentik avec une clé de signature RSA et une URI de retour stricte `https://<infisical>/api/v1/sso/authentik`. Restreindre l’application aux utilisateurs autorisés. Vérifier que le fournisseur émet `sub`, `email` et `email_verified: true` pour les utilisateurs dont il a effectivement vérifié l’adresse. Voir la [configuration OAuth2 d’Authentik](https://docs.goauthentik.io/add-secure-apps/providers/oauth2/).

Définir `SITE_URL` sur l’URL HTTPS publique d’Infisical et activer `HTTPS_ENABLED`. Renseigner `AUTHENTIK_ISSUER` avec l’URL de l’application Authentik, par exemple `https://auth.example.com/application/o/infisical/`, puis `AUTHENTIK_CLIENT_ID` et `AUTHENTIK_CLIENT_SECRET` dans l’environnement du service. Si une liste de méthodes est configurée, activer **Authentik** dans **Server Admin → Authentication**. Redémarrer le service et tester la connexion avec un compte Infisical vérifié.
