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

## Invitations personnalisées

Le lien d’une invitation utilise un code présent dans la feuille Google Sheets publiée :

`https://votre-site.github.io/?invite=CODE`

La feuille publiée doit contenir les colonnes :

- `code` : code privé et aléatoire de l’invitation
- `nom_famille` : nom affiché dans l’en-tête
- `prenoms` : prénoms séparés par des virgules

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
