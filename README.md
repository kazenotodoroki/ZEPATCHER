# ZePatch

Schémas de routing pour studio et scène : lieux, tie-lines, patchs, Dante et patchlists, dans le navigateur.

![Aperçu de ZePatch](apercu.png)

## Ce que ça fait

1. **Lieu** : on décrit les pièces, les appareils (nombre d'entrées et de sorties, séries comme `OMNI 01-16, DANTE 01-144`), les patchs et les tie-lines, puis on verrouille.
2. **Projet** : on ajoute les micros, instruments et retours d'une session, et on patche à la main ou automatiquement. Chaque projet garde son propre patch.
3. **Patchlists** : une liste par appareil, dans l'ordre voulu, avec export PDF et CSV.
4. **FT** : des fiches techniques simples (N°, nom, micro), plusieurs côte à côte, exportables en PDF et utilisables comme éléments d'un projet.

- Câbles toujours à angles droits, chacun dans son couloir, sans passer sur les modules.
- Chaque point de patch et chaque entrée affichent ce qui leur arrive : le micro branché ou, à défaut, le premier point de la ligne. Double-clic pour nommer une ligne.
- Animation optionnelle du sens du signal.
- Copie d'appareils et modèles personnels (batterie, guitare, etc.).
- Niveaux de signal distincts : micro, ligne, casque, reamp, haut-parleur, plus USB, soft patch, Dante, RJ45 et MIDI.
- Le Dante Manager reprend seul toutes les E/S Dante ; on peut l'afficher ou le masquer.
- Survoler un connecteur allume tout le trajet du signal, même à travers plusieurs patchs.
- Le ruban déroule les appareils de sortie à entrée, sans fin.

## Lancer

Aucune compilation. Il suffit de servir le dossier :

```sh
npm start        # http://localhost:8080
```

Ouvrir `index.html` directement dans le navigateur marche aussi.

## Données

Tout est enregistré dans le navigateur (`localStorage`), rien n'est envoyé à un serveur. Pour changer d'ordinateur ou partager un studio : **Fichier**, « Télécharger le studio complet (JSON) », puis « Ouvrir un studio (JSON) ».

Les polices (Google Fonts) et la bibliothèque PDF (jsPDF, au premier export) sont chargées depuis internet.

## Code

JavaScript sans framework. Les fichiers de `js/` sont de simples scripts qui partagent le même espace de noms : leur ordre de chargement, donné par leur numéro, compte.

| Fichiers | Rôle |
|---|---|
| `03-etat`, `04-routeur`, `05-dante` | données, recherche de chemin, routage Dante |
| `07-enregistrement`, `21-fichier` | annulation, sauvegarde, import et export, PDF |
| `08-reseau` à `11-panneaux` | qui est branché où, placement, dessin, strates |
| `12-patch-auto`, `13-patchlists`, `20-glisser-patchlist` | patch automatique et patchlists |
| `19-fiches` | fiches techniques |
| `15-formulaires` à `17-gestes`, `22-actions` | formulaires, survol, souris et tactile, boutons |

## Tests

```sh
npm install
npx playwright install chromium
npm test
```
