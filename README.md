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

La feuille attend les colonnes `Id`, `Prenom`, `Presence`, `Alimentation` et `Note`. Le mot de passe commun est configuré dans `script.js`.

**Limite importante :** GitHub Pages est un hébergement statique. Le mot de passe et les données CSV sont accessibles depuis le navigateur ; cet écran ne constitue donc pas une authentification sécurisée et ne doit pas servir à protéger des informations confidentielles.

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
