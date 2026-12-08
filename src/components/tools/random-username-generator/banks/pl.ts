import { words, type WordBank } from '../types';

/** 波兰语：阳性形容词 + 阳性名词，或名词 + 第二格；去掉变音符号后仍能读懂 */
export const PL_BANK: WordBank = {
  cool: {
    slots: {
      a: words('Cichy, Dziki, Szybki, Nocny, Samotny, Polarny, Srebrny, Wolny, Odwazny'),
      n: words('Kruk, Lis, Wilk, Grom, Tygrys, Puma, Meteor, Wiatr, Jaguar, Wulkan, Ogar'),
      i: words('Z Gwiazd, Z Lasu, O Swicie, W Drodze, Na Marsie, Bez Mapy, We Mgle'),
      o: words('Bez Kompasu, Neon W Deszczu, Daleko Stad, Cichy Grom, Zero Dramy, Poza Orbita, Ostatni Pociag'),
    },
    patterns: ['{a} {n}', '{n} {i}', '{o}', 'Agent {n}'],
    keywordPatterns: ['{k} {i}', '{k} I {n}', 'Planeta {k}', 'Projekt {k}', 'Agent {k}', 'Tylko {k}'],
  },
  cute: {
    slots: {
      a: words('Maly, Puchaty, Senny, Wesoly, Slodki, Mily, Radosny'),
      n: words('Mis, Kotek, Krolik, Pingwin, Chomik, Borsuk, Kurczak, Zajac, Szczeniak'),
      f: words('Miod, Wanilia, Cynamon, Malina, Ciastko, Kakao, Beza, Mochi, Wisienka, Chmurka, Gofr, Karmel'),
      o: words('Tysiac Usciskow, Drzemka Z Kotem, Herbata Z Misiem, Skarpetki W Misie, Sloneczny Dzien, Chmurka Cukru'),
    },
    patterns: ['{a} {n}', '{f} I {f}', '{n} I {f}', '{o}'],
    keywordPatterns: ['{k} I {f}', '{k} Lubi Miod', '{f} {k}', 'Hej {k}', '{k} I {n}'],
  },
  funny: {
    slots: {
      t: words('Kapitan, Krol, Hrabia, Doktor, Profesor, Ninja, Agent, Baron, Pirat'),
      f: words('Pierog, Placek, Brokul, Kisiel, Twarog, Precel, Tost, Kompot, Gofr, Kalafior, Nalesnik, Makaron'),
      n: words('Pingwin, Strus, Borsuk, Flaming, Leniwiec, Golab, Wombat, Chomik'),
      a: words('Zmieszany, Grzeczny, Zaspany, Elegancki, Zagubiony, Dramatyczny'),
      o: words(
        'Jeszcze Chwila, Znowu Poniedzialek, Zapytaj Kota, Zaraz Wracam, Nazwa W Drodze, Bateria Pada, To Wina Kota, Tryb Drzemki, Kot Na Klawiszach, Gdzie Moja Kawa, Zgubione Skarpetki'
      ),
      x: words('Jeszcze Spi, Zaraz Wraca, W Pizamie, Szuka Wifi, Chce Kawy, Nie Wie, Jest W Drodze'),
    },
    patterns: ['{t} {f}', '{a} {n}', '{o}'],
    keywordPatterns: ['{k} {x}', '{t} {k}', 'To Nie {k}', '{k} I {f}', '{k} Kontra {f}'],
  },
  gaming: {
    slots: {
      a: words('Epicki, Legendarny, Szybki, Kosmiczny, Cyfrowy, Mityczny'),
      n: words('Rycerz, Mag, Smok, Golem, Tytan, Samuraj, Paladyn, Gracz, Wojownik, Druid'),
      r: words('Krol, Mistrz, Wladca, Lowca'),
      g: words('Lagow, Pikseli, Questow, Poziomow, Lootu, Bossow'),
      o: words('Jeszcze Runda, To Wina Lagow, Ukryty Poziom, Ostatni Boss, Dodatkowe Zycie, Wcisnij Start, Podwojny Skok'),
      x: words('Gra, Online, W Grze, Turbo, Z Lootem, Wbija Level, Wygrywa'),
    },
    patterns: ['{a} {n}', '{r} {g}', '{o}'],
    keywordPatterns: ['{k} {x}', 'Boss {k}', 'Pixel {k}', 'Turbo {k}', 'Gracz {k}', '{k} I {n}'],
  },
  aesthetic: {
    slots: {
      n: words('Listy, Kwiaty, Wiersze, Sny, Platki, Barwy, Szepty'),
      g: words('Jesieni, Wiosny, Maja, Nocy, Poranka, Lata, Lasu, Ksiezyca'),
      f: words('Herbata, Deszcz, Mech, Papier, Lawenda, Len, Miod, Ksiezyc, Mgla, Atrament'),
      o: words('Prawie Jesien, Listy W Deszczu, Miedzy Wierszami, Gdzies W Maju, Ciche Poranki, Blekit O Zmroku, Herbata O Swicie'),
      x: words('W Deszczu, W Maju, Nad Morzem, O Zmroku, We Mgle, Jesienia'),
    },
    patterns: ['{n} {g}', '{f} I {f}', '{o}'],
    keywordPatterns: ['{k} {x}', '{k} I {f}', '{k} Pisze Listy', 'Wiersze I {k}'],
  },
  professional: {
    slots: {
      v: words('Pisze, Projektuje, Koduje, Rysuje, Tworzy, Uczy, Planuje'),
      h: words('Design, Online, Media, Studio, Lab, Projekty'),
      p: words('Tu, Studio, Pracownia, Team, Hej'),
      n: words('Kompas, Cedr, Papier, Pryzmat, Kontur, Latarnia, Horyzont'),
      c: words('Tusz, Kod, Forma, Kolor, Linia, Tekst, Siatka, Szkic'),
    },
    patterns: ['Studio {n}', '{n} {h}', '{c} I {c}'],
    keywordPatterns: ['{k} {v}', '{p} {k}', '{k} {h}', '{kn}'],
  },
};
