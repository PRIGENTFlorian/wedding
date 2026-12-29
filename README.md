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

## Modifier le Google Form

Dans `index.html`, recherchez la valeur `src` de l’élément `.google-form`.
Remplacez son URL par le lien public du formulaire avec le paramètre `embedded=true`, par exemple :

`src="https://docs.google.com/forms/d/e/xxxxxxxx/viewform?embedded=true"`

### Installer le formulaire RSVP personnalisé

1. Dans Google Sheets, ouvrez **Extensions → Apps Script** pour créer un projet lié au classeur.
2. Copiez `apps-script/Code.gs` dans `Code.gs`, puis ajoutez un fichier HTML nommé `Form` et copiez-y `apps-script/Form.html`.
3. L’application générique `Reponses RSVP` sert de stockage privé des réponses.
4. Dans Apps Script, choisissez **Déployer → Nouveau déploiement → Application Web**. Exécuter en tant que propriétaire du classeur ; l’accès doit permettre l’ouverture par les invités. Autorisez le script puis copiez l’URL de l’application Web.
5. Remplacez la valeur `rsvpAppUrl` dans `script.js` par cette URL, puis publiez le site.

Le formulaire demande le nom, la présence, les restrictions alimentaires et un message éventuel.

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
