import { words, type WordBank } from '../types';
import { ZH_BANK } from './zh';

/** 繁体中文（台湾）：沿用拼音诗意词，换成当地的食物、说法和流行语 */
export const ZH_HANT_BANK: WordBank = {
  ...ZH_BANK,
  cute: {
    ...ZH_BANK.cute,
    slots: {
      ...ZH_BANK.cute.slots,
      f: words('Boba, Oolong, Mochi, Taro, Lanmei, Taozi, Bohe, Ningmeng, Douhua, Buding, Fengli'),
      o: words('Yiduo Xiaoyun, Boba Tuanzi, Maomao Yu, Taiyang Binggan, Mianhuatang, Jintian Ye Keai'),
    },
  },
  funny: {
    slots: {
      f: words('Boba, Luobo, Baozi, Fengli, Xiangcai, Huoguo, Danbing, Mantou, Tangyuan, Jipai'),
      t: words('Daxia, Jiaoshou, Chuanzhang, Dawang, Boshi, Zhentan, Ninja, Dashi'),
      o: words(
        'Moyu Dashi, Zaishui Wufen, Haoxiang Shuijiao, Boba Xuming, Meidian Le, Youshi Zhouyi, Mingzi Weiding, Zaoqi Shibai, Maomi Daide Zi, Wazi Bujian Le, Mima Wangle, Xiaye Chi Shenme'
      ),
      x: words('Meidian Le, Hao Kun, Zai Moyu, Chidao Le, Xiang Chifan, Bu Zaijia, Zhao Wifi'),
    },
    patterns: ZH_BANK.funny.patterns,
    keywordPatterns: ZH_BANK.funny.keywordPatterns,
  },
  gaming: {
    ...ZH_BANK.gaming,
    slots: {
      ...ZH_BANK.gaming.slots,
      o: words('Zailai Yichang, Doushi Lag De Cuo, Yincang Guanka, Paiwei Dashi, Zuihou Boss, Manxue Fuhuo, Erduan Tiao'),
      x: words('Dashen, Pa Paiwei, Fuhuo Le, Shangxian, Kai Chang, Chuanqi'),
    },
  },
};
