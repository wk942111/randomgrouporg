import { words, type WordBank } from '../types';

/** 越南语：去掉声调，修饰语在后；避开去掉声调后会变成粗话的音节 */
export const VI_BANK: WordBank = {
  cool: {
    slots: {
      n: words('Soi, Gio, Bao, Sam, Dai Bang, Rong, Sao, Bong Dem, Sao Bang, Lua'),
      a: words('Bac, Xanh, Tu Do, Phuong Bac, Lang Le, Hoang Da, Khong Ten, Nua Dem, Xa Xoi'),
      i: words('Tu Do, Khong Ten, Nua Dem, Tren Sao Hoa, Phieu Luu, Lang Le'),
      o: words('Di Ve Phia Bac, Khong Can Ban Do, Dem Neon, Chuyen Tau Cuoi, Ngoai Quy Dao, Nhanh Hon Gio'),
    },
    patterns: ['{n} {a}', '{n} {a}', '{o}'],
    keywordPatterns: ['{k} {i}', '{k} Va {n}', 'Biet Doi {k}', 'Sao {k}', 'Chi La {k}'],
  },
  cute: {
    slots: {
      n: words('Meo, Gau, Tho, Vit Con, Cun, Nhim, Panda, Heo Con, Soc'),
      a: words('Nho, Vui Ve, Mo Mong, Ham An, Hay Cuoi, Tron Xoe, Ngoan'),
      f: words('Tra Sua, Banh Bao, Keo Bong, Mochi, Pudding, Banh Gao, Dau Tay, Keo Deo, Kem'),
      o: words('Mot Ngan Cai Om, Meo Om Goi, May Keo Bong, Nang Va Banh, Gau Uong Tra'),
    },
    patterns: ['{n} {a}', '{n} {f}', 'Be {f}', '{o}'],
    keywordPatterns: ['{k} {f}', 'Be {k}', '{k} {a}', '{k} Va {n}', 'Hello {k}'],
  },
  funny: {
    slots: {
      t: words('Vua, Giao Su, Bac Si, Ninja, Tham Tu, Thuyen Truong, Tien Si'),
      f: words('Mi Tom, Banh Mi, Pho, Khoai Tay, Bap Cai, Trung Ran, Dua Hau, Ca Phe, Tra Da, Xoi'),
      n: words('Vit, Lac Da, Da Dieu, Panda, Canh Cut, Heo, Meo'),
      a: words('Boi Roi, Lich Su, Di Lac, Mo Mang, Sang Chanh, Hay Quen'),
      o: words(
        'Nam Phut Nua, Lai Thu Hai, Hoi Con Meo, Sap Het Pin, Quen Mat Khau, Chua Nghi Ra Ten, Them Ly Tra Sua, Meo Go Phim, Mat Mot Chiec Tat, Giao Su Luoi'
      ),
      x: words('Het Pin, Dang Doi Bung, Hay Quen, Di Lac, Tim Wifi, Chua Day, Den Muon'),
    },
    patterns: ['{t} {f}', '{n} {a}', '{o}'],
    keywordPatterns: ['{k} {x}', '{t} {k}', 'Khong Phai {k}', '{k} Va {f}', 'Hoi {k}'],
  },
  gaming: {
    slots: {
      n: words('Hiep Si, Phu Thuy, Rong, Chien Binh, Xa Thu, Samurai, Phap Su, Cao Thu'),
      a: words('Pixel, Turbo, Huyen Thoai, Sam Set, Anh Sang, Bong Dem, Bac'),
      g: words('Combo, Leo Rank, Loot, Phim Co, Pixel, Boss'),
      o: words('Them Van Nua, Tai Mang Lag, Trum Cuoi, Man An, Bam Start, Nhay Hai Lan, Hoi Sinh'),
      x: words('Leo Rank, Vao Tran, Pixel, Turbo, Hoi Sinh, Huyen Thoai'),
    },
    patterns: ['{n} {a}', 'Vua {g}', '{o}'],
    keywordPatterns: ['{k} {x}', 'Cao Thu {k}', 'Trum {k}', '{k} Pro', 'Vua {k}', '{k} Va {n}'],
  },
  aesthetic: {
    slots: {
      n: words('Mua, May, Trang, Nang, Gio, Hoa, Suong, Bien'),
      a: words('Thang Tu, Cuoi Thu, Chieu, Thang Tam, Mong Manh, Lang Le, Dau Ha, Tren Doi'),
      o: words('Giua Hai Trang, Ca Phe Mua, Mot Chieu Mua, Ngay Cham, Thu Gui Mua Ha, Sau Con Mua, Hien Nha Nang'),
      x: words('Trong Mua, Va Bien, Mua Thu, Ngay Nang, Va Hoa, Thang Tu'),
    },
    patterns: ['{n} {a}', '{n} Va {n}', '{o}'],
    keywordPatterns: ['{k} {x}', 'Thu Gui {k}', 'Nang Cua {k}', '{k} Va {n}'],
  },
  professional: {
    slots: {
      v: words('Thiet Ke, Lap Trinh, Sang Tao, Viet, Ve, Day Hoc'),
      h: words('Studio, Design, Online, Media, Lab'),
      n: words('La Ban, Giay, Phuong Bac, Hai Dang, Net Ve, Khung Hinh, Chan Troi'),
    },
    patterns: ['{n} {h}', 'Xuong {n}', 'Studio {n}'],
    keywordPatterns: ['{k} {v}', 'Chao {k}', 'La {k}', '{k} {h}', '{kn}'],
  },
};
