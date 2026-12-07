import type { RawNameData } from '../types';

/** 中文姓名（姓在前）；写作“简体/繁体=拼音”，简繁相同的只写一次 */
const data: RawNameData = {
  female: `
    秀英=Xiuying, 敏=Min, 静/靜=Jing, 丽/麗=Li, 艳/艷=Yan, 娟=Juan, 芳=Fang, 娜=Na, 秀兰/秀蘭=Xiulan, 桂英=Guiying,
    婷婷=Tingting, 雪梅=Xuemei, 玉兰/玉蘭=Yulan, 红梅/紅梅=Hongmei, 晓燕/曉燕=Xiaoyan, 丽华/麗華=Lihua, 美玲=Meiling,
    雅婷=Yating, 怡君=Yijun, 淑芬=Shufen, 淑珍=Shuzhen, 梓涵=Zihan, 欣怡=Xinyi, 诗涵/詩涵=Shihan, 雨桐=Yutong,
    佳怡=Jiayi, 思雨=Siyu, 可欣=Kexin, 梦瑶/夢瑤=Mengyao, 雨欣=Yuxin, 若曦=Ruoxi, 语嫣/語嫣=Yuyan, 慧敏=Huimin,
    晓梅/曉梅=Xiaomei, 海燕=Haiyan, 倩=Qian, 雪=Xue, 颖/穎=Ying, 琳=Lin, 玲=Ling, 慧=Hui, 佩珊=Peishan, 惠君=Huijun,
    美惠=Meihui, 嘉欣=Jiaxin, 静怡/靜怡=Jingyi, 雅雯=Yawen, 安琪=Anqi, 诗雨/詩雨=Shiyu, 蓉=Rong, 薇=Wei, 佳慧=Jiahui,
    雅芳=Yafang, 晓彤/曉彤=Xiaotong, 春梅=Chunmei, 凤英/鳳英=Fengying
  `,
  male: `
    伟/偉=Wei, 强/強=Qiang, 磊=Lei, 军/軍=Jun, 勇=Yong, 杰/傑=Jie, 涛/濤=Tao, 超=Chao, 明=Ming, 刚/剛=Gang, 辉/輝=Hui,
    鹏/鵬=Peng, 飞/飛=Fei, 波=Bo, 斌=Bin, 宇=Yu, 浩=Hao, 凯/凱=Kai, 建国/建國=Jianguo, 建军/建軍=Jianjun,
    建华/建華=Jianhua, 志强/志強=Zhiqiang, 志明=Zhiming, 志伟/志偉=Zhiwei, 国强/國強=Guoqiang, 文杰/文傑=Wenjie,
    俊杰/俊傑=Junjie, 浩然=Haoran, 子轩/子軒=Zixuan, 宇轩/宇軒=Yuxuan, 浩宇=Haoyu, 博文=Bowen, 天佑=Tianyou, 家豪=Jiahao,
    冠宇=Guanyu, 承翰=Chenghan, 宗翰=Zonghan, 俊宏=Junhong, 建宏=Jianhong, 明轩/明軒=Mingxuan, 嘉伟/嘉偉=Jiawei,
    伟杰/偉傑=Weijie, 永强/永強=Yongqiang, 海涛/海濤=Haitao, 晓东/曉東=Xiaodong, 文博=Wenbo, 思远/思遠=Siyuan, 天宇=Tianyu,
    一鸣/一鳴=Yiming, 睿=Rui, 旭=Xu, 振华/振華=Zhenhua, 德明=Deming, 志豪=Zhihao, 子墨=Zimo
  `,
  surnames: `
    王=Wang, 李=Li, 张/張=Zhang, 刘/劉=Liu, 陈/陳=Chen, 杨/楊=Yang, 黄/黃=Huang, 赵/趙=Zhao, 吴/吳=Wu, 周=Zhou, 徐=Xu,
    孙/孫=Sun, 马/馬=Ma, 朱=Zhu, 胡=Hu, 郭=Guo, 何=He, 林=Lin, 高=Gao, 罗/羅=Luo, 郑/鄭=Zheng, 梁=Liang, 谢/謝=Xie,
    宋=Song, 唐=Tang, 许/許=Xu, 邓/鄧=Deng, 冯/馮=Feng, 韩/韓=Han, 曹=Cao, 曾=Zeng, 彭=Peng, 萧/蕭=Xiao, 蔡=Cai,
    潘=Pan, 田=Tian, 董=Dong, 袁=Yuan, 于=Yu, 余=Yu, 叶/葉=Ye, 蒋/蔣=Jiang, 杜=Du, 苏/蘇=Su, 魏=Wei, 程=Cheng,
    吕/呂=Lü, 丁=Ding, 沈=Shen, 任=Ren, 姚=Yao, 卢/盧=Lu, 傅=Fu, 钟/鍾=Zhong, 姜=Jiang, 崔=Cui, 谭/譚=Tan, 廖=Liao,
    范=Fan, 汪=Wang, 陆/陸=Lu, 金=Jin, 石=Shi, 戴=Dai, 贾/賈=Jia, 韦/韋=Wei, 夏=Xia, 邱=Qiu, 方=Fang, 侯=Hou,
    邹/鄒=Zou, 熊=Xiong, 孟=Meng, 秦=Qin, 白=Bai, 江=Jiang, 阎/閻=Yan, 薛=Xue, 尹=Yin, 段=Duan, 雷=Lei, 黎=Li,
    史=Shi, 龙/龍=Long, 贺/賀=He, 顾/顧=Gu, 毛=Mao, 郝=Hao, 龚/龔=Gong, 邵=Shao, 万/萬=Wan, 钱/錢=Qian, 欧阳/歐陽=Ouyang
  `,
};

export default data;
