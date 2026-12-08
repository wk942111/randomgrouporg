import { words, type WordBank } from '../types';

/** 意大利语：阳性名词 + 阳性或不变形容词；避开有双关粗俗含义的食物和动物 */
export const IT_BANK: WordBank = {
  cool: {
    slots: {
      n: words('Lupo, Corvo, Falco, Tuono, Fulmine, Lampo, Vulcano, Giaguaro, Orso, Vento, Drago, Puma'),
      a: words('Notturno, Solare, Errante, Boreale, Selvaggio, Polare, Astrale, Urbano, Veloce, Lunare, Segreto'),
      m: words('Ghiaccio, Fuoco, Vetro, Neon, Luna, Mezzanotte, Ferro, Cristallo, Nebbia'),
      p: words('Sono, Pianeta, Progetto, Agente, Club, Solo'),
      o: words('Senza Bussola, Luci Al Neon, Strada Senza Fine, Eco Lontana, Zero Drammi, Fuori Orbita, Rotta A Nord'),
      i: words('Solare, Errante, Boreale, Astrale, Veloce, Lunare, Senza Mappa, Su Marte, In Orbita'),
    },
    patterns: ['{n} {a}', '{n} Di {m}', '{p} {n}', '{o}'],
    keywordPatterns: ['{k} {i}', '{k} Di {m}', '{p} {k}', '{k} E {n}'],
  },
  cute: {
    slots: {
      n: words('Orsetto, Gattino, Coniglietto, Pulcino, Panda, Koala, Riccio, Cucciolo, Pinguino, Agnellino'),
      a: words('Felice, Dolce, Tenero, Morbido, Coccoloso, Goloso, Allegro'),
      f: words('Miele, Cannella, Vaniglia, Biscotto, Nuvola, Caramella, Mochi, Fragola, Zucchero, Lampone, Cacao'),
      o: words('Nuvola Di Miele, Mille Abbracci, Nanna Coi Gatti, Dolce Pisolino, Sole E Biscotti, Latte E Cacao'),
    },
    patterns: ['{n} {a}', '{n} E {f}', '{f} E {f}', 'Ciao {f}', '{o}'],
    keywordPatterns: ['{k} E {f}', '{k} Di {f}', 'Ciao {k}', 'Dolce {k}', '{k} Felice', '{f} {k}'],
  },
  funny: {
    slots: {
      t: words('Capitan, Re, Conte, Dottor, Professor, Ninja, Agente, Baron, Pirata, Mago'),
      f: words('Raviolo, Lasagna, Carciofo, Pesto, Polenta, Broccolo, Grissino, Biscotto, Tortellino, Fusillo, Risotto'),
      n: words('Pinguino, Lama, Castoro, Panda, Riccio, Tricheco, Struzzo, Polpo, Bradipo'),
      a: words('Confuso, Distratto, Elegante, Dubbioso, Assonnato, Drammatico, Perso'),
      o: words(
        'Altri Cinque Minuti, Colpa Del Gatto, Chiedi Al Gatto, Ancora Lunedi, Torno Subito, Batteria Scarica, Nome In Arrivo, Troppo Sonno, Dove Ho Le Chiavi, Esperto Di Divani'
      ),
      x: words('Ha Sonno, Arriva, In Pigiama, Ha Fame, Dorme Ancora, In Ritardo, Non Trova Wifi'),
    },
    patterns: ['{t} {f}', '{n} {a}', '{o}'],
    keywordPatterns: ['{k} {x}', '{t} {k}', '{k} E Il {n}', 'Non Sono {k}', '{k} E {f}'],
  },
  gaming: {
    slots: {
      n: words('Mago, Drago, Cavaliere, Golem, Titano, Samurai, Arciere, Paladino, Ninja, Guerriero'),
      a: words('Pixel, Turbo, Leggendario, Arcade, Digitale, Epico, Supremo, Virtuale'),
      r: words('Re, Boss, Mago, Genio'),
      g: words('Lag, Pixel, Loot, Combo, Livello, Joystick, Dungeon'),
      o: words('Ancora Una Partita, Livello Segreto, Boss Finale, Vita Extra, Colpa Del Lag, Premi Start, Doppio Salto'),
      x: words('Gioca, Arcade, Pixel, Turbo, Digitale, In Partita, Sale Di Livello'),
    },
    patterns: ['{n} {a}', '{r} Del {g}', '{o}'],
    keywordPatterns: ['{k} {x}', 'Boss {k}', '{k} Del {g}', '{k} {n}'],
  },
  aesthetic: {
    slots: {
      n: words('Lettere, Pioggia, Luna, Fiori, Cielo, Petali, Nebbia, Sogni, Versi, Notti'),
      m: words('Carta, Seta, Lavanda, Maggio, Settembre, Velluto, Lino, Vetro, Giugno'),
      o: words('Quasi Autunno, Blu Di Sera, Tra Due Pagine, Sotto La Pioggia, Dove Nasce Il Mare, Mattine Lente, Pioggia E Versi'),
    },
    patterns: ['{n} Di {m}', '{n} E {n}', '{o}'],
    keywordPatterns: ['{k} E {n}', '{k} Di {m}', 'Lettere A {k}', 'Versi Di {k}', '{k} Tra I Fiori'],
  },
  professional: {
    slots: {
      v: words('Scrive, Disegna, Programma, Crea, Insegna, Progetta, Traduce'),
      h: words('Studio, Online, Lab, Web, Digital, Design'),
      p: words('Ciao, Sono, Studio, Team, Con, Firmato'),
      n: words('Bussola, Carta, Nord, Faro, Cedro, Prisma, Segnale, Orizzonte'),
      c: words('Inchiostro, Codice, Linea, Colore, Testo, Forma, Trama, Matita'),
    },
    patterns: ['Studio {n}', '{n} {h}', '{c} E {c}'],
    keywordPatterns: ['{k} {v}', '{p} {k}', '{k} {h}', '{kn}'],
  },
};
