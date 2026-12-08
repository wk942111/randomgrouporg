import { words, type WordBank } from '../types';

/** 日语：罗马字词 */
export const JA_BANK: WordBank = {
  cool: {
    slots: {
      a: words('Yoru, Kuro, Shiro, Gin, Ao, Kita, Mugen, Neon'),
      n: words('Kaze, Kitsune, Hayate, Arashi, Taka, Okami, Ryusei, Tora, Hayabusa, Karasu'),
      m: words('Uta, Michi, Tabi, Kioku, Hate, Hikari'),
      o: words('Chizu Nashi, Kita E Iku, Neon No Ame, Yoake Mae, Kasei Iki, Mayonaka Bin, Hoshi No Uragawa'),
      i: words('In Orbit, Kasei Iki, Yoake Mae, Kita E, No Tabi, No Michi'),
    },
    patterns: ['{a} {n}', '{n} No {m}', '{o}'],
    keywordPatterns: ['{k} {i}', '{a} {k}', '{k} No {m}', '{k} To {n}', 'Agent {k}'],
  },
  cute: {
    slots: {
      f: words('Mochi, Dango, Purin, Momo, Ichigo, Choco, Kinako, Daifuku, Ringo, Melon, Warabi'),
      n: words('Neko, Usagi, Kuma, Pengin, Risu, Hiyoko, Panda, Shiba, Hamu'),
      d: words('Mokomoko, Fuwafuwa, Mofumofu, Pokapoka, Kirakira, Nemuri'),
      o: words('Ohirune Biyori, Neko No Te, Amai Kumo, Oyatsu Jikan, Nikukyu Punch, Neko To Ohirune'),
    },
    patterns: ['{f} {n}', '{d} {n}', '{n} San', '{f} Chan', '{f} To {f}', '{o}'],
    keywordPatterns: ['{f} {k}', '{k} Chan', '{k} Nyan', '{k} To {f}', '{k} No Oyatsu', '{k} {n}'],
  },
  funny: {
    slots: {
      f: words('Onigiri, Takoyaki, Ramen, Tofu, Daikon, Udon, Edamame, Gyoza, Natto, Korokke'),
      t: words('Sensei, Hakase, Samurai, Ninja, Taishi, Daimyo, Kacho, Tantei'),
      o: words(
        'Ato Gofun, Mata Getsuyo, Neko No Shiwaza, Mada Nemui, Namae Mitei, Juden Kire, Okashi Daijin, Kutsushita Maigo, Futon No Naka, Ashita Yaru, Pass Wasureta, Nidone Meijin'
      ),
      x: words('Wa Nemui, Juden Kire, Futon Naka, Mada Neteru, Chikoku Chu, Ashita Yaru'),
    },
    patterns: ['{f} {t}', '{o}', '{f} {t}'],
    keywordPatterns: ['{k} {x}', '{k} {t}', '{k} Janai Yo', '{k} To {f}', 'Mata {k}'],
  },
  gaming: {
    slots: {
      a: words('Mugen, Saikyo, Hikari, Inazuma, Densetsu, Pixel, Turbo, Kage, Homura'),
      n: words('Samurai, Ronin, Ninja, Ryu, Kishi, Yusha, Kenshi, Shogun, Madoshi'),
      o: words('Ato Ikkai Dake, Lag No Sei, Kakushi Stage, Last Boss Mae, Level Age Chu, Nidan Jump, Fukkatsu Chu'),
      x: words('Sanjo, Fukkatsu, Level Up, No Boken, Turbo, Quest'),
    },
    patterns: ['{a} {n}', '{o}', '{a} No {n}'],
    keywordPatterns: ['{k} {x}', '{a} {k}', '{k} No {n}', 'Yusha {k}'],
  },
  aesthetic: {
    slots: {
      n: words('Ame, Tsuki, Hana, Kumo, Umi, Hoshi, Yuki, Haru, Sora, Asa, Aki'),
      m: words('Uta, Tegami, Niwa, Oto, Yume, Kaori, Shiori, Iro, Nikki'),
      o: words('Komorebi, Haru Machi, Yugure Sanpo, Aki No Kehai, Natsu No Owari, Madobe No Cha, Ameagari, Tsuki To Hon'),
    },
    patterns: ['{n} No {m}', '{n} To {n}', '{o}'],
    keywordPatterns: ['{k} No {m}', '{k} To {n}', '{n} {k}', '{n} No {k}'],
  },
  professional: {
    slots: {
      h: words('Works, Kobo, Design, Studio, Memo, Lab'),
      n: words('Sumi, Mado, Kita, Fude, Todai, Yohaku, Enpitsu, Kigi'),
      v: words('Desu, No Memo, No Techo, No Shigoto, Kaku, Design'),
    },
    patterns: ['{n} {h}', '{n} {h}'],
    keywordPatterns: ['{k} {v}', '{k} {h}', 'Hello {k}', '{kn}'],
  },
};
