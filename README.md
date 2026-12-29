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

À la validation finale, le prénom et le nom sont comparés aux réponses déjà enregistrées. Le contrôle consulte uniquement l’onglet `Reponses RSVP` : les réponses restées dans un ancien Google Form doivent y être importées pour être détectées. Les invités inédits sont enregistrés même si d’autres invités de la demande ont déjà répondu ; ceux-ci sont signalés et ignorés. Les réponses sont enregistrées dans cet onglet, une ligne par invité, avec les colonnes dans l’ordre `Prenom`, `Nom`, `Presence`, `Alimentation`, `Musique`, `Note`, `id`, `Date`. Les personnes enregistrées dans une même demande partagent le même `id`. Lors de la prochaine réponse, les feuilles existantes sont réorganisées d’après leurs en-têtes et l’ancienne colonne `Groupe` est renommée `id`, sans perdre les données.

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
