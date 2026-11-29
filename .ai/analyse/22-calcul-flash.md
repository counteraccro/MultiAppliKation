# Calcul flash

Cinquième activité, ajoutée le 29/11/2026 à la demande d'une maîtresse de CE1.
Ce n'est pas une ceinture : c'est un entraînement libre, « un peu comme l'appli Anki ».

## La demande

> Un exercice de calcul mental avec des sortes de flashcards : « soustraire un nombre
> inférieur à 9 à un nombre inférieur à 100 », comme 78 − 6, 50 − 4, 23 − 7.
> Quand c'est réussi, la carte disparaît ; quand c'est faux, elle revient plus tard.
> Un entraînement d'une vingtaine de calculs.

## Ce qui a été décidé (29/11/2026)

- **Les calculs** : un nombre de 10 à 99 moins un nombre de **1 à 9** (9 compris) : 810 cartes.
- **Une activité à part**, « Calcul flash » (🃏), avec un premier paquet « Soustractions » marqué CE1.
  D'autres paquets pourront venir (+ 9, compléments à 10…).
- **L'enfant tape sa réponse** au pavé. Pas d'auto-évaluation comme dans Anki : trop facile de tricher à 7 ans.
- **Le mélange des trois cas**, avec une bonne part du cas difficile, sur 20 cartes :
  - 6 « sans changer de dizaine » (78 − 6) ;
  - 4 « en partant d'une dizaine ronde » (50 − 4) ;
  - 10 « en passant la dizaine » (23 − 7).
- **D'une série à l'autre** : les cartes ratées reviennent dans la série suivante (8 au plus,
  les plus anciennes d'abord), puis on complète avec des cartes jamais vues.
- **Pas de chrono** : on s'entraîne sans pression.

## Une série

- 20 cartes. En haut, le compteur 🃏 dit combien il en reste.
- Juste : « Bravo ! », la carte s'en va (elle glisse vers la gauche) et le compteur baisse.
- Faux : la réponse de l'enfant reste, barrée, et la bonne s'écrit en dessous (comme partout).
  La carte revient trois cartes plus loin ; le compteur ne baisse pas.
- La série finit quand toutes les cartes sont trouvées. Résultat : « N / 20 du premier coup »
  et la liste des calculs ratés, à retravailler.

## Mes progrès et Mes autocollants (29/11/2026)

Deux cartes sur l'accueil, comme dans les Tables.

- **Mes progrès** : 810 cartes, c'est trop pour une grille. À la place :
  « N soustractions réussies sur 810 », puis une barre par cas (« Je reste dans la dizaine »,
  « Je pars d'une dizaine ronde », « Je passe la dizaine ») aux couleurs habituelles :
  vert = réussie la dernière fois, rouge = à revoir, beige = pas encore vue.
  En dessous, la liste des cartes à revoir.
- **Mes autocollants** (11) : Première série 🃏, En feu 🔥 (10 d'affilée), Sans faute 🎯 (20 / 20),
  Rattrapage 🩹 (une carte ratée la fois d'avant, réussie), Saute-dizaine 🦘 (25 passages de dizaine
  réussis), 10 séries 📚, 5 jours 📅, Cent cartes 💯, 15 jours 🗓️, Champion 🏆 (400), Tout le paquet 👑 (810).

## Comment c'est fait

- `src/activities/flash/` : `cards.ts` (les cartes, les trois cas, le choix d'une série),
  `session.ts`, `data.ts`, `index.ts` (accueil et résultat), `progress-screen.ts`, `stickers.ts`.
- La série est la `Series` commune (une question ratée revient 3 questions plus loin).
- L'écran de question a une option `cards` : la question est dessinée comme une carte
  et le compteur montre les cartes restantes (`remaining`) au lieu de « 5 / 20 ».
- Données sous l'identifiant `flash` : des boîtes de Leitner par carte (`subtractions`).
  Réussie du premier coup → boîte 2 et plus ; ratée → boîte 1, « à revoir ».
