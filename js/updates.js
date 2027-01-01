// What's New panel on the main menu (rendered in js/net.js).
// To announce a change, add a new entry at the TOP of this list. The newest entry
// shows on the menu, and players who haven't seen it yet get a "NEW" badge.
const UPDATES = [
  {date:'Jan 1, 2027', title:'The Big Balance Update', items:[
    'Jedi, Galactic Republic, Separatist and Dark Jedi faction bonuses now add a small fixed amount to your totals instead of an extra die: +1 for Jedi and Dark Jedi, +2 for the Republic and Separatists.',
    "Sith faction bonus: no more constant +1d6 Attack. The surviving Sith gain +1d6 Attack once, the first time one of them falls.",
    'Imperial, Inquisitorius and Sith Triumvirate faction bonuses now also add +1 to every Attack total.',
    'Tarre Vizsla: Defense is now 2d6, and holding the Darksaber no longer gives him an extra Defense die.',
    'Sith Eternal Emperor: Essence Transfer can only take over a character with 5 Health or less.',
    'Lord Vader (Knightfall): starts with 1 Stormtrooper instead of 2, and No Survivors is now 3d6, or 4d6 against a Jedi.',
    'Rahm Kota, Kyle Katarn (Battlemaster), Kanan Jarrus and The Stranger: Defense is now 2d6. Mandalore the Ultimate: Defense is now 1d6.',
    'Ben Skywalker: Attack is now 3d6. Cere Junda: now 11 Health and 3d6 Defense.',
    'Padawan Obi-Wan, Darth Sidious and Barriss Offee (Fallen): Defense is now 3d6.',
  ]},
  {date:'Dec 31, 2026', title:'Troopers and Four New Characters', items:[
    'New: General Kenobi. He always has Taunt, gets +1d6 Defense for every other Republic ally, and can call in up to 3 Clone Troopers.',
    'New: Lord Vader (Knightfall). He marches in with 2 Stormtroopers and hits Jedi extra hard with No Survivors.',
    'New: Commander Luke Skywalker. He shoots from up to 3 spaces away and starts with 2 Rebel Troopers.',
    'New: Chancellor Palpatine. He starts on the enemy team, where he heals them but switches off their faction bonus, while his Battle Droids fight for you.',
    'New: troopers. Clone Troopers, Rebel Troopers, Stormtroopers and B1 Battle Droids fight beside their leaders. A side with only troopers left has lost.',
  ]},
  {date:'Dec 30, 2026', title:'A Camera You Can Move', items:[
    'Turn the camera to see the battlefield from any of its four corners, with the arrow buttons or the Q and E keys. Every battlefield has new scenery on each side.',
    'Zoom in with the mouse wheel or the + and - buttons, then push the mouse into a corner of the battlefield to slide the view that way.',
    'Your characters now always start at the bottom of the battlefield, whether you play the Light Side or the Dark Side.',
    'Every battle now takes place on a random battlefield. In online matches, the host can choose it instead.',
    "Fixed: Darth Wyyrlok III's Sith Sorcery Aura and Darth Vader's Intimidation now always show as debuffs on characters next to them, even on those who have already acted this round.",
    "More debuffs now show on the character they affect: Darth Revan's Conqueror's Aura, Count Dooku's Makashi Precision, the Second Sister's Relentless Pursuit, and the marks left for Jacen Solo and Depa Billaba.",
  ]},
  {date:'Dec 29, 2026', title:'Sound, Music and a New Main Menu', items:[
    'A new main menu in the style of a classic strategy game: click the objects around the room or pick from the list, and watch two random characters duel outside the window.',
    'Battles now have real sound effects: lightsabers, blasters, Force lightning, hits, healing and more.',
    'Characters speak when you select them, move them or attack, and cry out when they fall.',
    'The Knights of the Old Republic characters now have their real voices: Bastila (with different lines as a Jedi and as a Sith), Revan, Malak, Canderous, Jolee, Juhani, Visas, Meetra, Traya, Sion and Nihilus.',
    'More characters have voices of their own: Malgus, Bane, Exar Kun, Krayt, Wyyrlok, Talon, Satele Shan, Mandalore the Ultimate, Baylan Skoll, Shin Hati, Taron Malecos, Cade Skywalker, Mara Jade, Kyle Katarn (Battlemaster), Maul (Shadow Collective), Savage Opress, The Stranger, the Fifth Brother, the Seventh Sister, the Eighth Brother, Barriss Offee (Fallen), Ahsoka Tano (Fulcrum), Bo-Katan Kryze, Pre Vizsla, Qu Rahn, X1 and X2.',
    'Music in the menu and in battle, plus victory and defeat themes. Set the volume of music, effects and voices under Sound and Music, or click the note button to turn the music off.',
    'Exar Kun now fights with a blue double-bladed lightsaber, and The Stranger has lost his cape and shows his bare arms.',
  ]},
  {date:'Dec 28, 2026', title:'Force Battles 2: The Battlefield', items:[
    'Battles now take place on an isometric battlefield seen from a fixed camera, with animated character sprites that walk, attack, use the Force and fall.',
    'Bastila Shan, Bastila Shan (Fallen) and Darth Traya now have their own sprites, with a yellow saber for Jedi Bastila and red ones for the Sith.',
    'Darth Revan and Jedi Knight Revan now have their own masked sprite: black robes and a red saber for the Sith Lord, a white cloak and a purple saber for the Jedi.',
    'Darth Malak now has his own sprite too, metal jaw included.',
    'Dark Side makeover: Darth Krayt (coral armour and two lightsabers), Malgus (mask and cape), Wyyrlok (horns), Nihilus (skull mask), Nihl, Stryfe, Sion, Talon, Exar Kun, Lumiya, Marrok, Ulic Qel-Droma and X1 all have new repainted sprites.',
    'Canderous Ordo now fights out of armour with a heavy repeater, Mandalore the Ultimate wears bronze armour and swings a steel sword, and Luuke Skywalker has a light blue cape and a blue saber.',
    'The Stranger and Tava Ren have new looks, and Darth Traya\'s floating lightsabers now really swing.',
    'Light Side makeover: Cade (trench coat and blonde hair), Cay Qel-Droma (red cape), Cere, Dorsk 81 and 82, Jek-14 (clone armour and blue arm), Jolee, Juhani, Nomi, Qu Rahn, Visas Marr and X2 all have new repainted sprites.',
    'Jedi Knight Luke now wears his black robes and Grand Master Luke wears beige ones. Satele Shan fights with a double-bladed saber, and Meetra Surik has a new look.',
    'Kyp Durron has a new look with a green cloak, Satele Shan wears dark armour with her hair down, Tarre Vizsla has dark iron armour and a cape, and Luuke Skywalker wears a beige robe.',
    'Ki-Adi-Mundi now has a blue lightsaber, Ulic Qel-Droma has a yellow one, and Depa Billaba is as tall as the other Jedi.',
    'New saber colours: purple for Jaina Solo and Jedi Knight Revan, green for Cay, Jolee, Nomi and Qu Rahn, blue for Juhani and Dorsk 82, yellow for Dorsk 81 and red for Visas Marr.',
    'Six battlefields: a desert outpost, a forest clearing, the Jedi Temple, a Star Destroyer, Dantooine with the Ebon Hawk, and a Sith command deck beside the Star Forge. Each battle picks one at random, or choose one in the corner of the board.',
    'Health bars float above every character, with markers for buffs, debuffs, Stun and Taunt. Point at anyone to see their name.',
    'Click while something is still playing out to skip straight to your next move.',
    'Characters, abilities, balance and rules are the same as before. Force Battles 2 has its own online rooms, separate from the original game.',
  ]},
  {date:'Dec 18, 2026', title:'Spectate Online Matches', items:[
    'Online matches can now be watched. In Public Lobbies, games that are choosing squads or already in battle have a Watch button.',
    'Spectators see every move as it happens and can click any character to read its details, but cannot act. If you join late, the board catches up to the current turn.',
    'Spectators stay through rematches. Up to 8 people can watch one match.',
    'Players see how many people are watching beside the room code.',
  ]},
  {date:'Dec 16, 2026', title:'Fun Modes: 16v16 and Royal Rumble', items:[
    'New Fun Modes on the main menu, in place of Online Battle. Both are offline battles against the computer: pick your side and the game picks the characters at random.',
    '16v16: every starting square is filled, with 16 random Jedi against 16 random Sith. Darth Traya sits this one out.',
    'Royal Rumble: each side starts with one random fighter, and at the start of every new round one new random fighter joins whichever side has fewer characters left standing, so it stays balanced. If both sides are even, a random side gets the fighter.',
    'Online play is still available through Public Lobbies.',
    'All 12 new characters now have portraits, and Dorsk 82 gets his own when he takes over from Dorsk 81.',
    'The Knights of Ren now have a faction icon.',
    'Jek-14 is now only a Clone (no longer Jedi or Galactic Republic).',
    "Dorsk 81 and Dorsk 82's Lineage of Khomm now boosts nearby Clone and Jedi allies instead of Jedi and New Republic allies.",
  ]},
  {date:'Dec 15, 2026', title:'Knights of Ren and 12 New Characters', items:[
    'New faction: Knights of Ren (Kylo Ren, The Stranger, Ren and Tava Ren). Marauders of the Shadow: whenever an ally defeats an enemy, or damages one that is Stunned or holding Taunt, every ally gets +1d6 Attack for the rest of the round and their Action cooldowns drop by 1.',
    'Kylo Ren and The Stranger (Qimir) are now also Knights of Ren.',
    'New Dark Side: Ren, Tava Ren, Baylan Skoll, Shin Hati, Marrok and Galen Marek (Starkiller).',
    'New Light Side: Leia Organa (Jedi Training), Subject 1138 (Starkiller Clone), Jek-14, Dorsk 81, Qu Rahn and Rahm Kota. 102 characters are now available.',
    'Baylan Skoll and Shin Hati power each other up when fielded together, and Leia gives herself and Luke (Jedi Knight or Jedi Master Luke) +1d6 Defense and Stun immunity.',
    'Dorsk 81 protects nearby Jedi and New Republic allies. The first time he falls he comes back the next round as Dorsk 82, who hits harder and boosts their Attack instead.',
    "Marrok's Nightsister Mist Stuns everyone next to him when he's defeated, friend or enemy, and Qu Rahn passes his strength on to an ally (Kyle Katarn first) when he falls.",
  ]},
  {date:'Dec 12, 2026', title:'X1 and X2, the Spectres and Clear Selected', items:[
    'New Light Side: X2. New Dark Side: X1. 90 characters are now available.',
    "X2's Heart of the Rebellion gives +1d6 Attack while he's next to a Dark Jedi, Sith or Imperial Remnant enemy, and lets him ignore Taunt to reach X1. Mustafar Duelist's Resolve hits for 3d6, then makes him immune to Stun for the round and lets him move 2 spaces away.",
    "X1's Lava-Forge Crush hits for 4d6. On 2 or more damage the target is Stunned and takes 1 more damage at the end of the round. Dark Lord's Ambition heals him 2 and speeds up that cooldown whenever he defeats an enemy or an Imperial Remnant ally near him falls.",
    'New faction: Spectres (Ezra Bridger, Kanan Jarrus, Ahsoka Tano (Fulcrum) and Sabine Wren). Ghost Crew Cell: attacking an enemy that another ally is already fighting gives +1d6 Attack and ignores Taunt.',
    "Ezra's Call of the Purrgil now works on any exhausted enemy: one that is Stunned or has already acted this round.",
    'Darth Caedus is no longer Imperial Remnant. Maul (Shadow Collective) is now Night instead of Sith.',
    'Non-Force Sensitive and Spectres now have faction icons.',
    'Whoever holds the Darksaber gets a Darksaber icon on their basic attack.',
    'Every squad builder (Local, VS Computer, Online and the Campaign portal squad) now has a Clear selected button.',
  ]},
  {date:'Dec 11, 2026', title:'Mandalorian Updates and Status Display', items:[
    'Pre Vizsla, Canderous Ordo, Mandalore the Ultimate, Bo-Katan Kryze, Sabine Wren and The Mandalorian (Din Djarin) are now Non-Force Sensitive. Tarre Vizsla and Maul (Shadow Collective) still use the Force.',
    'Pre Vizsla, Mandalore the Ultimate and Tarre Vizsla now have portraits.',
    "Buffs and debuffs now show together on a character's card, split into green Buffs and red Debuffs. Characters on the board also get small ▲ and ▼ markers in the corner, so you can see who is buffed or debuffed without clicking.",
    "Passive and faction bonuses now show there too while they're active, like Soresu Harmony, Battle Meditation Aura, Channel the Dark or Harmonious Will. If the bonus comes from another character, it says who (for example \"Soresu Harmony from Luminara Unduli\"), and enemy auras like Corrupted Meditation show as debuffs.",
    "Passives that restrict or weaken enemies show up as debuffs too: Darth Vader's Intimidation, Darth Sidious's Master Manipulator, Darth Wyyrlok III's Sith Sorcery Aura and Jedi Master Luke's Force Projection. You also get a warning when standing next to Vader or Wyyrlok will weaken a character at the start of its turn.",
    "Ability buffs like Sith Hatred, Dyad Echo, Split Saber Flurry, Battle Meditation and Strike Me Down now show on the card as well.",
    "Fixed: Kanan Jarrus's Protective Beacon now really gives adjacent allies +1d6 Defense while he holds Taunt.",
  ]},
  {date:'Dec 10, 2026', title:'Mandalorians, the Solo Twins, Darth Caedus and Lumiya', items:[
    'New faction: Mandalorian. New Light Side: Bo-Katan Kryze, Sabine Wren, The Mandalorian (Din Djarin) and Tarre Vizsla. New Dark Side: Pre Vizsla, Maul (Shadow Collective), Canderous Ordo and Mandalore the Ultimate. 88 characters are now available.',
    "Beskar: a new stat next to Health for some Mandalorians. It's an extra armor bar that Attack damage has to break first. While it lasts they shrug off 1-damage Attacks. It can't be healed, and unblockable Force damage goes straight past it.",
    'The Darksaber: a squad of four Mandalorians brings the Darksaber, and a random one of them starts with it. Tarre Vizsla always starts with it, in any squad. The holder adds +2 to their Attack and Defense totals, and Mandalorian allies within 2 spaces add +1.',
    "Whoever defeats the Darksaber holder claims it. If neither of them is a Mandalorian, it drops to the ground and the first Mandalorian to step onto that square picks it up.",
    "Mandalorian faction bonus, This Is the Way: the Darksaber always starts in your squad, and your allies get +1d6 Attack against an enemy who holds it.",
    'New Light Side: Jacen Solo and Jaina Solo (Sword of the Jedi). New Dark Side: Darth Caedus and Lumiya (Dark Lady of the Sith).',
    "Twin Bond: fielded together, Jacen and Jaina both get +1d6 Attack and +1d6 Defense. When Jaina attacks an adjacent enemy, Jacen gets +1d6 on his next attack against it, and when Jacen is hurt, Jaina gets +1d6 Attack on her next activation.",
    "Jacen's Force Meld Strike ignores enemy Defense bonuses while Jaina is within 2 spaces. Jaina's Relentless Duelist is a 4d6 Attack that Stuns if the target rolls any 1s on Defense.",
    "Darth Caedus ignores Taunt and once per round can walk away from enemies he's engaged with. His Sith Illusion Disruption takes 1d6 Defense and all passives from the target for the round.",
    "Lumiya can Attack from 2 spaces away with her lightwhip. Lightwhip Entangle Stuns the target and makes it Taunt until Lumiya's next turn, so her allies must strike it.",
    'With Darth Caedus and Lumiya, you can now field a full Imperial Remnant squad (with Luuke and Joruus) and earn its faction bonus.',
  ]},
  {date:'Nov 11, 2026', title:'Evaluation Bar', items:[
    "New evaluation bar beside the board in Local Skirmish and VS Computer: it shows which side is winning and their chance to win, based on each side's Health and damage. It isn't shown in Online Battles or the Campaign.",
  ]},
  {date:'Nov 9, 2026', title:'Faction Bonuses, Public Lobbies and New Characters', items:[
    'Faction Bonuses: when all 4 members of your squad share a faction, they get an extra bonus passive. The squad builder shows which bonus your squad will get.',
    'The most specific faction wins: Sub-Factions first, then Main Factions, then Jedi, Sith or Dark Jedi, then Origins. Inquisitorius beats Imperial, and Rebel Alliance beats Jedi.',
    'Every faction has a bonus ready, even the ones that need more characters before you can field a full squad. Faction bonuses are not used in the Campaign.',
    'Faction tags now have icons and always show in the same order: Origin, Jedi/Sith/Dark Jedi, Main Faction, then Sub-Faction.',
    'Force-Sensitive is no longer a tag. General Grievous is now Non-Force Sensitive, and Barriss Offee (Fallen) is now a Dark Jedi.',
    'Sith Eternal is no longer a faction, and the Sith Eternal Emperor is now a Clone. Kylo Ren is no longer Sith. Luuke and Joruus are now Imperial Remnant instead of Imperial.',
    "Taron Malecos's Sith Sorcery Smash is now called Night Sorcery Smash.",
    "Darth Traya now counts as 2 in your squad. Telekinetic Saber Storm is replaced by a new passive, Floating Lightsabers: she starts every battle with 3 lightsabers beside her (2 Health, 2d6 Attack, 1d6 Defense, move 2). Each lightsaber gets +1d6 Attack for every lightsaber still standing, and Traya takes no damage until all 3 are destroyed.",
    'Public Lobbies: host a game anyone can join, or browse open games and jump in. Games in Progress on the main menu shows who is waiting, picking squads or in battle.',
    "New Dark Side: Joruus C'baoth. New Light Side: Kyle Katarn (Battlemaster). 76 characters are now available.",
    "Joruus's Cloned Madness deals 1 damage to every adjacent enemy whenever he is hurt. His Force Lightning & Control Stuns and lets you move the target 1 space.",
    "Kyle (Battlemaster) gives nearby New Republic and Jedi allies +1d6 Attack, and his Battlemaster Command lets one of them make a free 3d6 Attack.",
    "Campaign: Joruus C'baoth fights beside Luuke on Wayland and joins you when you win. Winning the Valley of the Jedi also unlocks Kyle Katarn (Battlemaster).",
    'New holotable look: a glowing tactical grid board, war-room panels, sharper buttons and a new title font.',
    'New main menu: every mode now has its own tile (Public Lobbies, Online Battle, Local Skirmish, VS Computer, Campaign and Saved Squads), with Updates and Games in Progress on the side.',
    'Online Battle now opens its own screen where you create a private room or join one with a code.',    'Better on phones: the board fills the screen width, the turn banner is shorter, your unit\'s actions dock to the bottom of the screen, and Start battle stays docked at the bottom while you pick your squad.',
    'New Light Side: Cay Qel-Droma. New Dark Side: Ulic Qel-Droma. 74 characters are now available.',
    "Cay's Brotherly Sacrifice: when an enemy attack defeats him, his killer is Stunned, and an enemy Ulic is redeemed. Ulic turns to the Light Side, joins Cay's team as a Jedi and heals 4.",
    'Ulic gets +1d6 Attack when 2 or more enemies surround him or when Exar Kun is on his team. His Sith Brotherhood Strike Stuns on 3 or more damage.',
    'The Sith War: Cay Qel-Droma now fights beside Nomi Sunrider, and Ulic Qel-Droma stands with Exar Kun. If Cay falls while Ulic still fights, Ulic joins your side.',
    "New Dark Side mission, Brother Against Brother: Ulic faces Cay and Nomi on Ossus. Bonus objective: don't let Ulic land the final blow on his brother.",
    "In the campaign, your own Ulic never switches sides when Cay falls.",
  ]},
  {date:'Nov 4, 2026', title:'Cooldowns, New Characters and the Dark Side Campaign', items:[
    'Ability cooldowns: an Action that Stuns or Taunts recharges for 2 rounds after use, and every other Action for 1 round. A number on the button shows the rounds left.',
    'Epic Actions are still once per game, but they can only be used from Round 3. Passives, Attacks and automatic Epics have no cooldown.',
    'New Light Side: Nomi Sunrider and Kyp Durron. New Dark Side: Exar Kun and Luuke Skywalker. 72 characters are now available.',
    'New Dark Side path in the World Between Worlds: start with one random Sith or Dark Side warrior and recruit 35 more.',
    '27 new missions from the Dark Side point of view, from Duel of the Fates and the Arrest to Malachor, Exegol and the Star Forge.',
    'Darth Krayt gets his own mission: defeat Obi-Wan Kenobi, then Grand Master Luke and Ben Skywalker.',
    'Exar Kun faces Nomi Sunrider, then Kyp Durron and Grand Master Luke. Luuke fights Luke and Mara Jade on Wayland.',
    'New Light Side missions: Nomi Sunrider leads the Jedi against Exar Kun, and Kyp Durron confronts the Sith spirit that corrupted him.',
    'Grand Master: the spirit of Exar Kun now haunts the Jedi academy in the second phase, replacing Darth Nihilus.',
    'Campaign balance for the new rules: Vader has 19 Health on Jedha, Talon, Nihl and Krayt are weaker in The One Sith, the Purge survivors have 9 then 6 Health, and the Jedi on Malachor have less Health.',
    'New twists: Jedi who arrive mid-battle, random Order 66 survivors and Jedi voices, and Malak draining captive Jedi for Health.',
    'The Dark Side final boss is the Daughter, the embodiment of the Light Side from Mortis, now with her own portrait.',
    'The Light and Dark campaigns are saved separately, so you can play both.',
    "Fix: Mara Jade (Emperor's Hand) now gets her +2d6 Attack and 4-Health recovery against Grand Master Luke and Jedi Master Luke, not just Luke (Jedi Knight).",
    'The computer now uses Shatterpoint, Battle Precognition, Sever Force, Execute Order 66, Force Barrier, Orbalisk Armor Surge and One with the Force.',
    "Luuke Skywalker: Genetic Identity now works differently. When Luuke is defeated, Mara Jade (Emperor's Hand) recovers 4 Health. He no longer counts as Luke Skywalker.",
    "Jedi allies count again for Bastila's Battle Meditation, Satele's Grand Master's Resolve and Grand Master Luke's Grand Master's Guidance, alongside their own faction.",
    "Dark Side campaign: the turn banner now says Dark Side's turn on your turns and Light Side's turn on the enemy's, instead of the other way round.",
    "Execute Order 66 can no longer target Jolee Bindo, who is immune to enemy abilities. Ki-Adi-Mundi's Defensive Counter status now shows the correct 2 damage.",
  ]},
  {date:'Nov 3, 2026', title:'World Between Worlds Campaign', items:[
    'New single-player Light Side campaign: explore a randomized map of portals in the World Between Worlds.',
    'Start with one random Light Side hero and rescue 33 more by reliving iconic duels, from the Duel of the Fates to the Star Forge.',
    'Missions have waves, survival objectives, hazards, captives to free, scripted moments and optional objectives for bonus experience.',
    "Heroes level up to Level 3. Levels 1 and 2 unlock their abilities, and Level 3 grants Portal Vet: +1d6 Attack, +1d6 Defense and +2 Health. Multiplayer isn't affected.",
    'Clear 12 portals to open the way to the final boss: the Son, now with his own portrait and ability icons.',
    'New campaign mission, The Awakening: Rey faces a wounded Kylo Ren alone on Starkiller Base. Win to add Rey to your roster.',
    "Ben Skywalker's sealed portal has been removed from the map for now. You can still rescue Ben in Grand Master.",
  ]},
  {date:'Nov 1, 2026', title:'VS Computer and Character Overhaul', items:[
    'New VS Computer mode: pick a side and a squad, then battle a computer opponent with a random squad.',
    "Barriss Offee (Fallen) loses Saber Disarm; she keeps Betrayer's Guile and Healer's Touch.",
    "Automatic Epics (like Rey's All the Jedi and Ahsoka's Snips' Counter) now have gold borders.",
    'Board tiles show only portraits, Health and status. Hover a tile to see its name.',
    'Jedi and Sith tags no longer power ally bonuses. Bastila, Satele, Grand Master Luke, Talzin and Bane now boost their own faction.',
    'Ahsoka (Padawan) makes a free attack whenever an allied Anakin uses Tempered Rage.',
    "Cade's Dark Transfer is now an Epic that brings a defeated ally back with 4 Health.",
    'Ezra gains Epic Call of the Purrgil: he and a Stunned enemy within 4 are both defeated.',
    'Kyle Katarn: Force Absorb is now a passive that blocks Stuns.',
    'Rey: All the Jedi now triggers automatically the first time she would be Stunned.',
    'Count Dooku gets Force Lightning, and Darth Vader gets Force Choke.',
    'Sith Eternal Emperor: Essence Transfer can take over a nearby friend or enemy when he falls.',
  ]},
  {date:'Oct 26, 2026', title:'New Republic and One Sith', items:[
    'New Light Side: Grand Master Luke Skywalker, Mara Jade Skywalker, Cade Skywalker, Ben Skywalker.',
    'New Dark Side: Darth Krayt, Darth Nihl, Darth Wyyrlok III, Darth Stryfe.',
    '68 characters are now available.',
  ]},
  {date:'Oct 25, 2026', title:'Saved Squads and Balance', items:[
    'Saved Squads: build and name squads, then load them in one click before a battle.',
    'Click your selected character again to deselect them. A new Stay in place button keeps them where they are.',
    'Backing out of an Epic Action no longer uses it up.',
    'Big balance pass: Bastila, Cal, Anakin and Grievous were nerfed, and many Light and Dark characters were buffed.',
  ]},
  {date:'Oct 24, 2026', title:'New Characters', items:[
    'New Light Side: Padawan Obi-Wan, Depa Billaba, Rey, Jedi Master Luke.',
    'New Dark Side: Sith Eternal Emperor, Kylo Ren, Darth Talon, Darth Bane (counts as three squad slots).',
    'Damage numbers, dice cards, sounds, a colour-coded battle log and a How to play guide.',
    'Refreshed or dropped online matches can be resumed.',
  ]},
];

