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

## Connexion des invités

L’écran de connexion lit la feuille Google Sheets publiée en CSV. L’identifiant d’une personne est la valeur de `Id` lorsqu’elle est renseignée ; sinon, c’est son `Prenom`. Les personnes partageant un même `Id` sont affichées ensemble.

La feuille publique des invités attend les colonnes `Id`, `Prenom`, `Presence`, `Alimentation` et `Note`. Les réponses ne doivent pas être écrites dans cette feuille publiée : le formulaire personnalisé les enregistre dans un onglet privé `Reponses RSVP` avec une ligne par invité et une note sur la première ligne de l’invitation. Les soumissions successives sont conservées comme historique.

### Installer le formulaire RSVP personnalisé

1. Dans Google Sheets, ouvrez **Extensions → Apps Script** pour créer un projet lié au classeur.
2. Copiez `apps-script/Code.gs` dans `Code.gs`, puis ajoutez un fichier HTML nommé `Form` et copiez-y `apps-script/Form.html`.
3. Dans les paramètres de publication du classeur, publiez uniquement la feuille des invités, au format CSV. Ne publiez pas le classeur entier : l’onglet `Reponses RSVP` contiendra les réponses et doit rester privé.
4. Dans Apps Script, choisissez **Déployer → Nouveau déploiement → Application Web**. Exécuter en tant que propriétaire du classeur ; l’accès doit permettre l’ouverture par les invités. Autorisez le script puis copiez l’URL de l’application Web.
5. Remplacez `PASTE_APPS_SCRIPT_WEB_APP_URL_HERE` dans `script.js` par cette URL, puis publiez le site.

Le formulaire demande la présence, les absents pour une réponse partielle, les restrictions alimentaires des personnes présentes et une note commune à l’invitation.

**Limite importante :** GitHub Pages et le mot de passe commun ne fournissent pas une authentification forte. Le CSV de la liste d’invités reste public. Les réponses sont dans l’onglet privé, mais l’application Web peut être appelée par les visiteurs ; ne collectez pas de données sensibles au-delà de ce qui est nécessaire.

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
