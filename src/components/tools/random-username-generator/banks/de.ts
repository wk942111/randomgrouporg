import { words, type WordBank } from '../types';

/** 德语：阳性名词 + -er 形容词，或用 ~ 组成复合词；变音写成 ae / oe / ue，避开有极右联想的词 */
export const DE_BANK: WordBank = {
  cool: {
    slots: {
      a: words('Stiller, Wilder, Kuehner, Flinker, Eisiger, Scheuer, Ferner, Schneller, Schlauer'),
      n: words('Fuchs, Wolf, Falke, Rabe, Komet, Luchs, Blitz, Tiger, Panther, Donner, Puma'),
      b: words('Nacht, Mond, Nebel, Sternen, Silber, Polar, Neon, Kometen, Wolken'),
      e: words('fuchs, falke, licht, feder, rabe, pfad, flug, klang, luchs, funke'),
      o: words('Ohne Kompass, Neon Im Regen, Fern Von Hier, Leiser Donner, Null Drama, Halb Auf Dem Mars, Letzter Zug Nord'),
      i: words('Im Orbit, Auf Dem Mars, Um Mitternacht, Ohne Karte, Im Nebel, Unterwegs'),
    },
    patterns: ['{a} {n}', '{b}~{e}', '{o}', '{b}~{e}'],
    keywordPatterns: ['{k} {i}', '{k} Und {n}', 'Planet {k}', 'Projekt {k}', 'Agent {k}', 'Nur {k}'],
  },
  cute: {
    slots: {
      a: words('Kleiner, Flauschiger, Sanfter, Mueder, Froher, Suesser'),
      n: words('Igel, Panda, Otter, Koala, Hase, Baer, Pinguin, Hamster, Spatz'),
      b: words('Honig, Zimt, Kuschel, Puder, Waffel, Vanille, Wolken, Zucker, Himbeer'),
      e: words('baerchen, keks, pfote, haeschen, muffin, stern, knopf, igel, traum'),
      f: words('Honig, Zimt, Kakao, Keks, Vanille, Mochi, Waffel, Karamell, Himbeere'),
      o: words('Tausend Umarmungen, Nickerchen Mit Katze, Tee Mit Teddy, Pudding Im Mai, Socken Mit Sternen'),
    },
    patterns: ['{a} {n}', '{b}~{e}', '{f} Und {f}', 'Hallo {f}', '{o}'],
    keywordPatterns: ['{k} Und {f}', '{k} Mag {f}', 'Hallo {k}', '{f} {k}', 'Huhu {k}'],
  },
  funny: {
    slots: {
      t: words('Kapitaen, Doktor, Graf, Agent, Professor, Ninja, Baron, Koenig, Pirat'),
      f: words('Kartoffel, Brezel, Nudel, Toast, Pudding, Spaetzle, Brokkoli, Keks, Knoedel, Waffel, Kaese, Muesli'),
      n: words('Pinguin, Biber, Dachs, Panda, Papagei, Lachs, Hamster, Waschbaer'),
      a: words('Verwirrter, Hoeflicher, Mueder, Eleganter, Dramatischer, Verirrter'),
      o: words(
        'Noch Fuenf Minuten, Wieder Montag, Akku Fast Leer, Frag Die Katze, Bin Gleich Da, Name Folgt Noch, Wo Ist Mein Tee, Tee Ist Kalt, Zu Viele Tabs, Socke Vermisst, Passwort Vergessen'
      ),
      x: words('Hat Hunger, Schlaeft Noch, Kommt Gleich, Im Pyjama, War Es Nicht, Sucht Wlan, Ist Muede'),
    },
    patterns: ['{t} {f}', '{a} {n}', '{o}', '{t} {f}'],
    keywordPatterns: ['{k} {x}', '{t} {k}', '{k} Der {n}', 'Nicht {k}', '{k} Und {f}'],
  },
  gaming: {
    slots: {
      b: words('Pixel, Drachen, Quest, Loot, Kristall, Turbo, Arcade, Combo, Level'),
      e: words('ritter, magier, meister, held, wanderer, zwerg, pilot, sammler, koenig'),
      n: words('Ritter, Magier, Drache, Golem, Samurai, Held, Pirat, Waechter'),
      a: words('Kosmischer, Epischer, Digitaler, Mutiger, Magischer, Neuer'),
      o: words('Noch Eine Runde, Der Lag Wars, Endboss Mit Keks, Extra Leben, Geheimes Level, Doppelsprung, Druecke Start'),
      x: words('Zockt, Im Level, Spielt, Turbo, Mit Loot, Gegen Boss, Pixelheld'),
    },
    patterns: ['{b}~{e}', '{a} {n}', '{b}~{e}', '{o}'],
    keywordPatterns: ['{k} {x}', 'Endboss {k}', 'Pixel {k}', 'Turbo {k}', 'Spieler {k}', '{k} Und {n}'],
  },
  aesthetic: {
    slots: {
      b: words('Mond, Regen, Herbst, Nebel, Lavendel, Abend, Blueten, Sommer, Winter'),
      e: words('licht, lied, garten, wind, zeit, poesie, traum, briefe, tage'),
      f: words('Tinte, Tee, Leinen, Regen, Moos, Papier, Salz, Honig, Wolken, Kerzen'),
      o: words('Fast Schon Herbst, Briefe Im Regen, Leise Stunden, Zwischen Zeilen, Blaue Stunde, Irgendwo Im Mai, Tee Am Fenster'),
      x: words('Im Regen, Im Mai, Am Meer, Im Herbst, Am Abend, In Blau'),
    },
    patterns: ['{b}~{e}', '{f} Und {f}', '{o}'],
    keywordPatterns: ['{k} {x}', '{k} Und {f}', 'Briefe An {k}', 'Leise {k}'],
  },
  professional: {
    slots: {
      v: words('Schreibt, Gestaltet, Zeichnet, Plant, Baut, Codet, Textet'),
      h: words('Design, Digital, Media, Online, Werkstatt, Studio'),
      p: words('Hallo, Bei, Mit, Studio, Atelier, Buero, Team'),
      n: words('Nord, Kompass, Zeder, Papier, Leuchtturm, Prisma, Signal, Kontur'),
      c: words('Tinte, Code, Form, Farbe, Linie, Text, Raster, Skizze'),
    },
    patterns: ['Studio {n}', 'Buero {n}', '{c} Und {c}', '{n} {h}'],
    keywordPatterns: ['{k} {v}', '{p} {k}', '{k} {h}', '{kn}'],
  },
};
