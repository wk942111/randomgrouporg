import { words, type WordBank } from '../types';

/** 泰语：常见的拉丁字母转写（无声调），避开转写后会让人联想到粗话的音节 */
export const TH_BANK: WordBank = {
  cool: {
    slots: {
      n: words('Suea, Lom, Phayu, Dao, Inthri, Mangkon, Fai, Saifah, Fah'),
      a: words('Dam, Nuea, Ratri, Neon, Ngoen, Daeng, Itsara'),
      o: words('Pai Thang Nuea, Mai Mi Phaenthi, Saeng Neon, Rot Fai Thiao Sutthai, Reo Kwa Lom, Dao Angkhan'),
      i: words('Pai Dao Angkhan, Khon Nuea, Itsara, Neon, Ratri'),
    },
    patterns: ['{n} {a}', '{n} {a}', '{o}'],
    keywordPatterns: ['{k} {i}', 'Agent {k}', '{k} {a}', 'Dao {k}', 'Team {k}', '{k} Kap {n}'],
  },
  cute: {
    slots: {
      n: words('Maew, Kratai, Taohu, Chang, Kung, Phung, Panda, Pla, Moo'),
      f: words('Chayen, Mamuang, Mochi, Pudding, Khanom, Roti, Cocoa, Lukchup'),
      a: words('Noi, Yim, Song Saeng, Raroeng, Chai Di'),
      o: words('Kot Nueng Thi, Mek Waan, Maew Non Klangwan, Yim Wan La Khrang, Khanom Nai Krapao'),
    },
    patterns: ['Nong {n}', '{n} {f}', '{n} {a}', 'Nong {f}', '{o}'],
    keywordPatterns: ['Nong {k}', '{k} {f}', '{k} {a}', '{k} Kap {n}', 'Hello {k}'],
  },
  funny: {
    slots: {
      t: words('Kaptan, Achan, Ninja, Doctor, Nak Suep, Raja'),
      f: words('Somtam, Khaosoi, Padthai, Tomyum, Roti, Khaoniao, Luk Chin, Khai Dao, Taohu'),
      o: words(
        'Kho Non To, Wan Chan Ik Laew, Batt Mot Laew, Maew Phim Eng, Im Laew Non, Kin Kon Non, Luem Rahat, Thung Thao Hai, Phrung Ni Kho Dai, Yang Mai Tuen'
      ),
      x: words('Yang Mai Tuen, Batt Mot, Ha Wifi, Hio Khao, Ma Sai, Kho Non To'),
    },
    patterns: ['{t} {f}', '{o}', '{t} {f}'],
    keywordPatterns: ['{k} {x}', '{t} {k}', 'Mai Chai {k}', '{k} Kin {f}'],
  },
  gaming: {
    slots: {
      n: words('Nakrop, Phomot, Mangkon, Atsawin, Yak, Samurai, Ninja, Phoenix'),
      a: words('Pixel, Turbo, Tamnan, Saifah, Ngao, Arcade'),
      o: words('Ik Ta Diao, Net Krachak, Dan Lap, Boss Tua Sutthai, Kot Start, Kradot Song Chan, Koet Mai'),
      x: words('Up Level, Tamnan, Koet Mai, Turbo, Long Dan, Online'),
    },
    patterns: ['{n} {a}', '{o}', '{n} {a}'],
    keywordPatterns: ['{k} {x}', '{k} {a}', 'Boss {k}', 'Nakrop {k}'],
  },
  aesthetic: {
    slots: {
      n: words('Fon, Mek, Dao, Dokmai, Thale, Mok, Rung, Duean'),
      m: words('Yam Yen, Yam Chao, Rim Thale, Plai Fon, Ton Nao, Nai Suan'),
      o: words('Fah Lang Fon, Thang Rim Nam, Chan Chim Cha, Plai Fon Ton Nao, Wan Athit Cha Cha, Saeng Yam Yen'),
    },
    patterns: ['{n} {m}', '{n} {m}', '{o}'],
    keywordPatterns: ['{k} {m}', '{k} Kap {n}', '{n} Khong {k}', 'Thueng {k}'],
  },
  professional: {
    slots: {
      v: words('Khian, Ok Baep, Wat Rup, Khian Code, Son'),
      h: words('Studio, Design, Online, Works, Media, Lab'),
      n: words('Khemthit, Kradat, Nuea, Dinso, Saeng, Khopfa, Prapakhan'),
    },
    patterns: ['{n} {h}', '{n} {h}'],
    keywordPatterns: ['{k} {v}', 'Sawasdee {k}', '{k} {h}', 'By {k}', '{kn}'],
  },
};
