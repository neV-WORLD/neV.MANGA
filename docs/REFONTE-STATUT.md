# neV.MANGA — statut de la refonte globale immersive (9 décembre 2026)

Référence : dossier de cadrage PR #1 (`docs/REFONTE-GLOBALE-NEVMANGA.md`, branche `docs/refonte-globale-immersive`, **non fusionnée**).
Principe : chaque ligne distingue ce qui est **réalisé et vérifié**, ce qui est **partiel**, et ce qui **reste à faire**.

## Réalisé et vérifié (Chromium desktop 1440 px et mobile 390 px, WebGL logiciel)
| Chantier | Livré | Vérification |
|---|---|---|
| Direction artistique | Palette noir/rouge sang/violet, héros image desktop/mobile (pack visuel), couches fumée/braises/éclairs, panneaux manga, fissures | Captures desktop + mobile, pas de défilement horizontal |
| Accueil « Gateway » | Héros, œuvres en panneaux, **section gardien KUMAŌ**, studio, actualités, finale | Routes 200, captures |
| **3D réelle (KUMAŌ)** | Scène **WebGL / Three.js 0.170** locale (`public/kumao.js`, 125 Ko brotli) : modèle 3D, fourrure par couches (shader dédié), yeux rouges lumineux, couronne cuivre, cape, emblème neV, portail, braises ; respiration, regard qui suit le curseur, clignement, salut, rotation à la souris/doigt/clavier, bouton « Franchir le portail » | Rendu, glisser, salut, clavier, désactivation/réactivation, **repli image sans WebGL**, mouvement réduit : testés ; 0 erreur JS |
| Transitions | View Transitions inter-pages (rideau diagonal, coupe rapide pour le lecteur, **élément partagé** panneau d’œuvre → bandeau d’œuvre) + repli JS (rideau) si l’API est absente ; `prefers-reduced-motion` respecté | Navigation accueil→œuvre→retour→chapitre testée sur les deux chemins ; **le rendu image par image de l’API native n’a pas pu être capturé** (à confirmer à l’œil) |
| Polices | Auto-hébergées (latin/latin-ext), plus aucun service tiers ; CSP durcie (`style-src 'self'`, `font-src 'self'`) | Rendu réel, CSP vérifiée en en-tête |
| Performance | Brotli/gzip mis en cache, polices immutables, CSS 19 Ko (br), HTML accueil 11 Ko (br), moteur 3D chargé seulement quand la section approche | Tailles mesurées ; LCP/INP/CLS **non mesurés** (pas d’outil de lab sur réseau réel) |
| Studio | **Médiathèque** (import PNG/JPEG/WebP vérifié par signature, 5 Mo, alt, couverture d’œuvre, suppression refusée si utilisé), **Historique** filtrable, corps de requête trop gros → 413 propre | API + interface testées (refus texte/SVG déguisé/trop lourd/CSRF) |
| Responsive / a11y | Mobile : scène recomposée, 30 fps, DPR ≤ 1,5 ; canvas focusable, libellé, clavier (←/→/Entrée/Échap), bouton de désactivation 3D, repli statique | Mobile + clavier testés ; audit WCAG complet **non réalisé** |

## Limites assumées
- **KUMAŌ est un modèle procédural « v0 »** construit en code, pas le modèle sculpté/riggé Blender → GLB décrit au cadrage (§4). La scène, le shader, le repli et les interactions sont réels ; le remplacement par le GLB final reste à faire quand les fichiers existeront. Ne pas le présenter comme l’asset final.
- Les médias importés sont stockés sur `DATA_DIR/media` : **sans disque persistant, ils disparaissent au redéploiement**. La sauvegarde JSON ne contient pas les fichiers.
- Studio : mot de passe unique, pas de rôles multiples ; édition des personnages/chapitres/volumes, lecteur de planches, restauration ciblée : **à développer**.
- Décisions non prises par Doto (conformément au cadrage §10) : stockage persistant (disque ou PostgreSQL), dépôt Render encore lié à `neVille227/neV.MANGA`, mot de passe Studio inchangé, PR #1 non fusionnée.
- Production : non joignable depuis l’environnement d’exécution ; vérification limitée au statut de déploiement Render.

## V12 — Blanc, noir et bleu nuit (19 déc. 2026)
- Tout le site passe sur fond blanc, encre noire bleutée, accent bleu nuit. Plus de rouge sang ni de scène dessinée en code à l'accueil.
- L'affiche fournie est convertie en « encre sur transparent » (`assets/fond-poster*.webp`, `fond-heros*.webp`, `fond-heros-nuit.webp`) : elle se fond dans la page sans cadre, avec variantes mobile.
- Accueil : affiche plein cadre en fondu sur le blanc ; sur toutes les autres pages, le héros apparaît en filigrane fixe (`.bgfx`) ; bandes bleu nuit pour KUMAŌ et la conclusion (dessin en encre blanche).
- Conservés : 3D de KUMAŌ, transitions, Studio, Médias, chapitres, cartes. Les illustrations d'œuvres restent sombres, cadrées comme des cases.

## V12.1 — Fond plein écran, mode sombre, KUMAŌ retiré (22 déc. 2026)
- KUMAŌ (section d'accueil, 3D, Three.js, scripts et routes) est retiré du site ; l'historique Git conserve le code.
- L'affiche couvre tout l'écran en filigrane fixe sur toutes les pages (clair : encre noire ; sombre : encre blanche), variante mobile.
- Mode sombre : suit le réglage de l'appareil (prefers-color-scheme) ; bouton Auto / Clair / Sombre dans l'en-tête, choix mémorisé (`nev-theme`).

## V12.2 — Accueil épuré (24 déc. 2026)
- Entrée directe : bande bleu nuit plein écran avec l'affiche visible, « Chaque univers commence par une idée. » et un seul bouton « Explorer l'univers » (vers /oeuvres).
- Retirés de l'accueil : « Beyond the limits of imagination », « Des univers sans pitié » (les œuvres sont sur /oeuvres), « L'univers du studio ».
- Conservés : À la une, Dernières publications, Annonces. Fin de page : mention discrète « Studio · accès réservé » et crédit du créateur.
- Affiche de fond plus présente (17 % clair, 20 % sombre).
