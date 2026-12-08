# neV.MANGA — dossier de refonte globale immersive

> Statut : dossier de conception et de cadrage technique — branche de travail, non publié.
> Base auditée : `main` au commit `7acd12080f3080851f9258864f69dc4e4ccd6737` (8 décembre 2026).
> Principe de coordination : ce document est additif. Il ne remplace aucun travail de Doto et ne justifie aucune modification directe de la production.

## 0. Décision de conception

Faire de neV.MANGA une plateforme éditoriale manga premium, à forte identité cinématographique, avec une 3D réellement interactive là où elle apporte une valeur d'expérience. Ne pas transformer toutes les pages en scènes 3D : la lecture, l'administration et les tâches de création doivent rester rapides, lisibles et précises.

La plateforme doit articuler trois niveaux :
1. **Immersion** : entrée, univers, couvertures, transitions et scènes de découverte.
2. **Éditorial** : œuvres, fiches, personnages, sagas, chapitres, actualités et communauté.
3. **Production** : Studio et administration, conçus comme des outils fiables, sobres et productifs.

Le caractère distinctif recherché est le contraste entre monumentalité et lisibilité : noir profond, rouge signal, lumière maîtrisée, composition éditoriale, typographie hiérarchisée, profondeur atmosphérique et mouvements intentionnels.

## 1. Audit de l'existant — faits constatés

