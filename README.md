# App Prof

## Installation (Node.js 22.12 ou plus récent)

1. Dans Supabase (projet neuf), exécuter `supabase/schema.sql` dans SQL Editor, une seule fois.
2. Copier `.env.example` en `.env.local` et renseigner l'URL et la clé publique.
3. `npm install`
4. `npm run dev`

## Ordre de saisie conseillé

Classes, élèves, matières, chapitres, évaluations, notes.

## Import Excel

Dans « Gestion des notes », choisir une évaluation, puis « Importer Excel » et
télécharger le modèle. Les lignes sans note sont ignorées. Les lignes en erreur
ne sont pas importées.

## Calcul des moyennes (sur 20, par trimestre)

- Matière : notes ramenées sur 20, pondérées par le coefficient des évaluations.
- Générale : moyennes des matières, pondérées par leur coefficient.

Une note non saisie n'est pas comptée comme un zéro.
