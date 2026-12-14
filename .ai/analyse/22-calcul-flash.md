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
- **Mes autocollants** (12, avec As du 9 ajouté le 02/12) : Première série 🃏, En feu 🔥 (10 d'affilée), Sans faute 🎯 (toute une série),
  Rattrapage 🩹 (une carte ratée la fois d'avant, réussie), Saute-dizaine 🦘 (25 passages de dizaine
  réussis), As du 9 9️⃣ (les 190 calculs « − 9 » réussis), 10 séries 📚, 5 jours 📅, Cent cartes 💯, 15 jours 🗓️, Champion 🏆 (400), Tout le paquet 👑 (les 810 de « Soustractions »).

## Le paquet « Moins 9 » (02/12/2026)

Deuxième bouton, sous « Soustractions » : les mêmes séries, mais seulement des calculs « − 9 »
avec un nombre de 10 à 99 (45 − 9, 60 − 9, 19 − 9) : 90 cartes.

- **Mêmes règles** : 20 cartes, une carte ratée revient trois cartes plus loin, les ratées reviennent
  à la série suivante (8 au plus), pas de chrono, réponse tapée.
- **Le mélange** : 4 « sans changer de dizaine » (19 − 9), 4 « dizaine ronde » (60 − 9),
  12 « en passant la dizaine » (45 − 9). Il n'y a que 9 cartes de chacun des deux premiers cas :
  avec 6, elles reviendraient trop souvent.
- **Les cartes sont partagées** avec « Soustractions » : 45 − 9 réussi dans un paquet l'est dans l'autre.
  Une carte « − 9 » ratée revient dans les deux paquets ; « Moins 9 » ne reprend que les « − 9 » ratées.
  Mes progrès et les autocollants comptent donc tout ensemble.
- **Un autocollant à lui** : As du 9 9️⃣, quand les 90 calculs « − 9 » sont réussis (réussis du premier coup
  la dernière fois, comme ailleurs).
- **Mes progrès** : une ligne de plus sous les trois cas, « Paquet « Moins 9 » », N réussies sur 90.

### Plus de « − 9 » et les nombres jusqu'à 199 (14/12/2026)

Demande de la maîtresse : plus de calculs « − 9 » par série, et des nombres de 100 à 199 (123 − 9).

- **Séries de 40 cartes** dans « Moins 9 » (« Soustractions » reste à 20) :
  30 jusqu'à 99 (5 « sans », 5 « ronde », 20 « passage ») et 10 de 100 à 199 (2 « sans » comme 139 − 9,
  2 « ronde » comme 150 − 9 ou 100 − 9, 6 « passage » comme 123 − 9).
- **Le paquet passe à 190 cartes** : 90 jusqu'à 99, 100 de 100 − 9 à 199 − 9. Les cartes de 100 à 199
  ne sortent que dans « Moins 9 ».
- **Un paquet est fait de parts** (`DeckPart` : des cartes et leur mélange) ; sa taille de série
  est la somme des mélanges.
- **As du 9** demande maintenant les 190. **Tout le paquet** reste les 810 de « Soustractions ».
- **Mes progrès** : « N soustractions réussies sur 910 » ; les barres des trois cas comptent aussi
  les cartes de 100 à 199 ; la ligne « Moins 9 » dit « sur 190 ».

## Comment c'est fait

- `src/activities/flash/` : `cards.ts` (les cartes, les trois cas, le choix d'une série),
  `session.ts`, `data.ts`, `index.ts` (accueil et résultat), `progress-screen.ts`, `stickers.ts`.
- Les paquets sont dans `DECKS` (`cards.ts`) : leurs parts (cartes et mélange) et leur taille de série. `pickDeck` et
  `FlashSession` prennent le paquet joué.
- La série est la `Series` commune (une question ratée revient 3 questions plus loin).
- L'écran de question a une option `cards` : la question est dessinée comme une carte
  et le compteur montre les cartes restantes (`remaining`) au lieu de « 5 / 20 ».
- Données sous l'identifiant `flash` : des boîtes de Leitner par carte (`subtractions`).
  Réussie du premier coup → boîte 2 et plus ; ratée → boîte 1, « à revoir ».
