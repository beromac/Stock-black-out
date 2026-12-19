# Stock blackout

Application Android pour préparer un stock de vivres et de matériel en cas de coupure d'électricité prolongée.
Elle existe en deux versions : un **fichier APK** compilé automatiquement par GitHub, et une **version web installable** (PWA).

- Quantités recalculées selon le nombre d'**adultes**, d'**enfants**, de **chiens** (avec leur taille) et la **durée** en jours.
- Cases à cocher, prix modifiables, dates de péremption, budget estimé et reste à acheter.
- Liste complète en 12 catégories : eau, vivres, cuisson, hygiène, **éclairage et énergie** (lampes, piles, radio, batteries), **chaleur et sécurité** (couvertures, détecteur de monoxyde de carbone, extincteur), **communication et outils**, **trousse de secours** (contenu détaillé) et chiens.
- Conseils de sécurité affichés dans les catégories « Chaleur et sécurité » et « Trousse de secours ».
- Fonctionne **hors connexion** après la première ouverture, et vos données restent sur votre téléphone.
- Export CSV et impression.

## Obtenir le fichier APK (recommandé)

1. Créez un dépôt GitHub et envoyez-y tous les fichiers de ce dossier, y compris `.github` et `signing`, sur la branche `main`.
2. Ouvrez l'onglet **Actions**, choisissez **Compiler l'APK Android**, puis **Run workflow**.
   (Autre possibilité : créer un tag `v1.0`, par exemple avec `git tag v1.0 && git push origin v1.0`.)
3. Après environ 5 à 10 minutes, l'APK est publié dans l'onglet **Releases** du dépôt, sous le nom `stock-blackout.apk`.
4. Sur le téléphone Android, ouvrez la page Releases de votre dépôt, téléchargez `stock-blackout.apk` et ouvrez-le.
   Android demandera d'autoriser l'installation depuis cette source : acceptez pour le navigateur ou le gestionnaire de fichiers utilisé.

Pour mettre à jour l'application, relancez le workflow puis installez le nouvel APK par-dessus : vos données sont conservées, car la clé de signature (`signing/debug.keystore`) est toujours la même.

Notes :
- L'APK est signé avec une clé de débogage, suffisante pour installer l'application sur vos propres appareils. Elle n'est pas destinée au Play Store.
- Si le dépôt est privé, les Releases ne sont visibles que de vous : connectez-vous à GitHub sur le téléphone pour télécharger l'APK.
- Si la compilation échoue, ouvrez l'exécution dans l'onglet Actions et copiez le message d'erreur de l'étape en rouge.
- Dans l'APK, le bouton d'export devient « Partager la liste » (texte) et l'impression est masquée.

## Version web installable (PWA, facultatif)

### Installer la version web

1. Créez un dépôt GitHub (par exemple `stock-blackout`) et envoyez-y tous les fichiers de ce dossier, y compris le dossier `.github`, sur la branche `main`.
2. Dans le dépôt : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
3. Ouvrez l'onglet **Actions** : le workflow « Déployer sur GitHub Pages » se lance à chaque envoi sur `main`. Attendez la coche verte.
4. Votre application est alors en ligne à l'adresse `https://VOTRE-NOM.github.io/stock-blackout/`.
5. Sur le téléphone Android, ouvrez cette adresse avec **Chrome**, puis menu ⋮ → **Installer l'application** (ou **Ajouter à l'écran d'accueil**).

L'icône « Stock blackout » apparaît ensuite comme une application normale. Ouvrez-la une fois avec du réseau : elle fonctionnera ensuite sans connexion.

## Règles de calcul

Les quantités de référence sont celles de 5 adultes pendant 30 jours (environ 2 000 kcal par adulte et par jour).

- Un enfant compte pour 60 % d'un adulte par défaut (réglable de 40 % à 100 %). Quelques articles ont leur propre règle, par exemple le café (0 %) ou l'eau (70 %).
- Les chiens ont leurs propres articles : croquettes, eau, sacs à déjections, gamelles, antiparasitaire, traitements, trousse de soins. La ration dépend de la taille choisie (petit, moyen, grand).
- Le matériel individuel (lampe frontale, couverture, sifflet, batterie externe) compte une pièce par personne, enfants compris.
- Certains articles n'apparaissent que s'il y a des enfants (paracétamol pédiatrique, jeux).
- Les quantités sont arrondies vers le haut.
- Les prix sont des estimations pour la France, à corriger directement dans l'application.

## Modifier les données

Les articles, quantités, prix et règles sont dans `data.js`. Le calcul est dans `logic.js`. L'interface est dans `app.js`, `index.html` et `style.css`.
Après une modification, incrémentez `CACHE` dans `sw.js` (par exemple `stock-blackout-v3`) pour que les téléphones reprennent la nouvelle version.

## Test en local

```
python3 -m http.server 8000
```

Puis ouvrez `http://localhost:8000`.

## Avertissement

La trousse de secours est une liste de base, pas un avis médical. Pour les médicaments, les doses et les enfants, demandez conseil à votre pharmacien ou à votre médecin, et suivez une formation aux premiers secours (PSC1).