const UPD_KEY = 'fb-updates-seen';
let UPD_ALL = false;
const updId = u => u.date + '|' + u.title;
function updSeen() { try { return localStorage.getItem(UPD_KEY) == updId(UPDATES[0]); } catch (e) { return true; } }
function updToggle() {
  UPD_ALL = !UPD_ALL;
  try { localStorage.setItem(UPD_KEY, updId(UPDATES[0])); } catch (e) {}
  render();
}
function updEntry(u) {
  return `<div class="upd-entry"><div class="upd-head"><b>${esc(u.title)}</b><span>${esc(u.date)}</span></div><ul>${u.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`;
}
function updatesPanel() {
  if (!UPDATES.length) return '';
  const fresh = !updSeen(), list = UPD_ALL ? UPDATES : UPDATES.slice(0, 1);
  return `<section class="menu-panel updates-panel">
      <div class="panel-icon">✦</div><div class="panel-eyebrow">WHAT'S NEW${fresh ? ' <span class="upd-new">NEW</span>' : ''}</div>
      <h3>Updates</h3>${list.map(updEntry).join('')}
      ${UPDATES.length > 1 ? `<button class="btn-secondary btn-wide" onclick="updToggle()">${UPD_ALL ? 'Show latest only' : `See all updates (${UPDATES.length})`} <span aria-hidden="true">${UPD_ALL ? '↑' : '↓'}</span></button>` : ''}
    </section>`;
}
