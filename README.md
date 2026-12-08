# PureSmile Dental Studio

Site vitrine premium d'un cabinet dentaire de prestige à Alger — design « deep ink & champagne gold », typographie éditoriale (Cormorant Garamond × Manrope), animations soignées et entièrement responsive. **Trilingue : français (par défaut), anglais et arabe (RTL).**

## Aperçu

- **Hero immersif** — portrait en arche avec cadre doré décalé, badge circulaire rotatif, cartes flottantes (note patients, RDV confirmé), particules dorées en canvas et parallaxe douce.
- **Bandeau défilant** des prestations signature.
- **Statistiques animées** (compteurs au scroll).
- **6 prestations** avec prix indicatifs, durée, effet « spotlight » au survol et **fenêtre modale détaillée** (avantages, tarif, durée) qui pré-remplit le formulaire de rendez-vous.
- **Section « Expérience »** avec photo du cabinet et engagements (technologie suisse, zéro douleur, garantie 5 ans).
- **Quiz « Diagnostic Sourire »** — 3 questions (objectif, priorité, délai) qui recommandent le traitement adapté, avec tarif/durée et pré-remplissage direct du formulaire.
- **Parcours patient** en 4 étapes, de la consultation offerte à la garantie 5 ans.
- **Galerie avant/après interactive** — comparaisons sur de vraies photos cliniques de blanchiment, couronnes et orthodontie, avec curseur souris/tactile/clavier et crédits/licences visibles.
- **Équipe médicale** en portraits éditoriaux, avec **fiches médecins détaillées** en fenêtre modale (biographie, spécialités, langues, expérience) et réservation associée.
- **Section Tarifs transparente** — grille de prix cliquable (ouvre le détail du soin), paiement 3× sans frais, badges de certification.
- **Témoignages** en carrousel (flèches, points, swipe, lecture auto en pause au survol).
- **FAQ accordéon** accessible (6 questions) + données structurées Schema.org (`Dentist` & `FAQPage`) pour le SEO local.
- **Réservation en 3 étapes** : coordonnées → traitement, date et **créneaux horaires réels** générés selon la date (horaires du cabinet, dimanches fermés, créneaux passés/indisponibles grisés) → **récapitulatif** avant confirmation personnalisée avec référence de dossier.
- **Barre d'action mobile fixe** (Appeler / WhatsApp / RDV) pour convertir sur mobile.
- **Détails premium** : préchargeur de marque, barre de progression de lecture, grain cinématographique, barre supérieure qui se replie au scroll, respects de `prefers-reduced-motion`.

## Stack

- HTML5 sémantique, CSS custom (`styles.css`), JavaScript vanilla (`script.js`)
- Tailwind CSS v4 (navigateur) avec thème personnalisé dans `index.html`
- Polices Google Fonts : Cormorant Garamond & Manrope · Noto Kufi Arabic (arabe) · icônes Font Awesome 6
- i18n maison (aucune dépendance) : `i18n/i18n.js` + dictionnaires JSON compilés

## Lancer le site

Aucun build requis. Servir le dossier en local :

```bash
python3 -m http.server 8000 --bind 0.0.0.0
# puis ouvrir http://localhost:8000
```

## Structure

```
index.html               # page complète (sections, thème Tailwind, modales), textes annotés data-i18n
styles.css               # design system : préchargeur, grain, reveals, formulaire, slider avant/après…
script.js                # menu mobile, particules, compteurs, carrousel, modales, formulaire, quiz…
i18n/i18n.js             # moteur de traduction (t(), bascule de langue, <html lang/dir>, dates localisées)
i18n/i18n.css            # sélecteur de langue, typographie arabe et ajustements RTL
i18n/dictionaries.js     # dictionnaires compilés (fichier généré — ne pas éditer)
i18n/languages/*.json    # traductions éditées à la main : fr.json, en.json, ar.json
i18n/source.json         # table de référence des chaînes françaises (généré)
tools/i18n-extract.py    # extraction + annotation des chaînes (idempotent)
tools/i18n-build.py      # compilation des JSON vers dictionaries.js
assets/                  # portraits, cabinet et photos cliniques avant/après
```

## Traductions (FR · EN · AR)

Le site est entièrement traduit en français, anglais et arabe, y compris les
contenus générés en JavaScript (fiches de soins, quiz, profils médecins,
créneaux de rendez-vous, récapitulatif de la demande).

- **Bascule de langue** — sélecteur `FR · EN · ع` dans la barre supérieure
  (et dans le menu mobile). Le choix est mémorisé (`localStorage`) et
  partageable via l'URL : `index.html?lang=en` ou `index.html?lang=ar`.
- **Arabe (RTL)** — `dir="rtl"` appliqué automatiquement, police
  Noto Kufi Arabic, interlignage et espacement de lettres adaptés ; le
  contenu latin (marque, numéros, e-mails) reste lisible de gauche à droite.
- **SEO** — `hreflang` déclaré pour `fr`, `en`, `ar` et `x-default`.

### Modifier une traduction

1. Éditez la valeur correspondante dans `i18n/languages/fr.json`,
   `en.json` ou `ar.json` (les trois fichiers partagent exactement les mêmes clés).
2. Recompilez le bundle puis rechargez la page :

```bash
python3 tools/i18n-build.py
```

### Ajouter un texte au site

```html
<p data-i18n="cle-de-mon-texte">Mon texte</p>
<input alt="Description" data-i18n-attr="alt:cle-de-mon-alt">
```

```js
label.textContent = t('cle-de-mon-texte');
label.textContent = t('cles.avec.variables', { name: 'Yasmine' });
```

Les valeurs peuvent contenir du balisage en ligne (`<br>`, `<span class="gold-text">`,
`<strong>`), ce qui permet de conserver les dégradés dorés sur les mots-clés.
Pour régénérer automatiquement les annotations et la table `source.json` à
partir des textes français (script idempotent, à lancer sur une page non annotée) :

```bash
python3 tools/i18n-extract.py
```

### Notes de mise en œuvre

- Les dictionnaires sont **compilés** dans `dictionaries.js` (et non chargés en
  `fetch`) : la première peinture est déjà dans la bonne langue, et le site
  fonctionne aussi ouvert directement depuis le disque (`file://`).
- Les données saisies par le patient (prénom, référence de dossier, créneau)
  ne sont jamais traduites : elles sont préservées lors d'un changement de langue
  grâce aux nœuds `data-i18n-skip`.
- Les montants (`dès 30 000 DA`) restent en dinars et ne sont pas convertis.

## Crédits des photos avant/après

Les cas illustrés dans la galerie sont des exemples de sources tierces, pas des patients de PureSmile. Les crédits et licences sont aussi affichés sous chaque cas sur le site.

- **Blanchiment** — MD ASHRAFUL ALOM, [Vecteezy](https://www.vecteezy.com/photo/52842462-before-and-after-teeth-whitening-close-up-stained-vs-white-teeth-comparison), licence gratuite avec attribution. Le recadrage avant/après est réalisé en CSS; une vignette locale sert de secours si l'image distante ne charge pas.
- **Couronnes** — Ignissia, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Poze_dinti_zirconiu_inaite_dupa.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Les fichiers locaux sont des recadrages de la rangée de face.
- **Orthodontie** — Jeffrey Dorfman, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Before_and_After_Photos_following_Orthodontic_Treatment_-_Teeth_Braces.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Les fichiers locaux sont des recadrages des deux vues avant/après.
