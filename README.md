# PureSmile Dental Studio

Site vitrine premium d'un cabinet dentaire de prestige à Alger — design « deep ink & champagne gold », typographie éditoriale (Cormorant Garamond × Manrope), animations soignées et entièrement responsive.

## Aperçu

- **Hero immersif** — portrait en arche avec cadre doré décalé, badge circulaire rotatif, cartes flottantes (note patients, RDV confirmé), particules dorées en canvas et parallaxe douce.
- **Bandeau défilant** des prestations signature.
- **Statistiques animées** (compteurs au scroll).
- **6 prestations** avec prix indicatifs, durée, effet « spotlight » au survol et **fenêtre modale détaillée** (avantages, tarif, durée) qui pré-remplit le formulaire de rendez-vous.
- **Section « Expérience »** avec photo du cabinet et engagements (technologie suisse, zéro douleur, garantie 5 ans).
- **Galerie avant/après interactive** — curseur déplaçable à la souris, au tactile et au clavier (flèches).
- **Équipe médicale** en portraits éditoriaux.
- **Témoignages** en carrousel (flèches, points, swipe, lecture auto en pause au survol).
- **Réservation** en deux colonnes : panneau concierge (téléphone, WhatsApp, horaires) + formulaire à étiquettes flottantes, avec confirmation personnalisée et référence de dossier générée.
- **Détails premium** : préchargeur de marque, barre de progression de lecture, grain cinématographique, barre supérieure qui se replie au scroll, respects de `prefers-reduced-motion`.

## Stack

- HTML5 sémantique, CSS custom (`styles.css`), JavaScript vanilla (`script.js`)
- Tailwind CSS v4 (navigateur) avec thème personnalisé dans `index.html`
- Polices Google Fonts : Cormorant Garamond & Manrope · icônes Font Awesome 6

## Lancer le site

Aucun build requis. Servir le dossier en local :

```bash
python3 -m http.server 8000 --bind 0.0.0.0
# puis ouvrir http://localhost:8000
```

## Structure

```
index.html      # page complète (sections, thème Tailwind, modale)
styles.css      # design system : préchargeur, grain, reveals, formulaire, slider avant/après…
script.js       # menu mobile, particules, compteurs, carrousel, modale, formulaire…
assets/         # photos locales (portraits, intérieur du cabinet, sourire)
```
