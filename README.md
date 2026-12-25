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
- Sens du signal, en option : les câbles ondulent à peine, et nettement sur la ligne sélectionnée.
- Patch interne dans les deux sens : entrée vers sortie, ou sortie renvoyée dans une entrée du même appareil. Le signal suit le geste.
- Plein écran sans les barres (bouton ou touche F), séries de connecteurs et strates repliables.
- Multicast : une sortie autorisée (Dante, soft patch, USB, analogique) alimente plusieurs entrées.
- Check lines : choisir la console, et les lignes des éléments qui n’y arrivent pas (ou n’en viennent pas) passent en rouge, avec la raison.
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

Ouvert tel quel, ZePatch garde tout dans le navigateur (`localStorage`). Installé avec son petit serveur (voir plus bas), il garde le studio dans un fichier partagé entre vos appareils. **Fichier**, « Télécharger le studio complet (JSON) » permet aussi de le transporter.

## Code

JavaScript sans framework. Les fichiers de `js/` sont de simples scripts qui partagent le même espace de noms : leur ordre de chargement, donné par leur numéro, compte.

| Fichiers | Rôle |
|---|---|
| `03-etat`, `04-routeur`, `05-dante` | données, recherche de chemin, routage Dante |
| `07-enregistrement`, `22-fichier` | annulation, sauvegarde, import et export, PDF |
| `serveur`, `serveur/` | enregistrement partagé, conteneur Podman |
| `08-reseau` à `11-panneaux` | qui est branché où, placement, dessin, strates |
| `12-patch-auto`, `13-patchlists`, `21-glisser-patchlist` | patch automatique et patchlists |
| `20-fiches` | fiches techniques |
| `16-formulaires` à `18-gestes`, `23-actions` | formulaires, survol, souris et tactile, boutons |

## Installer sur un serveur (Podman)

`serveur/serveur.py` sert l'application sur le port 5080, demande un mot de passe et enregistre le studio dans `data/studio.json`, avec une copie par jour. Il n'a aucune dépendance. Avec Podman sans root et un utilisateur dédié `zepatch` :

```sh
sudo useradd -m -s /bin/bash zepatch && sudo loginctl enable-linger zepatch
sudo machinectl shell zepatch@
# puis, en tant que zepatch :
git clone --depth 1 https://github.com/kazenotodoroki/ZEPATCHER.git ~/src
mkdir -p ~/data ~/.config/containers/systemd ~/.config/systemd/user
cp ~/src/serveur/zepatch.container ~/.config/containers/systemd/
cp ~/src/serveur/zepatch-update.* ~/.config/systemd/user/ && cp ~/src/serveur/update.sh ~/
(umask 077; printf 'ZEPATCH_USER=moi\nZEPATCH_PASS=%s\n' "$(openssl rand -hex 8)" > ~/zepatch.env)
podman build -t localhost/zepatch:latest -f ~/src/serveur/Containerfile ~/src
systemctl --user daemon-reload && systemctl --user start zepatch
systemctl --user enable --now zepatch-update.timer   # mise à jour de nuit depuis main
```

La connexion est en HTTP simple : à garder sur un réseau privé ou un VPN.

## Tests

```sh
npm install
npx playwright install chromium
npm test
```
