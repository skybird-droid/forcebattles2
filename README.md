# Force Battles 2

testing

Open `index.html` to play. Same characters, rules, AI, campaign and online play as Force Battles, on an isometric
battlefield with Star Wars Galactic Battlegrounds sprites (original game plus the mod, used with its creator's permission).

## What is new compared to Force Battles
- `js/stage.js` draws the battlefield and plays the animations. It only watches the rules in `js/game.js`; it never changes them.
- `js/sprite-map.js` says which sprite each character uses. Change a look by swapping the sprite name.
- `js/slp.js` reads the game's sprite format. `css/stage.css` is the layout.
- The camera (turning, zooming, sliding from the corners) is at the end of `js/stage.js`. It only changes what that player sees.
- Troopers are in `TROOPS` in `js/factions.js`. A character with `sp:['Clone Trooper',2]` starts with two of them.
- `sprites/` holds the six battlefields, each painted from all four corners (`map-<name>.webp`, `-1`, `-2`, `-3`), and the character sprites. Battlefields are random; online, the host can choose.
- `js/net.js`: online rooms use their own prefix, so they never mix with the original game's rooms.
- `tools/` is only needed to add more sprites. `mod-sprites.pack` in there (about 147 MB) can be deleted; the extractor makes it again.

## Stand-ins
These characters are not in the mod, so they borrow a similar-looking sprite:

| Character | Borrowed sprite |
|---|---|
| Meetra Surik (The Jedi Exile) | Jedi Knight Female |
| Sith Eternal Emperor | Palpatine Clone |
| Tava Ren | Sith Knight Female |
| The Son | Shadow Guard |

## Repaints
Mod sprites recoloured for Force Battles 2:

| Character | Painted over |
|---|---|
| Cade Skywalker | Jaden Korr |
| Cay Qel-Droma | Master Kenobi |
| Cere Junda | Cere Junda |
| Dorsk 81 | Master Halsey |
| Dorsk 82 | Master Halsey |
| Grand Master Luke Skywalker | Master Skywalker |
| Jaina Solo (Sword of the Jedi) | Jaina Solo |
| Jek-14 | General Kenobi |
| Jolee Bindo | Mace Windu |
| Juhani | Tahl |
| Nomi Sunrider | Mara Jade |
| Visas Marr | Jedi Master Female |
| X2 | Jedi General (Human) |
| Qu Rahn | Mace Windu |
| Darth Krayt | Taron Malicos |
| Canderous Ordo | Dash Rendar |
| Darth Sion | Maw |
| Darth Malgus | Maw |
| Darth Wyyrlok III | Maw |
| Darth Nihilus | Darth Cognus |
| Darth Nihl | Shadow Guard |
| Darth Stryfe | Darth Bane |
| Darth Talon | Alora |
| Exar Kun | Reborn Knight |
| Lumiya (Dark Lady of the Sith) | Silri |
| Luuke Skywalker | Master Skywalker |
| Mandalore the Ultimate | Din Djarin |
| Marrok | Grand Inquisitor |
| Ulic Qel-Droma | Master Kenobi |
| X1 | Count Dooku |
| Traya's floating lightsabers | Mace Windu (saber only) |
| Ki-Adi-Mundi | Ki-Adi-Mundi (blue saber) |
| Kyp Durron | Master Kenobi |
| Satele Shan | Trilla Suduri |
| Tarre Vizsla | Din Djarin |
| The Daughter | Spectral Guardian |
| The Stranger (Qimir) | Maw |
| Commander Luke Skywalker | Kyle Katarn (blaster) |
| Clone Trooper | Coruscant Guard |
| Stormtrooper, Rebel Trooper, B1 Battle Droid | the original game's own troopers |

## Credits
- KotOR Bastila Shan sprite: mod by Commander Deviss (`KOTORBastila.mpi`)
- KotOR Darth Revan sprite: mod by Commander Deviss (`KotORRevan.mpi`)
- KotOR Kreia sprite: Juicee_Force_69, and Sith Assassin sprite: Revan, both from The Sith Lords Official Modpack (Raven Studios)
- KotOR Darth Malak sprite: `Darth_Malak.mpi` (author contact in the file: trevisancafajeste)
- Ebon Hawk and Star Forge on the battlefields: `KotOR_Other_mods.mpi` (no author named in the file)

## Sound and music
- `music/`: the original Galactic Battlegrounds soundtrack, menu themes (one from the Expanding Fronts mod), victory and defeat themes.
- `sounds/pack.js`: voices and effects from the original game. `js/voices.js` says which character uses which voice. The KOTOR characters' lines come from KOTOR 1 and 2 (`kotsets.py` in the build scripts lists every clip). Others come from the Jedi Academy mods Movie Duels and Galactic Legacy (`jkasets.py`).
- `sounds/mod/`: the mod's own voices and lightsaber sounds. Double-click `tools/2 - Get mod voices.bat` once to fill it. Without it, those characters use a voice from the original game.
- `tools/3 - Get Jedi Academy voices.bat`: collects voice clips from the big Jedi Academy mod files into `tools/jka-voices.zip`, for choosing more character voices. The game itself doesn't use that zip.
- `ui/` and `js/menu.js`: the main menu, cut from the original game's menu screen.
