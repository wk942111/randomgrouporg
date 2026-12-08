import { words, type WordBank } from '../types';

/** 韩语：罗马字词 */
export const KO_BANK: WordBank = {
  cool: {
    slots: {
      a: words('Geomeun, Eunbit, Pureun, Neon, Bam, Saebyeok, Solo'),
      n: words('Baram, Neukdae, Horangi, Byeol, Yong, Geurimja, Haneul, Pyobeom, Hyeseong'),
      m: words('Gil, Sori, Norae, Cheoreom, Neomeo'),
      o: words('Jido Eopsi, Bukjjok Euro, Bam Haneul, Hwaseong Haeng, Makcha Tago, Neon Bit Bam, Baram Boda Ppareun'),
      i: words('Hwaseong Haeng, Jido Eopsi, In Orbit, Bam Haneul, Cheoreom'),
    },
    patterns: ['{a} {n}', '{n} {m}', '{o}'],
    keywordPatterns: ['{k} {i}', '{a} {k}', 'Agent {k}', '{k} Haengseong', 'Project {k}'],
  },
  cute: {
    slots: {
      f: words('Mandu, Dubu, Podo, Injeolmi, Hotteok, Gamja, Bori, Jelly, Ttalgi, Yuja, Mochi, Hobak'),
      n: words('Gom, Tokki, Goyangi, Gangaji, Ori, Panda, Haedal, Byeongari'),
      d: words('Mallang, Banjjak, Pogeun, Mongsil, Bokseul, Kkomul'),
      o: words('Gureum Sseom, Natjam Sigan, Goyangi Bal, Haetsal Cookie, Podong Podong, Dalkom Haru'),
    },
    patterns: ['{f} {n}', '{d} {n}', '{d} {f}', '{o}'],
    keywordPatterns: ['{f} {k}', '{d} {k}', '{k} {n}', 'Hello {k}', '{k} Jelly'],
  },
  funny: {
    slots: {
      f: words('Gamja, Mandu, Ramyeon, Kimbap, Hotteok, Dubu, Eomuk, Kimchi, Goguma, Hobak'),
      t: words('Baksa, Daejang, Seonsaeng, Tamjeong, Ninja, Wang, Hoejang, Seonjang'),
      o: words(
        'Obun Man Deo, Tto Woryoil, Goyangi Jjit, Baeteori Eopseum, Ireum Mijeong, Naeil Halge, Yangmal Siljong, Ajik Jollyeo, Bibeon Kkameogeum, Ibul Sok, Ganshik Damdang'
      ),
      x: words('Janeun Jung, Jigak Jung, Ajik Jollyeo, Naeil Halge, Wifi Chatneun'),
    },
    patterns: ['{f} {t}', '{o}', '{f} {t}'],
    keywordPatterns: ['{k} {x}', '{k} {t}', '{k} Anim', 'Tto {k}', '{f} {k}'],
  },
  gaming: {
    slots: {
      a: words('Pixel, Beongae, Jeonseol, Muhan, Choego, Turbo, Geurimja'),
      n: words('Gisa, Mabeopsa, Yongsa, Geomsa, Gungsu, Jangsu, Samurai, Dosa'),
      o: words('Han Pan Deo, Lag Tasiya, Sumeun Stage, Majimak Boss, Mana Bujok, Level Up Jung, Idan Jump'),
      x: words('Level Up, Jeonseol, Chuljeon, Buhwal, Turbo, Gisa'),
    },
    patterns: ['{a} {n}', '{o}', '{a} {n}'],
    keywordPatterns: ['{k} {x}', '{a} {k}', '{k} {n}', 'Boss {k}'],
  },
  aesthetic: {
    slots: {
      n: words('Bada, Byeol, Dal, Gaeul, Haneul, Kkot, Gureum, Noeul, Saebyeok, Yeoreum'),
      m: words('Bam, Sanchaek, Norae, Pyeonji, Jeongwon, Iyagi, Sori, Hyanggi'),
      o: words('Cheot Nun, Neujeun Ohu, Gaeul Kkeut, Yeoreum Bi, Dalbit Seojae, Bi On Dwi, Neurin Achim, Changga Jari'),
    },
    patterns: ['{n} {m}', '{n} {m}', '{o}'],
    keywordPatterns: ['{k} {m}', '{n} {k}', '{k} Ui {n}', '{k} Ege'],
  },
  professional: {
    slots: {
      h: words('Studio, Gongbang, Girok, Design, Lab, Works'),
      n: words('Namu, Jongi, Yeobaek, Deungdae, Changmun, Yeonpil, Nachimban'),
      v: words('Studio, Girok, Iyagi, Design, Gongbang, Jageop, Works, Lab, Media, Online'),
    },
    patterns: ['{n} {h}', '{n} {h}'],
    keywordPatterns: ['{k} {v}', 'Hello {k}', 'By {k}', 'Team {k}', '{kn}'],
  },
};
