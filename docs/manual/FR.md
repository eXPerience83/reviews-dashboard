# Guide utilisateur — Google Reviews Dashboard

> Version v0.2.0, préparée pour une distribution stable. Le candidat a passé la validation dans Chrome de référence (#10) ; aucune relecture linguistique native exhaustive ni validation d’installation spécifique n’a été effectuée. Publication et artefact final : #12.

## 1. Démarrage rapide

Utilisez Google Chrome et le fichier `generar_dashboard.html` issu de la compilation autorisée. Ouvrez-le directement comme fichier local (`file://`). Aucun serveur, Node, Python, extension ou installation supplémentaire n'est nécessaire. Les imports manuels et les exports fonctionnent hors connexion. Apify est facultatif.

Commencez par la [démo fictive](../demo/README.md). Téléchargez les deux fichiers bruts, sans transformation. Sélectionnez la source JSONL/JSON, importez `reviews.jsonl` et, facultativement, `config.json`. Cliquez sur **Générer le tableau de bord**, ouvrez le fichier HTML téléchargé et choisissez **Toute la période importée**. Résultats attendus : 5 avis comptabilisés, note moyenne de 3,8 et 2 avis exclus des calculs du magasin (3 dans l’indicateur des exclusions, dont l’avis à mentions multiples). Les dates de la démo sont fixes.

## 2. Générer un tableau de bord

1. Sélectionnez un ou plusieurs fichiers JSONL ou JSON compatibles avec Apify. Le CSV n'est pas pris en charge.
2. Si plusieurs magasins sont détectés, choisissez-en un. Chaque tableau de bord concerne un seul magasin.
3. Importez éventuellement le JSON de configuration de ce magasin. Si l'identité ne correspond pas, changez de magasin ou continuez sans configuration ; ne forcez pas la correspondance.
4. La consolidation des captures est le mode par défaut. Vous pouvez choisir la dernière capture ou une capture complète précise. Les observations ayant le même identifiant sont rapprochées ; les observations anciennes absentes de la dernière capture peuvent devenir des enregistrements d'audit. Les doublons contradictoires dans une capture sont bloqués.
5. Vérifiez le résumé, cliquez sur **Générer le tableau de bord**, enregistrez et ouvrez `dashboard_tienda_<store_id>.html`.

Les captures communes montrent r51 (`f5e0d64634fe24bb`) avec la démonstration fictive en espagnol. Pour le logiciel de ce candidat, consultez [LICENSE](../../LICENSE.md) ; les données CC BY ont des conditions distinctes.

![Générateur avec fichiers de démonstration fictifs](../images/generator-files.webp)

Sans configuration, les objectifs mensuels sont de 200 avis par magasin et 20 par membre du personnel commercial. La détection automatique des prénoms est indicative ; vérifiez toujours les personnes et leurs alias.

Les nouveaux imports exigent le `reviewId` d’origine de chaque avis. Les lignes sans identifiant vérifiable sont omises et signalées ; elles ne permettent pas d’établir une couverture complète. Une capture sans identifiant valide est refusée. Les anciennes sauvegardes complètes conservent les identifiants locaux comme non vérifiés, sans les promouvoir automatiquement.

## 3. Lire le rapport

La période initiale couvre les 30 derniers jours calendaires, aujourd'hui inclus. Choisissez le mois en cours, un mois présent dans les données ou Toute la période importée. Les objectifs mensuels ne sont pas calculés au prorata ; pour la période complète, la comparaison avec l’objectif mensuel du magasin n’est pas affichée. Le classement conserve l’objectif mensuel et le pourcentage de chaque conseiller ; les alertes continuent de comparer son nombre d’avis à cet objectif. Les dates absentes ou invalides peuvent apparaître dans la période complète, mais pas dans une période délimitée.

Pour le calcul des périodes, les dates et heures avec fuseau sont interprétées dans Europe/Madrid ; les dates civiles sans fuseau sont conservées. Si le mois en cours est comparé au mois précédent, celui-ci est pris en entier, et non sur le même nombre de jours.

- Résumé : avis comptabilisés, note moyenne, répartition et objectifs. Les métriques globales Google, si disponibles, proviennent de la capture et ne correspondent pas aux calculs de la période.
- Classement : un seul membre du personnel éligible détecté reçoit un crédit individuel. Plusieurs mentions éligibles comptent pour le magasin sans crédit individuel multiple. Les personnes éligibles à zéro avis restent visibles.
- Avis : filtrez les avis identifiés, non identifiés, à mentions multiples, hors classement et les enregistrements d'audit. Vérifiez le texte avant de corriger l'attribution. Une correspondance automatique ne prouve ni identité ni performance. Les cartes des avis de la période et du suivi ouvrent l’explorateur avec leur filtre, sans changer la période. Les filtres distinguent modification, plusieurs commerciaux, configuration du classement et autres motifs ; les mentions multiples comptent pour le magasin, pas pour le classement.
- Alertes : avis comptabilisés de 3 étoiles ou moins et alertes de session. Les avis modifiés ou exclus restent visibles mais ne comptent pas. Une absence possible ne confirme pas une suppression par Google. Lors d'une consolidation, les anciens enregistrements d'audit ne comptent pas ; lors d'une mise à jour incrémentale, la seule absence d'une observation ne retire pas automatiquement son crédit antérieur.
- Les comparaisons utilisent les avis comptabilisables disponibles, y compris l’historique conservé. Une couverture incertaine est signalée dans le résumé, le classement et le JPG ; sans données antérieures comptabilisables, aucun zéro ni écart n’est déduit. Une capture partielle ne prouve pas une baisse.

![Résumé et indicateurs de la démonstration fictive](../images/dashboard-summary.webp)

![Classement commercial de la démonstration fictive](../images/dashboard-ranking.webp)

## 4. Configuration du personnel

Ouvrez la configuration. Ajoutez des membres du personnel et des alias séparés par des virgules (variantes, surnoms ou formes convenues). Réglez les objectifs du magasin et des personnes. Cliquez sur **Appliquer toutes les modifications** avant de vérifier les résultats. Vous pouvez également corriger une attribution depuis l'explorateur d'avis.

Actif et au classement : éligible au crédit individuel, visible même à zéro. Actif hors classement : identifiable, mais sans crédit individuel. Ignoré : aucun crédit attribué à cette identité, qui n'est pas recréée automatiquement. Fusionnez vers une personne active pour réunir les alias sans doubler les objectifs. Ignorer ou réactiver un groupe existant conserve la fusion ; ne fusionnez pas deux personnes uniquement parce qu'elles portent le même prénom.

Les noms composés ambigus nécessitent une vérification manuelle. La configuration explicite est prioritaire sur le catalogue. N'utilisez pas le classement automatique comme évaluation professionnelle définitive.

Modifiez la langue de l'interface ou le thème graphique dans la configuration, puis appliquez les changements. La v0.2.0 propose six langues d’interface expérimentales. Le candidat r55, postérieur à la v0.2.0 (#52), ajoute le valencien, le catalan, le basque et le galicien (dix langues au total). Dans r55, si Chrome ne prend pas en charge les formats régionaux Intl demandés, les dates et nombres utilisent es-ES, sans modifier la préférence linguistique ni le fuseau d'analyse Europe/Madrid. Elles ne modifient pas les données originales des avis. Le thème concerne le HTML et le JPG, pas les calculs. Cinq thèmes sont disponibles : bleu (par défaut), jaune, vert, orange chaud et violet.

![Configuration du personnel, de la langue et du thème](../images/dashboard-config.webp)

## 5. Actualiser les données et étendre l'historique

Dans **Actualiser les données**, choisissez **Importer JSON/JSONL** pour une nouvelle capture du même magasin. Vérifiez l'aperçu puis cliquez sur **Appliquer la mise à jour** ou abandonnez. Le rapport ne change pas avant confirmation. Les mises à jour par identifiant conservent les anciennes observations non reçues et les exclusions établies ; ne supposez pas une couverture complète.

Pour les fichiers plus anciens, utilisez **Étendre l’historique (plusieurs JSON/JSONL)**. Le lot est validé et appliqué en bloc. Une ancienne observation ne remplace pas une observation plus récente et ne change pas les métriques globales de la dernière capture. Les dates et identités doivent être fiables. Des identifiants locaux ambigus, des identités incompatibles ou des doublons contradictoires peuvent entraîner le rejet du lot afin de protéger les indicateurs. Ne modifiez pas les identifiants pour forcer l'import.

![Aperçu de la mise à jour incrémentale des données](../images/dashboard-update.webp)

## 6. Acquisition facultative via Apify (en ligne)

Utilisez votre propre compte, un jeton personnel et uniquement des magasins et données que vous êtes autorisé à traiter. Vérifiez les conditions de Google et d'Apify. Ne partagez ni jetons ni données personnelles. Consultez la [documentation officielle d'Apify](https://docs.apify.com/integrations/api) pour gérer votre jeton.

Dans le générateur, sélectionnez Apify comme source et saisissez un lien Google Maps ou un Place ID. Dans le tableau de bord, la cible est liée au magasin et n'est pas modifiable. Les paramètres initiaux sont de 90 jours calendaires, 600 avis maximum et une limite demandée de 0,75 USD. Vérifiez et ajustez ces valeurs. Les champs acceptent 1–365 jours, 1–5000 avis et 0,01–10 USD. La langue d'acquisition est distincte de la langue de l'interface : le fournisseur actuel demande `es`, sans que cela établisse la langue réelle des textes.

Avant de cliquer sur **Récupérer les avis**, vérifiez les tarifs actuels, le compte, la cible, la période, le nombre maximal et la limite demandée en USD, puis confirmez votre consentement. Des frais peuvent s'appliquer même si peu ou aucun avis ne sont obtenus ; le coût final est indiqué par le service ou reste inconnu. Le coût exact et la couverture ne sont pas garantis. Ne contournez pas un contrôle préalable (preflight) en échec.

Suivez la progression. Si la connexion échoue après le lancement, ne répétez pas le POST : vérifiez l'exécution dans votre compte. Avec un Run ID existant et le jeton correspondant, **Récupérer les résultats** récupère cette exécution sans en lancer une autre. L'annulation est limitée aux exécutions lancées et contrôlées par la session ; fermer l'onglet n'annule pas l'exécution distante. Gérez les autres exécutions depuis Apify.

Dans le générateur, cliquez sur **Confirmer le magasin et utiliser les avis** avant de générer. Dans le tableau de bord, vérifiez l'aperçu puis appliquez la mise à jour. En cas d'échec API, conservez les données existantes et importez manuellement. Ne désactivez pas CORS et n'utilisez pas de proxy public. Le jeton reste en mémoire, sans être enregistré dans le HTML, la configuration ou les sauvegardes.

## 7. Enregistrer, exporter et restaurer

| Fichier | Utilisation |
| --- | --- |
| HTML du tableau de bord | Données et configuration ; cliquez sur Enregistrer le tableau de bord actualisé et vérifiez le téléchargement avant de fermer. |
| Configuration JSON | Personnel, alias, objectifs et préférences ; pas d'historique des avis. |
| JSONL des avis observés | Observations de la dernière capture/mise à jour ; pas de sauvegarde complète de l'historique. |
| Sauvegarde complète JSON | Historique, provenance, alertes et configuration ; à restaurer uniquement dans le générateur actualisé. |
| Classement JPG | Image de la période et du thème ; pas une sauvegarde. Peut contenir des prénoms et indicateurs du personnel : partage autorisé uniquement. |

Exporter la configuration applique d’abord les modifications de configuration en attente. Cela ne remplace pas l’enregistrement du HTML actualisé ni une sauvegarde JSON complète pour conserver les avis et l’historique.

Appliquez les changements puis enregistrez le HTML actualisé. Chrome utilise son système de téléchargement habituel ; aucun fichier n'est écrasé automatiquement. Pour remplacer un ancien fichier, activez la demande d'emplacement d'enregistrement dans Chrome et vérifiez le nom. Rouvrez le fichier téléchargé avant de supprimer une ancienne copie. Le navigateur ne conserve pas seul les changements de session.

Pour restaurer, ouvrez le générateur actualisé, sélectionnez la sauvegarde JSON dans la section de restauration complète, cliquez sur **Restaurer et générer le tableau de bord**, confirmez le résumé puis ouvrez le nouveau HTML. N'importez pas une sauvegarde comme capture d'avis. Conservez des copies privées et vérifiez identité, compteurs et configuration.

![Export JPG du classement](../images/ranking-export-jpg.webp)

![Restauration d'une sauvegarde JSON complète dans le générateur](../images/generator-restore.webp)

## 8. Dépannage et confidentialité

- Aucun avis dans la période : choisissez Toute la période importée et vérifiez dates et couverture.
- Configuration incompatible ou capture rejetée : vérifiez magasin, dates, format, identifiants et limites. Ne forcez pas l'import et ne supprimez pas les exclusions pour augmenter les chiffres.
- Avis non identifié ou mal attribué : vérifiez alias et statut puis appliquez les changements ; ne prenez pas un nom de famille possible pour un prénom composé établi.
- Erreur API, permission, quota ou CORS : conservez le fichier local, vérifiez votre compte et importez manuellement. Ne lancez pas une extraction payante uniquement pour tester.
- Changements perdus : ouvrez le bon HTML enregistré ou restaurez une sauvegarde complète. La configuration seule ne récupère pas les avis.
- Lien individuel Google : disponible uniquement avec des identifiants compatibles ; format non officiel susceptible de ne pas fonctionner. Son ouverture est une action en ligne explicite.
- Pour signaler un problème, notez version, révision et empreinte depuis les informations. Fournissez uniquement des compteurs et erreurs anonymisées, jamais de jetons, Run IDs, noms, adresses, avis ou fichiers de production.

Les fichiers restent locaux hors actions en ligne explicites. Protégez HTML, JSONL, JSON et JPG téléchargés : ils peuvent contenir des informations personnelles. Ne publiez jamais de données réelles sur GitHub ni de fichiers de magasins sans autorisation. Voir [licence](../../LICENSE.md), [provenance des prénoms](../NAME_CATALOG_SOURCES.md) et [validation Chrome](../SMOKE_TEST.md). Le code source est disponible sous licence, non open source au sens OSI ; cela n'autorise pas son usage par toute entreprise.
