# neV.MANGA — Audit et état de la mission globale (7 décembre 2026)

## 1. Architecture actuelle
Application Node 22 sans dépendance (`server.js`), pages rendues côté serveur (`lib/pages.js` = espace PROJECT: BEYOND, `lib/pages2.js` = plateforme), données éditoriales dans `data/content.json` (BEYOND) et `data/works.json` (catalogue), modifications du Studio dans `DATA_DIR/store.json` (écriture atomique, journal d'audit). Auth Studio : mot de passe (`STUDIO_PASSWORD`) + session HMAC HttpOnly/SameSite=Strict, CSRF (en-tête + origine), limitation de débit. CSP stricte (aucun script ni style inline).

## 2. Inventaire
**FAIT et testé** : accueil centré sur neV.MANGA ; catalogue (recherche, genre, statut, tri, pagination) ; page par œuvre `/oeuvres/:slug` ; fiches « en préparation » BELIVE / RYUJI UCHIHA / POCHI HOKI sans contenu inventé ; œuvre à la une administrable ; bibliothèque (filtre œuvre, recherche, pagination, état vide) ; actualités (brouillon/publication) ; mentions et confidentialité (provisoires) ; Studio protégé (tableau de bord, œuvres, actualités, brouillons côté serveur avec sauvegarde auto) ; espace BEYOND conservé (personnages, familles, carte vivante, sagas→arcs→chapitres, chronologie, 5 chapitres écrits lisibles, badges écrit / dessiné) ; sitemap, noindex Studio, slugs propres.
**À CORRIGER** : cartes « couverture » typographiques (aucune couverture officielle fournie) ; mentions légales à compléter (contact, statut juridique).
**À DÉVELOPPER (P1)** : fiches personnages éditables dans le Studio, relations, chapitres/volumes éditables, lecteur de planches, bibliothèque de médias (versions, dépendances), rôles multiples, historique détaillé avec restauration, prévisualisation complète des brouillons de chapitres.
**À ENVISAGER (P2/P3)** : favoris, reprise de lecture, commentaires modérés, multilingue, boutique.

## 3. Décision structurante en attente : stockage persistant
Les données saisies dans le Studio sont écrites dans `DATA_DIR` (défaut `data/runtime`). Sur Render, le disque d'un service web est éphémère : **ces données sont effacées à chaque redéploiement** tant qu'aucun disque persistant n'est attaché. Options : (A) disque persistant Render monté sur `/var/data` + `DATA_DIR=/var/data` (payant, simple, aucune migration) — recommandé ; (B) base PostgreSQL Render (migration du store en tables, plus durable à grande échelle, coût et dépendance). Aucun changement n'a été fait sans validation.

## 4. Écarts constatés dans les données
- Données BEYOND : 5 chapitres rédigés (1 à 5), aucun chapitre illustré. Découpage prévu : 4 chapitres pour l'arc 1 puis 3 par arc (91 au total).
- 6 sagas / 30 arcs conformes au dossier ; l'ancienne note « 5 sagas ? » a été retirée.
- Âge de Milo DELYS toujours non validé.

## 5. Mise à jour du 7 décembre (après analyse externe)
- FAIT et testé : accueil « nuit manga » (aucun personnage de la maquette réutilisé), intro monogramme courte (désactivée si « réduire les animations »), cartes obliques par œuvre, À propos, bibliothèque générale classée par œuvre et par catégorie, circuit éditorial des actualités Brouillon → Révision → Validé → Publié (transitions imposées côté serveur), sauvegarde et restauration du Studio, carte interactive testée (5 États, boutons, clavier, calques, réinitialisation ; ordinateur et mobile).
- Constat n°8 : l'arc 1 n'affiche plus que 4 chapitres ; le chapitre 5 est rattaché à l'arc 2 (règle du dossier : 4 puis 3 par arc). À valider.
- Constat n°6 : lieux des familles déduits des origines déjà validées des personnages (Vossan : Valdéris · Vérénia ; Delys : Montclair · Vérénia ; Norell : Lumeris · Eldoria). À valider.
- Constat n°5 : le portrait de Basile n'existe pas encore (aucune image fournie), l'emplacement reste affiché.
- Non fait : comptes multiples et permissions, gestion des personnages/chapitres/volumes/médias dans le Studio, lecteur de planches, stockage persistant (décision A/B).
