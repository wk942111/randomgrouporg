import { words, type WordBank } from '../types';

/** 法语：阳性名词 + 阳性形容词；“de” 后只接辅音开头的词，避免省音 */
export const FR_BANK: WordBank = {
  cool: {
    slots: {
      n: words('Loup, Corbeau, Eclair, Tonnerre, Tigre, Renard, Lynx, Orage, Jaguar, Puma, Volcan, Vent'),
      a: words('Nocturne, Solaire, Sauvage, Polaire, Astral, Errant, Urbain, Boreal, Lunaire, Secret, Furtif'),
      m: words('Givre, Brume, Cristal, Neon, Fer, Minuit, Velours, Nuit, Feu'),
      p: words('Mode, Club, Projet, Planete, Agent, Juste'),
      o: words('Sans Boussole, Lueur De Neon, Route Sans Carte, Echo Lointain, Zero Drame, Hors Orbite, Plein Nord'),
      i: words('Nocturne, Solaire, Polaire, Lunaire, Sauvage, Sans Carte, Sur Mars, En Orbite, Plein Nord'),
    },
    patterns: ['{n} {a}', '{n} De {m}', '{p} {n}', '{o}'],
    keywordPatterns: ['{k} {i}', '{k} De {m}', '{p} {k}', '{k} Et {n}'],
  },
  cute: {
    slots: {
      n: words('Panda, Chaton, Lapin, Ourson, Koala, Poussin, Herisson, Lutin, Pingouin, Canard'),
      f: words('Miel, Vanille, Praline, Cannelle, Caramel, Cerise, Guimauve, Biscuit, Myrtille, Framboise, Mochi, Nuage'),
      o: words('Nuage De Sucre, Mille Calins, Sieste Au Soleil, Douce Sieste, Chocolat Chaud, The Et Biscuits'),
    },
    patterns: ['Petit {n}', '{n} {f}', '{f} Et {f}', 'Coucou {f}', '{o}'],
    keywordPatterns: ['{k} Et {f}', '{k} {f}', 'Coucou {k}', 'Hello {k}', '{f} {k}'],
  },
  funny: {
    slots: {
      t: words('Capitaine, Roi, Comte, Docteur, Professeur, Ninja, Agent, Baron, Pirate, Monsieur'),
      f: words('Croissant, Raclette, Fromage, Brocoli, Tartine, Biscotte, Radis, Crepe, Gaufre, Camembert, Cornichon'),
      n: words('Pingouin, Lama, Castor, Panda, Canard, Morse, Herisson, Flamant, Hibou'),
      a: words('Confus, Dramatique, Distrait, Elegant, Bougon, Suspect, Perdu'),
      o: words(
        'Cinq Minutes Encore, Mode Sieste, Pas Avant Midi, Encore Un Cafe, Encore Lundi, Plus De Batterie, Demande Au Chat, Pseudo En Cours, Chat Sur Clavier, Je Reviens Vite, Mauvais Onglet, Perdu Mes Cles'
      ),
      x: words('Fait La Sieste, A Sommeil, Arrive, En Pyjama, A Faim, Sans Reveil, Dort Encore'),
    },
    patterns: ['{t} {f}', '{n} {a}', '{o}'],
    keywordPatterns: ['{k} {x}', '{t} {k}', '{k} Le {n}', 'Pas {k}', '{k} Et {f}'],
  },
  gaming: {
    slots: {
      n: words('Mage, Dragon, Chevalier, Golem, Titan, Phenix, Archer, Samurai, Paladin, Ninja, Viking'),
      a: words('Pixel, Turbo, Legendaire, Arcade, Virtuel, Epique, Retro, Supreme'),
      r: words('Roi, Chef, Pro, Mage'),
      g: words('Lag, Loot, Combo, Pixel, Donjon, Boss, Clavier'),
      o: words('Encore Une Partie, Niveau Secret, Boss Final, Vie Bonus, Faute Du Lag, Quete Annexe, Double Saut'),
      x: words('Joue, Arcade, Epique, Pixel, Turbo, En Partie, Legendaire'),
    },
    patterns: ['{n} {a}', '{r} Du {g}', '{o}'],
    keywordPatterns: ['{k} {x}', 'Boss {k}', '{k} Du {g}', '{k} {n}'],
  },
  aesthetic: {
    slots: {
      n: words('Lettres, Lune, Pluie, Fleurs, Ciel, Brume, Reves, Nuits, Poemes, Matins'),
      m: words('Papier, Velours, Soie, Lavande, Mai, Septembre, Juin, Satin, Lin, Novembre'),
      o: words('Presque Novembre, Matins Doux, Entre Deux Pages, Sous La Pluie, Bleu Minuit, Un Soir De Mai, The Au Jasmin'),
    },
    patterns: ['{n} De {m}', '{n} Et {n}', '{o}'],
    keywordPatterns: ['{k} Et {n}', '{k} En {m}', 'Lettres A {k}', '{k} De {m}', 'Jardin De {k}'],
  },
  professional: {
    slots: {
      v: words('Ecrit, Dessine, Code, Enseigne, Redige, Traduit, Cree'),
      h: words('Studio, Digital, Conseil, Atelier, Web, Lab'),
      p: words('Bonjour, Par, Avec, Studio, Atelier, Equipe'),
      n: words('Boussole, Papier, Nord, Phare, Cedre, Prisme, Signal, Horizon'),
      c: words('Encre, Code, Trame, Ligne, Texte, Couleur, Forme, Crayon'),
    },
    patterns: ['Atelier {n}', 'Studio {n}', '{c} Et {c}', '{n} Digital'],
    keywordPatterns: ['{k} {v}', '{p} {k}', '{k} {h}', '{kn}'],
  },
};
