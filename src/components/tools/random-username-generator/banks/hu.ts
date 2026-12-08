import { words, type WordBank } from '../types';

/** 匈牙利语：形容词在前、无性别变化；去掉变音符号 */
export const HU_BANK: WordBank = {
  cool: {
    slots: {
      a: words('Csendes, Vad, Gyors, Maganyos, Szabad, Fagyos, Ejfeli, Eszaki, Ezust, Titkos'),
      n: words('Farkas, Hollo, Sas, Roka, Hiuz, Parduc, Tigris, Vihar, Solyom, Jaguar, Meteor, Puma'),
      i: words('A Marson, Ejfelkor, Utkozben, Hajnalban, A Kodben, Orbitban'),
      o: words('Terkep Nelkul, Neon Az Esoben, Messze Innen, Halk Villam, Nulla Drama, Utolso Vonat, Felig A Marson'),
    },
    patterns: ['{a} {n}', '{n} {i}', '{o}', '{a} {n}'],
    keywordPatterns: ['{k} {i}', '{k} Es {n}', '{k} Bolygo', 'Projekt {k}', '{a} {k}', 'Csak {k}'],
  },
  cute: {
    slots: {
      a: words('Pici, Puha, Almos, Vidam, Edes, Boldog, Cuki'),
      n: words('Maci, Cica, Nyuszi, Panda, Koala, Pingvin, Mokus, Kiskacsa, Bari, Vidra'),
      b: words('Mezes, Fahejas, Vanilias, Malnas, Kekszes, Kakaos, Habos'),
      f: words('Mez, Fahej, Vanilia, Mochi, Malna, Keksz, Kakao, Felho, Kuglof, Karamell'),
      o: words('Ezer Oleles, Szundi Cicaval, Tea Macival, Cukorfelho, Csillagos Zokni, Napsutes Meg Suti'),
    },
    patterns: ['{a} {n}', '{b} {n}', '{f} Es {f}', '{o}'],
    keywordPatterns: ['{k} Es {f}', '{b} {k}', 'Szia {k}', '{a} {k}', '{k} Maci'],
  },
  funny: {
    slots: {
      f: words('Langos, Palacsinta, Brokkoli, Pogacsa, Nokedli, Karfiol, Csoki, Lekvar, Fank, Rantotta, Kifli'),
      t: words('Kapitany, Kiraly, Grof, Doktor, Professzor, Nindzsa, Ugynok, Baro, Kaloz'),
      n: words('Pingvin, Panda, Strucc, Borz, Lajhar, Galamb, Lama, Hod, Teve'),
      a: words('Udvarias, Almos, Elegans, Gyanus, Eltevedt, Morcos, Dramai'),
      o: words(
        'Meg Ot Perc, Megint Hetfo, Kerdezd A Macskat, Mindjart Jovok, Nev Hamarosan, Lemerult Az Aksi, A Macska Volt, Alvo Uzemmod, Elveszett Zokni, Hol A Kavem, Elfelejtett Jelszo'
      ),
      x: words('Meg Alszik, Mindjart Jon, Pizsamaban, Wifit Keres, Ehes, Elkesett, Nem O Volt'),
    },
    patterns: ['{f} {t}', '{a} {n}', '{o}'],
    keywordPatterns: ['{k} {x}', '{k} {t}', 'Nem {k} Volt', '{k} Es A {n}', '{a} {k}'],
  },
  gaming: {
    slots: {
      a: words('Pixel, Turbo, Legendas, Epikus, Digitalis, Retro, Kozmikus'),
      n: words('Lovag, Varazslo, Sarkany, Golem, Titan, Szamuraj, Ijasz, Harcos, Druida, Viking'),
      g: words('Lag, Loot, Combo, Quest, Pixel, Boss'),
      r: words('Kiraly, Mester, Bajnok, Vadasz'),
      o: words('Meg Egy Meccs, A Lag Volt, Titkos Palya, Utolso Boss, Plusz Elet, Nyomj Startot, Dupla Ugras'),
      x: words('Jatszik, Online, Szintet Lep, Turbo, Nyer, Meccsen'),
    },
    patterns: ['{a} {n}', '{g} {r}', '{o}'],
    keywordPatterns: ['{k} {x}', '{a} {k}', '{k} Lovag', '{k} Mester', 'Boss {k}'],
  },
  aesthetic: {
    slots: {
      a: words('Oszi, Halk, Kodos, Nyari, Tavaszi, Ezust, Barsony, Esti, Lassu'),
      n: words('Levelek, Dallam, Kert, Versek, Alom, Szirmok, Napok, Fenyek, Eso'),
      f: words('Tea, Len, Eso, Moha, Papir, Mez, Tinta, Hold, Felhok, Levendula'),
      o: words('Majdnem Osz, Sorok Kozott, Valahol Majusban, Lassu Reggelek, Levelek Esoben, Tea Az Ablaknal'),
      x: words('Esoben, Majusban, Osszel, Alkonyatkor, Holdfenyben'),
    },
    patterns: ['{a} {n}', '{f} Es {f}', '{o}'],
    keywordPatterns: ['{k} {x}', '{k} Es {f}', '{k} Versei', '{a} {k}'],
  },
  professional: {
    slots: {
      v: words('Tervez, Rajzol, Alkot, Tanit, Programoz, Fordit, Szerkeszt'),
      h: words('Studio, Design, Online, Media, Muhely, Projekt'),
      n: words('Iranytu, Cedrus, Papir, Prizma, Kontur, Horizont, Eszak'),
      c: words('Tinta, Kod, Forma, Szin, Vonal, Szoveg, Racs, Vazlat'),
    },
    patterns: ['{n} {h}', '{c} Es {c}', '{c} {h}'],
    keywordPatterns: ['{k} {v}', 'Itt {k}', 'Szia {k}', '{k} {h}', '{kn}'],
  },
};
