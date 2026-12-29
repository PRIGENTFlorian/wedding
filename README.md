# Site de mariage -v

Informations intégrées :
- Rencontre : 2024
- Fiançailles : 2025
- Mariage : 14 mai 2027
- Dress code : une touche de bordeaux
- Parking sur place
- Mariage sans enfants
- Réponse avant le 14 janvier 2027
- Horaires encore à définir

## Installer le formulaire RSVP personnalisé

1. Dans Google Sheets, ouvrez **Extensions → Apps Script** pour créer un projet lié au classeur.
2. Copiez `apps-script/Code.gs` dans `Code.gs`, puis ajoutez un fichier HTML nommé `Form` et copiez-y `apps-script/Form.html`.
3. Dans Apps Script, choisissez **Déployer → Nouveau déploiement → Application Web**. Exécutez l’application en tant que propriétaire du classeur et autorisez l’accès des invités. Autorisez le script puis copiez l’URL de l’application Web.
4. Dans `index.html`, remplacez la valeur `data-src` de `#rsvp-app-frame` par cette URL, puis publiez le site. Le formulaire s’affiche au clic sur le bouton RSVP.

Le formulaire accepte jusqu’à 10 invités par réponse. Pour chaque invité, il recueille le prénom, le nom, la présence et, si la personne vient, ses restrictions alimentaires et une musique souhaitée (facultative). Un message facultatif peut être ajouté pour le groupe.

Les réponses sont enregistrées dans l’onglet `Reponses RSVP`, une ligne par invité. Les personnes d’une même demande partagent le même `id`. Sur les feuilles existantes, l’en-tête `Groupe` est renommé `id` sans modifier ses valeurs ; les colonnes `Nom` et `Musique` sont ajoutées à droite pour conserver les réponses précédentes.

## Mise en ligne

Déposez `index.html`, `style.css`, `script.js` et le dossier `assets` directement à la racine du dépôt GitHub.


## Variante palette

Cette variante conserve exactement la structure et les contenus de la V3.
Seules les couleurs ont été adaptées à la palette :
- Burgundy Red
- Dusty Rose
- Baby Pink
- Olive Green
- Ivory
