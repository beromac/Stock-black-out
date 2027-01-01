# Stock blackout

Application Android pour préparer un stock de vivres et de matériel en cas de coupure d'électricité prolongée.
Elle existe en deux versions : un **fichier APK** compilé automatiquement par GitHub, et une **version web installable** (PWA).

- Quantités recalculées selon le nombre d'**adultes**, d'**enfants**, de **chiens** (avec leur taille) et la **durée** en jours.
- Cases à cocher, prix modifiables, dates de péremption, budget estimé et reste à acheter.
- Liste complète en 12 catégories : eau, vivres, cuisson, hygiène, **éclairage et énergie** (lampes, piles, radio, batteries), **chaleur et sécurité** (couvertures, détecteur de monoxyde de carbone, extincteur), **communication et outils**, **trousse de secours** (contenu détaillé) et chiens.
- Conseils de sécurité affichés dans les catégories « Chaleur et sécurité » et « Trousse de secours ».
- **Alertes de péremption** : bandeau en haut de l'application et notifications sur le téléphone (APK).
- **Partage entre téléphones** : export et import manuels par code ou fichier, sans serveur ni compte.
- **Numéros d'urgence et radio** : bouton rouge « Urgences », numéros cliquables, fréquences radio et contacts personnels à compléter.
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
- L'APK demande l'autorisation d'afficher des notifications (alertes de péremption). Le workflow ajoute les autorisations nécessaires à l'application Android.

## Alertes de péremption

- Saisissez la date dans le champ « Péremption » de chaque article. Elle devient orange quand le délai d'alerte est atteint, rouge quand elle est dépassée.
- Le délai d'alerte se règle dans la carte « Alertes de péremption » : 7, 14, 30, 60 ou 90 jours avant la date.
- Cette carte liste les produits périmés ou à consommer bientôt, du plus urgent au moins urgent.
- **Dans l'APK**, l'application envoie aussi deux notifications par produit, à 9 h : au début du délai d'alerte et le jour de la péremption. Au premier ajout d'une date, Android demande l'autorisation d'afficher des notifications : acceptez. Le bouton « Tester la notification » permet de vérifier que tout fonctionne.
- Si les notifications n'arrivent pas, vérifiez dans les réglages Android (Applications → Stock blackout) que les notifications sont autorisées et que l'économie de batterie n'est pas « restreinte » pour l'application.
- Dans le navigateur (version web), il n'y a pas de notification : l'alerte s'affiche à l'ouverture de l'application.

## Numéros d'urgence et radio

Le bouton rouge **Urgences** (en haut à droite) ouvre la section dédiée :

- **Urgences vitales** : 112, 15 (SAMU), 18 (pompiers), 17 (police, gendarmerie), 114 (urgences par SMS pour sourds et malentendants).
- **Panne et logement** : urgence gaz GRDF (0 800 47 33 33) et dépannage électricité Enedis (09 72 67 50 suivi de votre numéro de département, à saisir une fois).
- **Autres numéros** : 196 (secours en mer), 119 (enfance en danger), 3114 (prévention du suicide), 3919 (violences faites aux femmes).
- **Alertes officielles** : signal de la sirène (3 cycles d'un son montant et descendant, fin d'alerte par un son continu de 30 secondes), FR-Alert et Ecowatt.
- **Radios à écouter** : France Inter, franceinfo et ICI (radio locale). Les fréquences dépendent de votre ville et ne sont donc pas pré-remplies : notez les vôtres dans l'application.
- **Mes contacts importants** : médecin, pharmacie, vétérinaire, proche, voisin, mairie, centre antipoison de votre région. Les numéros sont à saisir, avec un bouton pour appeler. Vous pouvez en ajouter ou en supprimer.

Les numéros ont été vérifiés en décembre 2026 sur service-public.gouv.fr, le site d'EDF (Enedis et GRDF), interieur.gouv.fr et info.gouv.fr. Vérifiez-les de temps en temps : ils peuvent changer.
Les numéros intégrés sont ceux de la France. Le 112 fonctionne dans toute l'Union européenne.

## Partager la liste entre plusieurs téléphones

Il n'y a ni serveur ni compte : la liste se transmet à la main, par un code ou un fichier. La carte « Partager entre téléphones » (en bas de la page) sert à cela.

1. **Sur le téléphone qui a la liste à jour** : touchez « Copier le code » ou « Envoyer le code » (messagerie, mail, note…). Dans le navigateur, « Télécharger un fichier » crée un fichier de sauvegarde.
2. **Sur l'autre téléphone** : collez le code (le texte autour du code est ignoré) ou choisissez le fichier, puis :
   - **Fusionner avec ma liste** : réunit les cases cochées des deux téléphones, garde vos prix, garde la date de péremption la plus proche, ajoute les contacts et fréquences manquants. Le foyer (adultes, enfants, chiens, jours) de ce téléphone ne change pas.
   - **Remplacer ma liste** : remplace tout (foyer, cases, prix, dates, radios, contacts) par la sauvegarde. Une confirmation est demandée.

Le réglage des notifications reste propre à chaque téléphone. Le code est valable à l'instant où vous le créez : après une modification, créez-en un nouveau. Un code incomplet ou modifié est refusé avec un message clair, et seules des valeurs valides sont importées.
Le code contient vos contacts : ne le publiez pas.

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
Après une modification, incrémentez `CACHE` dans `sw.js` (par exemple `stock-blackout-v5`) pour que les téléphones reprennent la nouvelle version.

## Test en local

```
python3 -m http.server 8000
```

Puis ouvrez `http://localhost:8000`.

## Avertissement

La trousse de secours est une liste de base, pas un avis médical. Pour les médicaments, les doses et les enfants, demandez conseil à votre pharmacien ou à votre médecin, et suivez une formation aux premiers secours (PSC1).
