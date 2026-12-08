import { words, type WordBank } from '../types';

/** 简体中文：拼音词（以词为单位大写），部分搭配英文 */
export const ZH_BANK: WordBank = {
  cool: {
    slots: {
      b: words('Ye, Han, Xuan, Qing, Ling, Yun, Lin, Bei'),
      e: words('feng, ying, yue, chen, zhou, hai, shan, lan'),
      n: words('Feng, Lang, Ying, Long, Yun, Lei, Xing, Lu'),
      a: words('Neon, Silent, Midnight, Lunar, Polar, Solo'),
      o: words('Beifeng Guojing, Yizhi Xiangbei, Yeli Youguang, Huoxing Laike, Budai Ditu, Zhuiguang Zhe, Xingchen Dahai'),
      i: words('Zai Huoxing, Zhuiguang, Yexing Zhe, Xiang Bei, Buxiu'),
    },
    patterns: ['{b}~{e}', '{a} {n}', '{o}', '{b}~{e} {n}'],
    keywordPatterns: ['{k} {i}', '{a} {k}', 'Dai Hao {k}', '{k} Xingqiu', '{b}~{e} {k}'],
  },
  cute: {
    slots: {
      f: words('Naicha, Mochi, Lanmei, Taozi, Bohe, Ningmeng, Douhua, Xueli, Yutou, Buding'),
      n: words('Miao, Tu, Xiong, Tuanzi, Yaya, Xiaoxiong, Haita, Songshu, Panda'),
      d: words('Doudou, Mianmian, Tangtang, Guoguo, Tuantuan, Lele, Taotao, Nuonuo, Miaomiao, Yuanyuan'),
      o: words('Yiduo Xiaoyun, Tangguo Yun, Maomao Yu, Taiyang Binggan, Mianhua Wan, Jintian Ye Keai'),
    },
    patterns: ['{f} {n}', 'Xiao {f}', '{d}', 'Xiao {n}', '{f} {d}', '{o}'],
    keywordPatterns: ['{f} {k}', 'Xiao {k}', '{k} {n}', '{k} Tuanzi', 'Hello {k}', '{k} Chi {f}'],
  },
  funny: {
    slots: {
      f: words('Jianbing, Luobo, Baozi, Tudou, Xiangcai, Huoguo, Fanqie, Mantou, Jiaozi, Boluo'),
      t: words('Daxia, Jiaoshou, Chuanzhang, Dawang, Boshi, Zhentan, Ninja, Dashi'),
      o: words(
        'Moyu Dashi, Zaishui Wufen, Wo Bukun, Naicha Xuming, Meidian Le, Youshi Zhouyi, Mingzi Daiding, Zaoqi Shibai, Mao Da De Zi, Wazi Qunale, Mima Wangle, Ganfan Diyi'
      ),
      x: words('Meidian Le, Hen Kun, Zai Moyu, Chidao Le, Xiang Chifan, Bu Zaijia, Zhao Wifi'),
    },
    patterns: ['{f} {t}', '{o}', '{f} {t}'],
    keywordPatterns: ['{k} {x}', '{k} {t}', 'Bushi {k}', '{k} Ai {f}', 'Jiaoxing {k}'],
  },
  gaming: {
    slots: {
      a: words('Shandian, Xiangsu, Chaoji, Jisu, Chuanqi, Anying, Pixel, Turbo'),
      n: words('Jianke, Xiake, Fashi, Sheshou, Wushi, Qishi, Yinglong, Qilin, Gaoshou'),
      o: words('Zailai Yiju, Wangka Beiguo, Yincang Guanqia, Shangfen Dashi, Zuihou Boss, Manxue Fuhuo, Liantiao Gaoshou'),
      x: words('Dashen, Shangfen, Fuhuo Le, Zaixian, Kai Ju, Chuanqi'),
    },
    patterns: ['{a} {n}', '{o}', '{a} {n}'],
    keywordPatterns: ['{k} {x}', '{a} {k}', '{k} {n}', 'Boss {k}'],
  },
  aesthetic: {
    slots: {
      n: words('Qingfeng, Mingyue, Xingchen, Yunhai, Shanlan, Xiyu, Wanxia, Luohua, Nanfeng, Chuxue, Yuguang, Songyan'),
      o: words('Nanfeng Zhiyi, Xingye Laixin, Shanhai Rumeng, Luori Feiche, Yuhou Chuqing, Baicha Qinghuan, Jiuyue De Xin'),
      x: words('Laixin, Zai Yuzhong, Yu Hua, Yu Nanfeng, De Xiatian, Zhi Ge'),
    },
    patterns: ['{n}', '{n} {n}', '{n} Yu {n}', '{o}'],
    keywordPatterns: ['{k} {x}', '{n} {k}', 'Zhi {k}', '{k} Yu {n}'],
  },
  professional: {
    slots: {
      h: words('Studio, Sheji, Biji, Gongfang, Design, Lab'),
      v: words('Xiezuo, Sheji, Biji, Xie Daima, Huahua, Gongzuoshi'),
      n: words('Beichen, Yuanshan, Moxiang, Qingzhi, Dengta, Jiangxin, Zhinan'),
    },
    patterns: ['{n} {h}', '{n} {h}'],
    keywordPatterns: ['{k} {v}', 'Woshi {k}', 'Hello {k}', '{k} {h}', '{kn}'],
  },
};
