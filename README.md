# Stock blackout

Application Android (PWA) pour préparer un stock de vivres et de matériel en cas de coupure d'électricité prolongée.

- Quantités recalculées selon le nombre d'**adultes**, d'**enfants**, de **chiens** (avec leur taille) et la **durée** en jours.
- Cases à cocher, prix modifiables, dates de péremption, budget estimé et reste à acheter.
- Fonctionne **hors connexion** après la première ouverture, et vos données restent sur votre téléphone.
- Export CSV et impression.

## Installer sur GitHub et sur Android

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
- Les quantités sont arrondies vers le haut.
- Les prix sont des estimations pour la France, à corriger directement dans l'application.

## Modifier les données

Les articles, quantités, prix et règles sont dans `data.js`. Le calcul est dans `logic.js`.
Après une modification, incrémentez `CACHE` dans `sw.js` (par exemple `stock-blackout-v2`) pour que les téléphones reprennent la nouvelle version.

## Test en local

```
python3 -m http.server 8000
```

Puis ouvrez `http://localhost:8000`.
