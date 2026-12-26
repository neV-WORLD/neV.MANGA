# Recette de vérification — neV.MANGA V12.2

Date de préparation : 26 décembre 2026  
Référence de version : V12.2, d'après l'historique de `docs/REFONTE-STATUT.md`  
Nature : protocole de recette manuelle — **aucun test ci-dessous n'est déclaré exécuté**.

## 1. Périmètre vérifié dans le dépôt

La version V12.2 décrit une page d'accueil volontairement épurée : bande bleu nuit, affiche de fond, phrase d'introduction et un seul bouton « Explorer l'univers » menant au catalogue `/oeuvres`. Les sections éditoriales et l'accès au Studio ne doivent pas être réintroduits sur l'accueil sans décision explicite.

Le dépôt documente également :
- un mode d'affichage Auto / Clair / Sombre ;
- une préférence de thème mémorisée dans le navigateur ;
- le catalogue des œuvres et les pages de lecture de PROJECT: BEYOND ;
- un Studio réservé dont l'authentification et la persistance nécessitent une vérification distincte.

Le site de production n'a pas pu être ouvert depuis l'environnement de cette mission. Cette recette est donc préparée à partir du dépôt, pas d'une inspection visuelle de la production.

## 2. Matrice de recette manuelle

| ID | Zone | Action | Résultat attendu | Statut |
|---|---|---|---|---|
| HOME-01 | Accueil | Ouvrir `/` | La page d'entrée s'affiche sans erreur serveur. | À tester |
| HOME-02 | Accueil | Examiner les actions principales | Un seul bouton principal « Explorer l'univers » est visible. | À tester |
| HOME-03 | Navigation | Activer le bouton principal | La navigation mène à `/oeuvres`. | À tester |
| HOME-04 | Accueil | Vérifier les anciens blocs | Les anciennes sections retirées en V12.2 ne réapparaissent pas. | À tester |
| HOME-05 | Fond | Examiner le fond en clair et en sombre | L'affiche reste lisible et ne masque pas le texte. | À tester |
| THEME-01 | Thème | Choisir « Clair » puis recharger | Le thème clair reste sélectionné. | À tester |
| THEME-02 | Thème | Choisir « Sombre » puis recharger | Le thème sombre reste sélectionné. | À tester |
| THEME-03 | Thème | Choisir « Auto » | Le thème suit le réglage du système. | À tester |
| THEME-04 | Thème | Changer le thème depuis une page interne | Le choix est cohérent sur les pages suivantes. | À tester |
| CATALOG-01 | Catalogue | Ouvrir `/oeuvres` | Les œuvres disponibles sont listées sans carte cassée. | À tester |
| CATALOG-02 | Catalogue | Ouvrir une fiche d'œuvre | Le titre, le statut et les informations de la fiche correspondent aux données. | À tester |
| STORY-01 | BEYOND | Ouvrir `/beyond` | L'espace narratif reste accessible séparément du portail. | À tester |
| STORY-02 | Chapitres | Ouvrir la liste des chapitres | Les chapitres publiés sont listés dans l'ordre attendu. | À tester |
| STORY-03 | Chapitre | Ouvrir le chapitre 19 | Le titre « Second-Hand Trace » et son contenu se chargent. | À tester |
| MOBILE-01 | Mobile | Tester à 390 px de largeur | Aucun défilement horizontal involontaire. | À tester |
| MOBILE-02 | Mobile | Utiliser les contrôles de navigation | Les cibles tactiles restent accessibles et lisibles. | À tester |
| A11Y-01 | Clavier | Parcourir l'accueil avec Tab / Maj+Tab | L'ordre de focus est logique et le focus est visible. | À tester |
| A11Y-02 | Mouvement | Activer « réduire les animations » au niveau système | Les animations non essentielles sont réduites ou supprimées. | À tester |
| STUDIO-01 | Studio | Ouvrir `/studio` sans session | Aucun contenu d'administration n'est exposé. | À tester |
| STUDIO-02 | Studio | Vérifier la configuration autorisée | Le comportement correspond à la configuration réelle du secret Studio. | À tester |

## 3. Contrôles techniques à consigner

Pour chaque exécution, noter :
- date et heure du test ;
- URL et environnement (production ou prévisualisation) ;
- navigateur et version ;
- appareil, système et largeur d'écran ;
- résultat : réussi, échoué, bloqué ou non applicable ;
- capture d'écran ou message de console si un défaut est observé.

Contrôles complémentaires :
1. Vérifier les réponses HTTP des routes principales et des ressources CSS/JS.
2. Vérifier l'absence d'erreurs JavaScript dans la console.
3. Vérifier les en-têtes de sécurité et la politique CSP sans les affaiblir.
4. Vérifier les liens internes et les retours arrière du navigateur.
5. Ne pas tester la restauration, l'import de médias ou les écritures du Studio sur la production sans sauvegarde vérifiée et environnement de test isolé.

## 4. Bloquants connus à traiter séparément

- **Disponibilité de production :** l'URL `https://nevmanga.onrender.com` n'a pas pu être ouverte pendant la préparation de cette recette. Cela ne permet pas de conclure que le service est hors ligne.
- **Persistance du Studio :** le dépôt signale que les données du Studio et les médias peuvent dépendre de `DATA_DIR`. Ne pas redéployer ni restaurer des données avant d'avoir vérifié le disque persistant et la sauvegarde.
- **Accès Studio :** ne pas modifier `STUDIO_PASSWORD`, `STUDIO_SECRET` ou les sessions dans le cadre de cette recette.
- **Contenu narratif :** ne pas compléter les champs « À compléter par l'auteur » par invention. Toute modification du canon doit venir d'une validation éditoriale.

## 5. Décision de sortie

La version ne peut être déclarée prête après recette que si :
- tous les tests critiques HOME, THEME, CATALOG et MOBILE sont réussis ;
- aucun défaut bloquant n'est ouvert ;
- le comportement du Studio et la persistance sont documentés séparément ;
- les résultats sont accompagnés de preuves datées.

**État au 26 décembre 2026 : recette préparée, exécution navigateur non réalisée, production non vérifiée.**
