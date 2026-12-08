import { words, type WordBank } from '../types';

/** 瑞典语：å/ä/ö 写成 a/o，只收去掉后不会变义的词；避开英语读者会误解的词（如 slut） */
export const SV_BANK: WordBank = {
  cool: {
    slots: {
      a: words('Tyst, Vild, Snabb, Ensam, Modig, Fri, Skygg, Iskall'),
      n: words('Falk, Korp, Komet, Storm, Tiger, Panter, Blixt, Uggla, Vind, Puma'),
      b: words('Natt, Storm, Silver, Norr, Polar, Is, Neon, Komet'),
      e: words('falk, ljus, korp, vind, sken, flykt, eko, gnista'),
      o: words('Utan Kompass, Neon I Regnet, Norr Om Allt, Stilla Storm, Noll Drama, Sista Taget Norr, Halvt Till Mars'),
      i: words('Pa Mars, Vid Midnatt, Utan Karta, I Dimman, Norrut, I Omloppsbana'),
    },
    patterns: ['{a} {n}', '{b}~{e}', '{o}', '{b}~{e}'],
    keywordPatterns: ['{k} {i}', '{k} Och {n}', 'Planet {k}', 'Projekt {k}', 'Agent {k}', 'Bara {k}'],
  },
  cute: {
    slots: {
      a: words('Liten, Glad, Mjuk, Busig, Mysig, Gullig'),
      n: words('Igelkott, Panda, Utter, Koala, Kanin, Nalle, Pingvin, Hamster, Alpacka'),
      f: words('Honung, Kanel, Vanilj, Kakao, Moln, Socker, Mochi, Hallon, Karamell, Saffran'),
      o: words('Tusen Kramar, Tupplur Med Katt, Te Med Nalle, Strumpor Med Moln, Kanel Och Kramar, Mysdag'),
    },
    patterns: ['{a} {n}', '{f} Och {f}', 'Hej {f}', '{o}', '{n} Och {f}'],
    keywordPatterns: ['{k} Och {f}', 'Hej {k}', '{f} {k}', 'Lilla {k}', '{k} Gillar {f}'],
  },
  funny: {
    slots: {
      t: words('Kapten, Kung, Greve, Doktor, Professor, Ninja, Agent, Baron, Pirat'),
      f: words('Kanelbulle, Potatis, Pannkaka, Broccoli, Rabarber, Ost, Makaron, Havregryn, Semla, Gurka'),
      n: words('Pingvin, Panda, Alpacka, Uggla, Struts, Papegoja, Hamster, Igelkott'),
      a: words('Dramatisk, Artig, Elegant, Vilsen, Sovande, Bortkommen'),
      o: words(
        'Fem Minuter Till, Igen En Tisdag, Katten Skrev Det, Strax Tillbaka, Namn Kommer Snart, Nastan Urladdad, Tappade Strumpan, En Fika Till, Kallt Kaffe Igen, Kolla Med Katten'
      ),
      x: words('Sover Nog, Kommer Snart, I Pyjamas, Vill Ha Fika, Var Inte Jag, Letar Wifi'),
    },
    patterns: ['{t} {f}', '{a} {n}', '{o}'],
    keywordPatterns: ['{k} {x}', '{t} {k}', 'Inte {k}', '{k} Och {f}', 'Kolla Med {k}'],
  },
  gaming: {
    slots: {
      b: words('Pixel, Drak, Quest, Loot, Kristall, Turbo, Arkad, Combo'),
      e: words('riddare, magiker, vandrare, kung, pilot, samlare, spelare'),
      n: words('Riddare, Magiker, Drake, Golem, Samuraj, Pirat, Viking, Pilot'),
      a: words('Kosmisk, Episk, Digital, Modig, Magisk, Mystisk'),
      o: words('En Runda Till, Skyll Pa Laggen, Extra Liv, Hemlig Bana, Tryck Start, Dubbelhopp, Paus Finns Inte'),
      x: words('Spelar, Levlar Upp, Turbo, Med Loot, I Spelet, Vinner Igen'),
    },
    patterns: ['{b}~{e}', '{a} {n}', '{b}~{e}', '{o}'],
    keywordPatterns: ['{k} {x}', 'Pixel {k}', 'Turbo {k}', 'Spelare {k}', 'Boss {k}', '{k} Och {n}'],
  },
  aesthetic: {
    slots: {
      b: words('Regn, Lavendel, Sommar, Vinter, April, Oktober, Midnatts, Skogs'),
      e: words('ljus, visa, vind, dagar, brev, rosor, dagbok, poesi'),
      f: words('Te, Linne, Regn, Mossa, Papper, Salt, Honung, Moln, Blad, Penna'),
      o: words('Snart September, Brev I Regnet, Mellan Raderna, Stilla Morgon, Te Vid Fonstret, Dikter I April, Regn Och Linne'),
      x: words('I Regnet, I April, Vid Havet, I September, I Skogen'),
    },
    patterns: ['{b}~{e}', '{f} Och {f}', '{o}'],
    keywordPatterns: ['{k} {x}', '{k} Och {f}', 'Brev Till {k}', 'Stilla {k}'],
  },
  professional: {
    slots: {
      v: words('Skriver, Ritar, Kodar, Skapar, Bygger, Designar, Planerar'),
      h: words('Design, Digital, Media, Online, Studio, Text'),
      p: words('Hej, Av, Med, Studio, Team, Hos'),
      n: words('Norr, Kompass, Ceder, Papper, Fyr, Prisma, Signal, Horisont'),
      c: words('Kod, Form, Linje, Text, Papper, Skiss, Penna, Raster'),
    },
    patterns: ['Studio {n}', '{n} {h}', '{c} Och {c}'],
    keywordPatterns: ['{k} {v}', '{p} {k}', '{k} {h}', '{kn}'],
  },
};
