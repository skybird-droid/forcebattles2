# Force Battles

## Updates panel
Whenever you make a change players would notice (new or changed characters, abilities, balance, rules, UI, features), add it to the `UPDATES` list in `js/updates.js` in the same task:
- Changes made on the same day go into that day's entry at the top. Otherwise add a new entry at the top with today's date and a short title.
- Write one short, player-friendly line per change. Don't mention code or file names.
- Skip pure bug fixes or refactors that players can't see, unless they fix something players would have noticed.

## Force Battles 2
- This is the private, sprite-based version. Never push it to the public `forcebattles` repo: the mod's sprites are used with permission for private use only.
- New characters need a line in `SPRITE_FOR` in `js/sprite-map.js`, otherwise they get a generic Jedi or Sith sprite.
- `js/stage.js` must never change game state or use the game's random numbers, or online matches will go out of sync.
- New characters also need a line in `VOICE_FOR` in `js/voices.js`, otherwise they stay silent.
- `js/audio.js` and `js/menu.js` must never change game state or use the game's random numbers either.
