import { words, type WordBank } from '../types';

/** 阿拉伯语：拉丁字母转写，避开宗教用语和政治人物名 */
export const AR_BANK: WordBank = {
  cool: {
    slots: {
      n: words('Saqr, Layth, Barq, Raad, Najm, Shihab, Fahd, Nimr, Theeb, Rih'),
      m: words('Layl, Sahra, Shamal, Bahr, Fajr, Jabal, Samaa, Ufuq'),
      o: words('Bila Kharita, Nahw Al Shamal, Daw Al Neon, Akhir Qitar, Asraa Min Rih, Fi Al Madar, Sada Baeed'),
      i: words('Al Shamal, Al Layl, Al Sahra, Fi Al Marrikh, Bila Kharita'),
    },
    patterns: ['{n} Al {m}', '{o}', '{n} Al {m}'],
    keywordPatterns: ['{k} {i}', '{k} Wa {n}', 'Agent {k}', 'Kawkab {k}', 'Faqat {k}'],
  },
  cute: {
    slots: {
      n: words('Dubdub, Arnab, Batta, Asfour, Panda, Nahla, Farasha, Batriq'),
      f: words('Sukkar, Asal, Kunafa, Tamra, Vanilla, Karamel, Basbousa, Luqaimat, Cacao, Mochi'),
      o: words('Ghaymat Sukkar, Alf Hudn, Qitta Naima, Shams Wa Asal, Yawm Latif, Shay Wa Kaak'),
    },
    patterns: ['{n} {f}', '{f} Wa {f}', 'Marhaba {f}', '{o}'],
    keywordPatterns: ['{k} Wa {f}', '{f} {k}', 'Marhaba {k}', '{k} {n}', 'Hala {k}'],
  },
  funny: {
    slots: {
      t: words('Malik, Captain, Doctor, Ustadh, Ninja, Baron, Agent'),
      f: words('Falafel, Shawarma, Batata, Fattoush, Kabsa, Hummus, Basal, Fasoulia, Manaqeesh'),
      o: words(
        'Khams Daqayeq Bas, Isaal Al Qitta, Nasit Al Ism, Wayn Al Qahwa, Ana Mish Robot, Bukra Abda, Batariya Faregha, Jawrab Dayee, Nasit Al Password, Baad Al Shay'
      ),
      x: words('Baad Al Qahwa, Mish Hon, Bila Wifi, Fi Al Bijama, Baad Al Nawm'),
    },
    patterns: ['{t} Al {f}', '{t} {f}', '{o}'],
    keywordPatterns: ['{k} {x}', '{t} {k}', 'Mish {k}', '{k} Wa {f}', 'Wayn {k}'],
  },
  gaming: {
    slots: {
      n: words('Faris, Tinnin, Sahir, Batal, Rami, Samurai, Layth'),
      m: words('Arcade, Pixel, Zill, Barq, Ustura, Jalid, Combo'),
      o: words('Jawla Okhra, Marhala Sirriya, Akhir Boss, Sabab Al Lag, Hayat Idafiya, Qafza Muzdawaja, Idghat Start'),
      x: words('Turbo, Pixel, Al Ustura, Fi Al Jawla, Online'),
    },
    patterns: ['{n} Al {m}', '{o}', '{n} Al {m}'],
    keywordPatterns: ['{k} {x}', 'Boss {k}', 'Pixel {k}', 'Batal {k}', '{k} Al {n}'],
  },
  aesthetic: {
    slots: {
      n: words('Qamar, Ward, Matar, Ghaym, Hulm, Nada, Yasmin, Bahr, Rasael, Shams'),
      m: words('Masaa, Rabie, Kharif, Sabah, Shita, Shati'),
      o: words('Qahwa Wa Matar, Bayn Al Sutour, Hams Al Bahr, Sabah Hadi, Zill Al Qamar, Kitab Wa Shay, Awwal Al Kharif'),
    },
    patterns: ['{n} Wa {n}', '{n} Al {m}', '{o}'],
    keywordPatterns: ['{k} Wa {n}', 'Rasael {k}', '{n} {k}', 'Ila {k}'],
  },
  professional: {
    slots: {
      h: words('Studio, Design, Online, Media, Lab'),
      v: words('Tasmim, Kitaba, Barmaja, Rasm, Tarjama'),
      p: words('Ana, Marhaban, Maa, Studio, Bi Qalam'),
      n: words('Bawsala, Waraq, Shamal, Manara, Ufuq, Khatt, Qalam'),
      c: words('Hibr, Waraq, Khatt, Lawn, Shakl, Nass, Fikra'),
    },
    patterns: ['Studio {n}', '{n} {h}', '{c} Wa {c}'],
    keywordPatterns: ['{k} {v}', '{p} {k}', '{k} {h}', '{kn}'],
  },
};
