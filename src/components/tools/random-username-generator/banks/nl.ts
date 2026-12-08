import { words, type WordBank } from '../types';

/** 荷兰语：de 词 + -e 形容词，或用 ~ 组成复合词 */
export const NL_BANK: WordBank = {
  cool: {
    slots: {
      a: words('Stille, Wilde, Snelle, Dappere, Vrije, Eenzame, IJzige, Verre'),
      n: words('Vos, Wolf, Valk, Raaf, Komeet, Lynx, Storm, Tijger, Panter, Havik'),
      b: words('Nacht, Maan, Storm, Sterren, Zilver, Mist, Neon, Poolster'),
      e: words('vos, valk, licht, raaf, vlam, pad, echo, vlucht, wolf'),
      o: words('Zonder Kompas, Neon In De Regen, Ver Van Hier, Stille Donder, Nul Drama, Laatste Trein, Half Op Mars'),
      i: words('In De Mist, Op Mars, Om Middernacht, Zonder Kaart, Onderweg, In Orbit'),
    },
    patterns: ['{a} {n}', '{b}~{e}', '{o}', '{b}~{e}'],
    keywordPatterns: ['{k} {i}', '{k} En {n}', 'Planeet {k}', 'Project {k}', 'Agent {k}', 'Alleen {k}'],
  },
  cute: {
    slots: {
      a: words('Kleine, Blije, Zachte, Slaperige, Lieve, Vrolijke'),
      n: words('Egel, Otter, Panda, Koala, Eend, Beer, Puppy, Hamster, Uil'),
      f: words('Honing, Kaneel, Vanille, Koekje, Wolkje, Mochi, Suiker, Karamel, Wafel, Cacao, Poffertje'),
      o: words('Duizend Knuffels, Dutje Met Kat, Thee Met Teddy, Sokken Met Sterren, Stroopwafelwolk, Knuffel Per Dag'),
    },
    patterns: ['{a} {n}', '{f} En {f}', 'Hallo {f}', '{o}', '{n} En {f}'],
    keywordPatterns: ['{k} En {f}', 'Lieve {k}', 'Hallo {k}', '{f} {k}', 'Kleine {k}'],
  },
  funny: {
    slots: {
      t: words('Kapitein, Koning, Graaf, Dokter, Professor, Ninja, Agent, Baron, Piraat'),
      f: words('Hagelslag, Pannenkoek, Kaas, Drop, Stamppot, Broccoli, Tosti, Wafel, Spruitje, Pindakaas, Beschuit'),
      n: words('Pinguin, Bever, Panda, Walrus, Alpaca, Duif, Zeehond, Reiger'),
      a: words('Verwarde, Deftige, Beleefde, Dromerige, Verdwaalde, Elegante'),
      o: words(
        'Nog Vijf Minuten, Alweer Maandag, Vraag De Kat, Ben Zo Terug, Naam Volgt Nog, Batterij Leeg, Waar Is Mijn Thee, Te Veel Tabs, Kat Op Toetsen, Sok Kwijt, Wachtwoord Kwijt'
      ),
      x: words('Heeft Trek, Slaapt Nog, Komt Zo, In Pyjama, Zoekt Wifi, Is Verdwaald, Was Het Niet'),
    },
    patterns: ['{t} {f}', '{a} {n}', '{o}'],
    keywordPatterns: ['{k} {x}', '{t} {k}', '{k} De {n}', 'Niet {k}', '{k} En {f}'],
  },
  gaming: {
    slots: {
      b: words('Pixel, Draken, Quest, Loot, Kristal, Turbo, Arcade, Combo, Level'),
      e: words('ridder, magier, held, meester, jager, baas, piloot, koning'),
      n: words('Ridder, Magier, Draak, Golem, Samoerai, Held, Piraat, Wachter'),
      a: words('Kosmische, Epische, Digitale, Moedige, Magische, Nieuwe'),
      o: words('Nog Een Potje, Schuld Van De Lag, Eindbaas Met Thee, Extra Leven, Geheim Level, Druk Op Start, Dubbele Sprong'),
      x: words('Speelt, Gamet, In Level Een, Turbo, Met Loot, Wint Weer'),
    },
    patterns: ['{b}~{e}', '{a} {n}', '{b}~{e}', '{o}'],
    keywordPatterns: ['{k} {x}', 'Eindbaas {k}', 'Pixel {k}', 'Turbo {k}', 'Speler {k}', '{k} En {n}'],
  },
  aesthetic: {
    slots: {
      b: words('Maan, Regen, Herfst, Mist, Lavendel, Avond, Zomer, Lente, Winter'),
      e: words('licht, lied, tuin, wind, dagen, droom, brieven, uren'),
      f: words('Inkt, Thee, Linnen, Regen, Mos, Papier, Zout, Honing, Wolken, Kaarsen'),
      o: words('Bijna Herfst, Brief In De Regen, Zachte Uren, Tussen De Regels, Ergens In Mei, Trage Ochtend, Thee Bij Het Raam'),
      x: words('In De Regen, In Mei, Aan Zee, In De Herfst, In Het Blauw'),
    },
    patterns: ['{b}~{e}', '{f} En {f}', '{o}'],
    keywordPatterns: ['{k} {x}', '{k} En {f}', 'Brief Aan {k}', 'Zachte {k}'],
  },
  professional: {
    slots: {
      v: words('Schrijft, Ontwerpt, Codeert, Tekent, Bouwt, Maakt, Vertaalt'),
      h: words('Design, Digitaal, Media, Online, Teksten, Studio'),
      p: words('Hallo, Door, Met, Studio, Atelier, Team'),
      n: words('Noord, Kompas, Ceder, Papier, Vuurtoren, Prisma, Signaal, Horizon'),
      c: words('Inkt, Code, Vorm, Kleur, Lijn, Tekst, Raster, Schets'),
    },
    patterns: ['Studio {n}', 'Atelier {n}', '{c} En {c}', '{n} {h}'],
    keywordPatterns: ['{k} {v}', '{p} {k}', '{k} {h}', '{kn}'],
  },
};