### Architecture et publication
- Application Node.js en modules ES, rendue côté serveur, sans framework front-end déclaré.
- Entrée serveur : `server.js`; pages de plateforme : `lib/pages2.js`; pages PROJECT: BEYOND : `lib/pages.js`.
- Feuille de style principale : `public/styles.css` (environ 83 Ko au moment de l'audit).
- Interactions publiques : `public/app.js`; initialisation précoce : `public/boot.js`; Studio : `public/studio.js`.
- Données des œuvres : `data/works.json`; données narratives : `data/content.json`; persistance du Studio : `lib/store.js`.
- Le `package.json` ne déclare actuellement aucune dépendance. Le serveur applique une CSP restrictive (`script-src 'self'`, `connect-src 'self'`, etc.).
- Le Studio est protégé côté serveur par `STUDIO_PASSWORD` et une session signée. Son interface indique explicitement plusieurs fonctions « À développer ».
- Le stockage du Studio est un fichier JSON dans `DATA_DIR` ou `data/runtime`. La persistance dépend donc de la configuration effective du disque Render ; elle doit être vérifiée avant toute extension de l'outil.
- Le service Render `nevmanga` est associé à l'ancienne URL de dépôt `neVille227/neV.MANGA`, alors que le dépôt de référence utilisé pour cet audit est `neV-WORLD/neV.MANGA`. Cette divergence doit être résolue explicitement, sans bascule automatique.
- Dernier déploiement Render observé : `dep-dcbmbod9el5s739426o0`, statut `live`, commit `7acd120...`.

### Expérience et identité déjà présentes
- L'accueil actuel utilise une image principale desktop/mobile, des couches de fumée, un canvas d'encre, un flash, une vignette et un grain.
- La feuille CSS possède déjà une base sombre/rouge, des apparitions au défilement, des panneaux par œuvre et des styles responsive.
- Le code déclare `@view-transition { navigation: auto; }`, mais la présence de cette règle seule ne constitue pas une stratégie de transition complète ni une preuve de continuité inter-pages.
- Les œuvres actuellement listées sont PROJECT: BEYOND, BELIVE, RYUJI UCHIHA et POCHI HOKI. Les fiches des trois dernières doivent rester fidèles aux seules informations validées : ne pas inventer de synopsis, personnages ou visuels officiels.
- KUMAŌ est la mascotte/gardien retenu conceptuellement. Aucun modèle 3D riggé et animé n'est établi par cet audit.

### Limite de cet audit
L'analyse des sources et de la configuration Render ne remplace pas une inspection visuelle multi-navigateurs ni un test réel sur appareil mobile. Aucun résultat de performance ou de navigation visuelle ne doit être déclaré avant exécution de ces tests.

## 2. Direction artistique et système de design

### Palette
- Fond principal : noir charbon très profond, jamais noir absolu partout.
- Surfaces : graphite et ardoise avec séparation par contraste et matière, pas par accumulation de bordures.
- Rouge : couleur d'accent et de décision ; réservé aux actions, états importants, repères narratifs et lumière de scène.
- Blanc cassé : texte principal pour limiter l'éblouissement.
- Gris froid : métadonnées et texte secondaire.
- Or/cuivre : uniquement pour des détails rares liés à KUMAŌ ou à des éditions spéciales, jamais comme second accent dominant.

### Typographie
Limiter le système à quatre familles fonctionnelles maximum, chargées localement si possible :
- **Archivo Black** ou équivalent : titres monumentaux et mots-signes.
- **Barlow Condensed** : navigation éditoriale, chapitres et labels courts.
- **Manrope** : interface, formulaires, navigation et données.
- **Source Serif 4** : narration, citations et textes longs.
- **IBM Plex Mono** : métadonnées techniques ponctuelles seulement.
Choisir les fichiers réellement licenciés et auto-hébergés. Ne pas empiler les familles proposées : valider les fontes disponibles, leurs graisses et leur couverture linguistique avant intégration.

### Composition
- Grille éditoriale asymétrique, marges généreuses, titres fortement hiérarchisés.
- Une seule zone dominante par écran ; les éléments secondaires ne rivalisent pas avec elle.
- Couvertures traitées comme des objets éditoriaux, pas comme des cartes génériques.
- Navigation stable et discrète ; le menu ne doit pas disparaître au point de rendre l'orientation difficile.
- Les pages d'œuvre peuvent avoir une palette secondaire et une matière propre, tout en conservant les invariants neV.MANGA.

## 3. Architecture d'expérience et disposition des pages

### A. Accueil — THE GATEWAY
1. Pré-intro très courte, désactivable et jouée au plus une fois par session.
2. Scène d'ouverture : environnement, lumière, silhouette et profondeur ; KUMAŌ apparaît comme gardien, sans imposer un temps d'attente.
3. Signature neV.MANGA, proposition éditoriale et action principale « Explorer les univers ».
4. Œuvre à la une, avec couverture et informations factuelles.
5. Galerie éditoriale des œuvres, puis présentation du studio et actualités.
6. Footer fonctionnel et navigation secondaire.

Le premier écran doit rester compréhensible sans animation, sans son et sans chargement 3D.

### B. Explorer / Œuvres
- Zone éditoriale de découverte, recherche et filtres (genre, statut, univers).
- Une œuvre mise en avant, puis une grille/galerie adaptative.
- Chaque vignette indique le statut réel, le genre validé et la disponibilité de lecture.
- États vides, résultats sans correspondance et chargement traités proprement.
- Pas de faux contenu de démonstration sur le site public.

### C. Fiche d'œuvre
- Hero propre à l'œuvre, avec visuel, titre, pitch validé, statut et accès à la lecture.
- Navigation secondaire contextualisée : aperçu, histoire, personnages, univers, chapitres, galerie.
- Modules affichés seulement s'ils existent et sont suffisamment renseignés.
- PROJECT: BEYOND conserve ses sections canoniques actuelles et leurs relations.
- Les œuvres en préparation affichent clairement leur état plutôt que des pages artificiellement remplies.

### D. Lecture
- Lecteur prioritairement 2D, plein écran, fond neutre, contrôles discrets.
- Navigation page/chapitre, progression, reprise, réglage de largeur et orientation mobile.
- Préchargement limité aux pages adjacentes ; images responsives et décodage asynchrone.
- Aucun parallaxe, shader, particule ou animation décorative au-dessus des planches.
- États de chapitre indisponible, erreur réseau et reprise de lecture explicites.

### E. Studio — Creator's Domain
- Interface d'application, pas une scène immersive.
- Navigation latérale ou supérieure persistante ; tableau de bord, œuvres, chapitres, pages, médias, brouillons, publication et historique.
- Formulaires validés côté client et serveur ; sauvegarde visible ; états d'erreur récupérables.
- Gestion des médias : import, validation de format/taille, aperçu, métadonnées et version.
- Flux éditorial brouillon → révision → validation → publication, avec journal d'audit.
- Prévisualisation fidèle au site public avant publication.
- Export et restauration de sauvegarde testés avant d'ajouter de nouveaux types de données.

### F. Administration
- Zone séparée logiquement du Studio de création, même si elle partage certains composants.
- Gestion des comptes/rôles, permissions, paramètres, événements de sécurité et modération.
- Les fonctions non implémentées ne doivent pas être présentées comme opérationnelles.
- Actions sensibles protégées, journalisées et confirmées ; aucune suppression irréversible sans sauvegarde ou procédure de récupération.

### G. Communauté
- Ne pas afficher de rubrique communautaire factice tant que les fonctions, règles, modération et protection des données ne sont pas définies.
- Prévoir l'emplacement dans l'architecture, mais activer seulement lorsque les fonctionnalités sont réellement disponibles.

## 4. KUMAŌ — spécification de production

Identité validée : **KUMAŌ — THE LITTLE EMPEROR — The Guardian of neV.MANGA**.

Direction « Hybrid » : ours en peluche noir, attachant au premier regard, majestueux et imposant dans sa présence. Fourrure détaillée, yeux rouges lumineux maîtrisés, détails royaux subtils et emblème neV. Éviter de le transformer en monstre agressif ou en mascotte enfantine générique.

### Pipeline d'asset
1. Fiche de modèle et turnaround (face, profil, dos, expressions).
2. Sculpture et retopologie dans Blender.
3. UV, matériaux PBR et textures optimisées.
4. Rig du corps, tête, yeux, oreilles et éléments secondaires.
5. Animations : idle respiratoire, regard vers le visiteur, léger mouvement de tête, réaction d'accueil et transition de portail.
6. Export GLB ; compression géométrique et textures (Draco/Meshopt et KTX2 si la chaîne le permet).
7. Tests de silhouette, lisibilité, poids et comportement sur mobile.

Aucun asset final ne doit être simulé par une simple image en prétendant qu'il s'agit d'un personnage 3D animé. Une image conceptuelle peut servir de référence, pas de livrable technique.

## 5. Système de mouvement et transitions

### Principes
- Mouvement motivé par une action ou une relation spatiale ; pas d'animation gratuite.
- Durées courtes pour les contrôles, plus lentes pour les scènes éditoriales.
- Courbes d'accélération cohérentes ; pas d'effets élastiques ou rebonds non justifiés.
- Respect de `prefers-reduced-motion`, option de désactivation des scènes lourdes et repli sans WebGL.
- Le contenu doit rester disponible si une transition échoue ou si l'utilisateur navigue rapidement.

### Grammaire de transition
1. **Page → page** : View Transition API progressive enhancement ; fondu/coupe éditoriale de repli. Préserver scroll et focus selon le type de navigation.
2. **Accueil → univers** : le visuel de l'œuvre se développe, titre et accent chromatique deviennent le point d'entrée de la page.
3. **Univers → chapitre** : transition par découpe/panneau, puis stabilisation immédiate du lecteur.
4. **Ouverture de scène** : profondeur de caméra et lumière, jamais un long écran de chargement obligatoire.
5. **Navigation de catalogue** : léger déplacement/échelle des couvertures, sans mouvement continu consommant la batterie.
6. **Micro-interactions** : focus, hover, sélection, progression et confirmation avec feedback cohérent.

### Orchestration technique
- Utiliser d'abord CSS et Web Animations API pour les transitions DOM.
- Utiliser View Transition API lorsqu'elle est disponible, avec détection et repli.
- Utiliser Three.js uniquement pour les scènes 3D justifiées ; ne pas introduire un moteur dans chaque page.
- Une seule horloge de rendu active par scène ; suspendre l'animation hors écran, onglet masqué ou scène non visible.
- Éviter les boucles `requestAnimationFrame` permanentes pour les éléments statiques.
- Ne pas ajouter GSAP, Barba ou plusieurs bibliothèques concurrentes sans démonstration d'un besoin réel.

## 6. Architecture technique cible

### Front-end
- Conserver le rendu serveur et la navigation HTML comme base robuste.
- Introduire des modules clients isolés par responsabilité : navigation/transitions, scène 3D, lecteur, Studio.
- Définir des composants/styles partagés et des tokens CSS plutôt que réécrire 83 Ko de CSS d'un seul bloc.
- Ajouter Three.js comme dépendance explicite et versionnée si l'audit de prototype confirme son intérêt ; servir les bundles depuis le même domaine.
- Ne pas dépendre de CDN tiers pour le moteur, les modèles ou les textures critiques.

### Sécurité
- Maintenir une CSP stricte. N'ajouter que les directives et origines nécessaires, après inventaire des ressources.
- Les scripts doivent rester same-origin ; aucun `unsafe-eval` ou `unsafe-inline` pour contourner la CSP.
- Définir précisément les origines `connect-src`, `img-src`, `font-src` et `worker-src` selon les besoins réellement introduits.
- Protéger les routes d'administration et les actions d'écriture côté serveur ; ne pas se fier à la seule interface.
- Ne jamais exposer `STUDIO_PASSWORD`, `STUDIO_SECRET`, cookies ou secrets dans les journaux et réponses.
- Vérifier la rotation et la persistance du secret de session.

### Données et persistance
- Avant toute migration, exporter et vérifier une sauvegarde du store actuel.
- Confirmer si Render dispose d'un disque persistant monté sur `DATA_DIR`. Si non, choisir explicitement un disque persistant ou PostgreSQL.
- Prévoir migrations versionnées, validation de schéma, sauvegarde/restauration et stratégie de retour arrière.
- Ne pas changer le modèle de données du Studio et le stockage dans le même déploiement que la refonte visuelle sans plan de migration.

### Référentiel et déploiement
- Résoudre la divergence dépôt configuré sur Render vs dépôt officiel avant d'activer une nouvelle chaîne de déploiement.
- Ne pas connecter automatiquement Render à un autre dépôt ou changer la branche sans validation explicite.
- Déployer d'abord sur preview/staging ; production après validation UX, tests et sauvegarde.

## 7. Responsive, accessibilité et performance

### Responsive
- Mobile : scène simplifiée, composition verticale, navigation accessible au pouce, pas de modèle 3D lourd en premier chargement.
- Tablette : composition intermédiaire, densité contrôlée.
- Desktop : scène 3D complète si le matériel le permet.
- Écrans larges : limiter la largeur de lecture et conserver une hiérarchie éditoriale.

### Accessibilité
- Navigation clavier complète, focus visible et ordre de tabulation logique.
- Contrastes conformes WCAG 2.2 AA pour textes et contrôles.
- Alternative textuelle aux scènes décoratives ; décor 3D masqué aux lecteurs d'écran.
- Respect des préférences de mouvement, contraste et zoom.
- Contrôles nommés, états annoncés et erreurs de formulaires associées aux champs.

### Budgets de performance initiaux à valider
- LCP p75 cible ≤ 2,5 s sur profil mobile de référence.
- INP p75 cible ≤ 200 ms ; CLS ≤ 0,1.
- JavaScript initial hors scène 3D : viser ≤ 150 Ko gzip, à confirmer par mesure.
- Scène 3D différée après rendu du contenu critique ; budget de téléchargement initial dédié ≤ 1,5 Mo sur mobile, textures et modèle compressés inclus, à réviser après prototype.
- Cible 30–60 fps selon appareil ; dégrader proprement vers une image/poster si le GPU est insuffisant.
- Images hero en formats modernes, tailles adaptées et dimensions explicites ; pas de chargement différé pour le visuel LCP.

## 8. Plan d'exécution en lots cohérents

### Lot 1 — Fondation
- Inventaire routes, assets, CSS, CSP, scripts, données, configuration Render.
- Résoudre dépôt/branche de déploiement et stratégie de persistance.
- Établir captures de référence et tests de fumée.
- Créer tokens design, règles typographiques et composants de base.

### Lot 2 — Système d'expérience
- Implémenter navigation et transitions DOM avec fallback.
- Construire un prototype 3D isolé, mesuré et désactivable.
- Définir la grammaire de mouvement et vérifier les interactions clavier/tactile.

### Lot 3 — Accueil et identité
- Recomposer l'accueil autour de KUMAŌ et du portail.
- Intégrer les vrais assets validés, pas des placeholders présentés comme définitifs.
- Tester l'intro, son skip, le retour arrière et l'accès direct aux routes.

### Lot 4 — Explorer et fiches d'œuvre
- Catalogue, recherche, filtres, couvertures, fiches et navigation contextuelle.
- Garder les données éditoriales factuelles et les statuts exacts.

### Lot 5 — Lecture
- Lecteur dédié, progression, responsive, préchargement et erreurs réseau.
- Vérifier que les transitions ne retardent jamais l'accès aux planches.

### Lot 6 — Studio et administration
- Cartographier les fonctions disponibles vs à développer.
- Étendre par modules indépendants, avec droits serveur et journalisation.
- Valider sauvegarde/restauration et persistance avant activation.

### Lot 7 — Qualité et publication
- Tests automatisés et manuels, audit sécurité, performance et accessibilité.
- Preview, validation du propriétaire, sauvegarde, déploiement progressif et smoke tests production.
- Procédure de rollback documentée.

## 9. Matrice de validation — critères de sortie

| Domaine | Vérification exigée | Critère de sortie |
|---|---|---|
| Routes | Accueil, œuvres, fiches, BEYOND, Studio, erreurs | Pas de route cassée ; accès direct et rechargement fonctionnels |
| Transitions | Navigation interne, retour, avance, ouverture nouvel onglet | Transition fluide avec fallback immédiat |
| KUMAŌ | GLB, rig, animations, chargement, repli | Modèle réel, animations lisibles, aucune attente bloquante |
| 3D | Desktop, mobile, GPU limité, WebGL absent | Repli poster 2D ; aucun crash ni boucle inutile |
| Lecteur | Chapitre, progression, orientation, réseau | Lecture stable, reprise correcte, planches nettes |
| Studio | Auth, création, édition, sauvegarde, export, restauration | Contrôle serveur, données persistantes, audit fiable |
| Sécurité | CSP, cookies, CSRF/origine, headers, secrets | Aucune régression ; directives minimales |
| Accessibilité | Clavier, focus, contraste, réduction mouvement | Parcours essentiel utilisable sans souris ni animation |
| Performance | LCP, INP, CLS, poids assets, fps | Budgets mesurés et documentés sur profils de référence |
| Déploiement | Preview, sauvegarde, smoke tests, rollback | Validation explicite avant production |

## 10. Décisions à ne pas prendre implicitement

- Ne pas réinitialiser le mot de passe du Studio.
- Ne pas changer le dépôt Render ou sa branche sans accord.
- Ne pas remplacer les pages, contenus ou assets existants sans comparaison et sauvegarde.
- Ne pas fusionner cette branche documentaire dans `main` automatiquement.
- Ne pas prétendre que KUMAŌ est modélisé/animé avant livraison des fichiers 3D et tests.
- Ne pas annoncer la refonte comme publiée avant un déploiement Render `live` et des contrôles réels.
- Doto reste le développeur responsable du chantier neV.MANGA ; ce dossier sert de référence commune à examiner et à adapter avec lui.

---

**Livrable de cette branche :** spécification de conception, d'architecture, de mouvement, de qualité et de déploiement. Ce n'est ni une implémentation du site, ni une maquette finale, ni une publication en production.
