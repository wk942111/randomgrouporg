import { words, type WordBank } from '../types';

/** 英语词库：所有语言的页面都会用到 */
export const ENGLISH_BANK: WordBank = {
  cool: {
    slots: {
      a: words(
        'Silent, Neon, Midnight, Crimson, Hollow, Iron, Lunar, Rogue, Static, Stellar, Obsidian, Electric, Wild, Arctic, Golden, Distant, Restless, Phantom, Cobalt, Feral, Solar, Swift, Amber, Northern, Sonic'
      ),
      n: words(
        'Raven, Echo, Comet, Falcon, Drift, Ember, Wolf, Vortex, Orbit, Canyon, Cipher, Summit, Panther, Horizon, Blaze, Jaguar, Meteor, Nomad, Shadow, Storm, Tiger, Voyage, Anchor, Eclipse, Lynx, Atlas, Voltage, Glacier, Mirage, Nebula'
      ),
      t: words('Theory, Protocol, Signal, State, Effect, Avenue, District, Code, Mode, Club, Supply, Motion'),
      p: words('After, Beyond, Into, Under, Chasing, Its, Only, Project, Planet, Agent, Captain, Hey'),
      v: words('Ride, Chase, Trust, Follow, Outrun, Wake, Meet, Catch'),
      o: words(
        'No Signal Needed, North Of Here, Out Of Orbit, Lost In Neon, Off The Map, Quiet Thunder, Zero Gravity, Left On Mars, Last Train North, Faster Than Rain, Never Not Moving, Second Sunrise'
      ),
      c: words('Zev, Kyr, Nov, Lyr, Tal, Zeph, Rav, Dray, Cal, Mav, Jax, Kor, Var, Bryn, Sol, Vey'),
      d: words('ix, ara, eo, yn, aro, ion, iko, ora, ian, eth, ox, ada, en, is'),
      x: words('In Orbit, On Mars, At Midnight, Unplugged, In Motion, At Dawn, Up North, Off Road'),
      s: words('Storms, Embers, Ravens, Comets, Shadows, Canyons'),
    },
    patterns: [
      '{a} {n}',
      '{n} {t}',
      '{n} {n}',
      '{p} {n}',
      '{v} The {n}',
      '{c}~{d}',
      '{o}',
      '{n} And {n}',
    ],
    keywordPatterns: [
      '{k} {n}',
      '{a} {k}',
      '{k} {t}',
      '{p} {k}',
      '{k} {x}',
      '{k} Of {s}',
      '{k} And {n}',
    ],
  },
  cute: {
    slots: {
      a: words(
        'Tiny, Sleepy, Fluffy, Bubbly, Fuzzy, Sunny, Dreamy, Cozy, Little, Jolly, Happy, Sweet, Giggly, Puffy, Shy, Merry, Wiggly, Snuggly'
      ),
      n: words(
        'Otter, Panda, Bunny, Kitten, Duckling, Koala, Penguin, Hamster, Fawn, Puffin, Hedgehog, Puppy, Quokka, Bee, Robin, Lamb, Seal, Alpaca'
      ),
      f: words(
        'Mochi, Peach, Waffle, Muffin, Berry, Cookie, Honey, Boba, Pudding, Maple, Biscuit, Cocoa, Sprinkle, Pancake, Macaron, Cupcake, Jellybean, Vanilla, Dumpling, Marshmallow, Clover'
      ),
      t: words('Paws, Hugs, Cloud, Club, Pocket, Button, Parade, Bear, Sprout, Nook, Bean, Wish, Bakery'),
      p: words('Hello, Hey, Dear, Its, Little, Team, Oh'),
      o: words(
        'Bee Kind, Paws And Relax, Boop The Snoot, Otterly Cozy, Berry Happy, Koala Tea Time, Nap With Cats, Tea For Teddies, Bear Hugs Daily, Snug As A Bug, Bun Bun, Pom Pom Panda, One Tiny Wish, Puddle Jumper, Socks With Stars'
      ),
      c: words('Mi, Lu, Po, Pi, Nu, Mo, Ki, Bo, Lo, Ti, Su, Yu'),
      d: words('mi, lulu, nini, moo, koko, pip, chi, mimi, lou, bee, miko, rin'),
      x: words('Bug, Bee, Bear, Bean, Bun, Pie, Boo, Pop'),
    },
    patterns: ['{a} {n}', '{f} {n}', '{f} {t}', '{p} {f}', '{f} And {f}', '{c}~{d}', '{o}', '{a} {f}'],
    keywordPatterns: [
      '{a} {k}',
      '{k} {t}',
      '{f} {k}',
      '{p} {k}',
      '{k} And {f}',
      '{k} Loves {f}',
      '{k} {x}',
    ],
  },
  funny: {
    slots: {
      j: words('Pro, Secret, Retired, Chief, Senior, Rookie, Certified, Amateur, Weekend, Expert, Accidental'),
      w: words('Napper, Snacker, Yawner, Daydreamer, Overthinker, Couch Pilot, Snoozer, Procrastinator'),
      f: words(
        'Taco, Pickle, Waffle, Noodle, Potato, Nacho, Pretzel, Burrito, Toast, Pancake, Cheese, Broccoli, Turnip, Muffin, Radish, Ravioli, Donut, Bagel, Crouton'
      ),
      r: words(
        'Bandit, Wizard, Goblin, Pirate, Ninja, Inspector, Detective, Whisperer, Overlord, Tycoon, Dentist, Lawyer, Mayor, Pilot, Fan Club'
      ),
      t: words('Sir, Lord, Captain, Professor, Duke, Count, Mayor, Agent, Baron, Doctor'),
      s: words('Snoozes, Wobbles, Giggles, Snackington, Waddles, Fumbles, Bumbles, Noodles, Quacks, Yawnsalot'),
      z: words('Robot, Llama, Spy, Wizard, Penguin, Duck, Morning Person, Real Chef, Toaster, Chair'),
      g: words('Confused, Dramatic, Caffeinated, Polite, Grumpy, Awkward, Clumsy, Dizzy, Overdressed, Unpaid'),
      n: words(
        'Llama, Goose, Pigeon, Walrus, Ferret, Hamster, Duck, Moose, Penguin, Platypus, Ostrich, Lobster, Goat, Yak'
      ),
      o: words(
        'Brb Napping, Send Snacks, Too Many Tabs, Oops Wrong Tab, One More Episode, Lost My Socks, Low Battery Life, Forgot My Name, Name Pending, Ask My Cat, My Cat Typed This, Still Buffering, Monday Again, Ctrl Alt Snooze, Insert Name Here, Nap Is My Cardio, Running Late, Where Is My Tea, Out Of Coffee, Spoon Thief, Wrong Password'
      ),
      x: words(
        'Is Napping, Needs Snacks, Forgot Again, Is Buffering, Vs Mondays, Wants Tacos, Overslept, Was Here, Typed This'
      ),
      y: words('Not Again, Oops Its, Who Is, Wake Up, Blame, Feed, Ask, Sir, Lord, Captain, Professor'),
    },
    patterns: [
      '{f} {r}',
      '{o}',
      '{t} {s}',
      '{j} {w}',
      'Not A {z}',
      '{g} {n}',
      '{o}',
      '{t} {f}',
    ],
    keywordPatterns: [
      '{k} {x}',
      '{y} {k}',
      '{k} The {n}',
      '{k} {r}',
      '{t} {k}',
      '{k} And {f}',
      'Not {k}',
    ],
  },
  gaming: {
    slots: {
      a: words(
        'Pixel, Turbo, Shadow, Laser, Glitch, Quantum, Arcade, Cyber, Hyper, Mega, Retro, Rapid, Stealth, Bonus, Frost, Thunder, Ultra, Rocket, Astro, Plasma'
      ),
      n: words(
        'Knight, Ranger, Mage, Phoenix, Dragon, Rogue, Viper, Golem, Paladin, Titan, Raptor, Kraken, Rhino, Wizard, Sentinel, Griffin, Pilot, Samurai, Ronin, Yeti, Druid, Badger, Hydra, Archer'
      ),
      g: words('Respawn, Lag, Combo, Quest, Loot, Boss, Speedrun, Level, Crit, Joystick, Checkpoint, Dungeon, Potion'),
      r: words('Machine, Captain, Wizard, Hero, Collector, Legend, Goblin, Magnet, Expert, Scout'),
      m: words('Mode, Online, Loading, Returns, Reloaded, Unlocked, Rising, Awakens, Ready'),
      p: words('GG, Its, Captain, Team, Player, Project, Pocket, Final, Epic'),
      o: words(
        'One More Level, Press Any Key, Push Start Twice, Lag Is My Excuse, Final Boss Vibes, Side Quest Only, Still On Level One, No Pause Button, AFK For Snacks, Carried By Luck, Extra Life, Hidden Level, Save Before Boss, Double Jump, Low HP High Hope, Respawn In Three, Queue Again'
      ),
      c: words('Zy, Kra, Vor, Xal, Dra, Nyx, Rax, Tor, Skal, Vel, Jyn, Gry, Oxi'),
      d: words('rox, zar, thos, kai, vyn, dex, lok, nor, tix, ven, mir, zen'),
      x: words('Levels Up, Respawns, On Quest, Plays, Has Loot, Vs Boss, Ultra, Prime, GG, Combo'),
    },
    patterns: ['{a} {n}', '{g} {r}', '{n} {m}', '{p} {n}', '{o}', '{c}~{d}', '{a} {g}'],
    keywordPatterns: [
      '{a} {k}',
      '{k} {m}',
      '{k} The {n}',
      '{p} {k}',
      '{k} {x}',
      '{k} {n}',
    ],
  },
  aesthetic: {
    slots: {
      a: words(
        'Velvet, Moonlit, Quiet, Lavender, Faded, Misty, Soft, Hazy, Ivory, Autumn, Rosy, Silver, Gentle, Dusky, Sunlit, Paper, Vintage, Slow, Lilac, Hushed'
      ),
      n: words(
        'Letters, Hours, Petals, Meadow, Tides, Skies, Poems, Dusk, Garden, Willow, Ocean, Reverie, Lantern, Rain, Daydream, Bloom, Sonata, Echoes, Stardust, Pages, Fern, Harbor, Violets, Clouds'
      ),
      t: words('Sunday, April, October, Evening, Winter, Twilight, September, Morning, June, November'),
      p: words('Among, Beneath, Beyond, Between, Dear, Hello, Into, Oh, Toward, Only'),
      q: words('Honey, Linen, Tea, Ink, Clay, Sage, Moss, Pearl, Cedar, Salt, Thyme, Film, Candles, Wool, Lace'),
      w: words('Luna, Autumn, June, Clover, The Sea, Nowhere, Venus, Winter, A Star'),
      o: words(
        'Slow Mornings, Somewhere Soft, Lost In Lilac, Almost Autumn, Tea At Twilight, The Quiet Hours, Where Ivy Grows, Ink On My Sleeve, Half Past June, Maybe In Spring, Pressed Flowers, Painted In Blue, Rain On Windows'
      ),
      c: words('Lum, Ser, Aur, Sol, Cel, Vio, Flor, Elo, Mir, Isol'),
      d: words('ene, elia, ora, iel, ara, enna, aya, ette, wen'),
      x: words('In Bloom, At Dusk, In Lilac, By The Sea, In Autumn, On Film, In June, After Rain'),
    },
    patterns: [
      '{a} {n}',
      '{q} And {q}',
      '{t} {n}',
      '{p} {n}',
      'Letters To {w}',
      '{o}',
      '{n} And {n}',
      '{c}~{d}',
    ],
    keywordPatterns: [
      '{k} {x}',
      '{a} {k}',
      '{k} And {q}',
      'Letters To {k}',
      '{t} {k}',
      '{p} {k}',
      '{k} {n}',
    ],
  },
  professional: {
    slots: {
      v: words('Writes, Designs, Codes, Teaches, Builds, Edits, Creates, Consults, Draws, Plans'),
      h: words('Studio, Works, HQ, Media, Online, Creative, Digital, Projects, Notes, Desk, Lab, Office'),
      p: words('Hello, By, With, Hey, Meet, Ask, Work With, Studio, Team'),
      n: words(
        'Bright, Clear, North, Paper, Signal, Compass, Keystone, Cedar, Harbor, Summit, Open, True, Bold, Granite, Prism, Ridge, Beacon'
      ),
      c: words('Ink, Grid, Code, Form, Type, Line, Color, Copy, Frame, Sketch, Data, Chalk, Pencil, Margin'),
      i: words('Studio, Desk, Notes, Office, Lab, Files, Archive'),
      o: words('Draft And Done, Plan And Polish, Notes To Launch, Made With Method, Measure Twice, On Brief'),
    },
    patterns: ['{n} {h}', '{c} And {c}', '{o}', '{c} {h}', 'The {n} {i}'],
    keywordPatterns: ['{k} {v}', '{p} {k}', '{k} {h}', '{kn}', 'The {k} {i}'],
  },
};
