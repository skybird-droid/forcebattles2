# Force Battles

## Updates panel
Whenever you make a change players would notice (new or changed characters, abilities, balance, rules, UI, features), add it to the `UPDATES` list in `js/updates.js` in the same task:
- Changes made on the same day go into that day's entry at the top. Otherwise add a new entry at the top with today's date and a short title.
- Write one short, player-friendly line per change. Don't mention code or file names.
- Skip pure bug fixes or refactors that players can't see, unless they fix something players would have noticed.

## Force Battles 2
- This is the sprite-based version. The mod's creator is fine with it being in a public GitHub repo for Pete and his friends, as long as it isn't advertised to the public (no Reddit or Discord posts asking people to play).
- It has its own repo. Don't mix it with the original game's `forcebattles` repo.
- New characters need a line in `SPRITE_FOR` in `js/sprite-map.js`, otherwise they get a generic Jedi or Sith sprite.
- `js/stage.js` must never change game state or use the game's random numbers, or online matches will go out of sync.
- New characters also need a line in `VOICE_FOR` in `js/voices.js`, otherwise they stay silent.
- `js/audio.js` and `js/menu.js` must never change game state or use the game's random numbers either.
