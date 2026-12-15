# Infisical Backtik

[Backtik Infisical Release](.github/workflows/backtik-release.yml) vérifie chaque jour à 03 h 23 UTC les [releases stables d’Infisical](https://github.com/Infisical/infisical/releases). Il fusionne les tags officiels dans la branche `backtik`, conserve les workflows du fork et construit l’image standalone officielle avec les changements de la branche. L’historique Git conserve le lien avec chaque tag amont intégré.

Après la construction des images Linux `amd64` et `arm64`, le workflow publie `ghcr.io/backtik-ch/infisical:vX.Y.Z`, met à jour le tag `latest` et crée la release GitHub du même numéro. Lorsque plusieurs versions attendent, il traite les plus anciennes d’abord. Un conflit sur le code ou un build en échec interrompt la publication. Après correction sur `backtik`, utiliser **Run workflow** dans les [Actions du fork](https://github.com/backtik-ch/infisical/actions/workflows/backtik-release.yml).

## Utiliser une release

Dans la configuration de déploiement, sélectionner l’image versionnée indiquée dans les [releases Backtik](https://github.com/backtik-ch/infisical/releases). Le workflow publie les images. Le gestionnaire du déploiement applique les mises à jour et Infisical exécute ses migrations au démarrage. Pour Docker Compose, suivre la [procédure de mise à niveau Infisical](https://infisical.com/docs/self-hosting/deployment-options/docker-compose#upgrade-infisical) et consulter les [notes de mise à niveau de la version amont](https://upgrade.infisical.com/).
