import type { RawNameData } from '../types';

/** 泰语姓名（名在前）；写作“泰文=罗马字”，罗马字采用泰国人常用的拼写 */
const data: RawNameData = {
  female: `
    สมหญิง=Somying, สุดา=Suda, มาลี=Malee, สมศรี=Somsri, วิไล=Wilai, กัญญา=Kanya, นภา=Napa,
    อรุณี=Arunee, ปราณี=Pranee, รัตนา=Rattana, สุภาพร=Supaporn, ศิริพร=Siriporn, วันเพ็ญ=Wanpen,
    จันทร์เพ็ญ=Janpen, สุนีย์=Sunee, อัญชลี=Anchalee, กมลวรรณ=Kamonwan, พิมพ์ชนก=Pimchanok,
    ณัฐธิดา=Natthida, ชลธิชา=Chonthicha, ปิยะดา=Piyada, วรรณา=Wanna, นิภา=Nipa, ลัดดา=Ladda,
    สุกัญญา=Sukanya, อรทัย=Orathai, เบญจมาศ=Benjamas, กนกวรรณ=Kanokwan, ธิดารัตน์=Thidarat,
    จิราพร=Jiraporn, พรทิพย์=Porntip, ทิพวรรณ=Thippawan, นงลักษณ์=Nonglak, บุษบา=Budsaba,
    ดวงใจ=Duangjai, ประภา=Prapa, เพ็ญศรี=Pensri, มณีรัตน์=Maneerat, ยุพา=Yupa, รุ่งนภา=Rungnapa,
    ละออง=La-ong, วาสนา=Wassana, ศศิธร=Sasithorn, สายฝน=Saifon, สุพรรณี=Supannee, อารีย์=Aree,
    ภัทราพร=Pattraporn, ณัฐชา=Natcha, ปาริชาติ=Parichat, ขวัญใจ=Kwanjai, ขนิษฐา=Kanittha,
    ชุติมา=Chutima, จุฑามาศ=Juthamas, กัลยา=Kanlaya, ธนพร=Thanaporn, อมรรัตน์=Amornrat
  `,
  male: `
    สมชาย=Somchai, สมศักดิ์=Somsak, สมบัติ=Sombat, ประเสริฐ=Prasert, วิชัย=Wichai, สุรชัย=Surachai,
    อนุชา=Anucha, ธนา=Thana, ณัฐพล=Nattapon, ณัฐวุฒิ=Nattawut, กิตติ=Kitti, กิตติศักดิ์=Kittisak,
    ชัยวัฒน์=Chaiwat, ธนพล=Thanapon, ปิยะ=Piya, วีระ=Weera, สุรศักดิ์=Surasak, อภิชาติ=Apichart,
    มานะ=Mana, มานพ=Manop, บุญเลิศ=Boonlert, ประสิทธิ์=Prasit, พงษ์ศักดิ์=Pongsak, พิชัย=Pichai,
    ไพโรจน์=Pairoj, วรวุฒิ=Worawut, วิทยา=Wittaya, วิรัช=Wirat, ศักดิ์ชัย=Sakchai, สมพงษ์=Sompong,
    สุชาติ=Suchart, สุทธิพงษ์=Sutthipong, สุเมธ=Sumet, อนันต์=Anan, อรรถพล=Attapon, เอกชัย=Ekachai,
    โกวิท=Kowit, จักรพงษ์=Jakkrapong, จิรายุ=Jirayu, ชาญชัย=Chanchai, ชูชาติ=Chuchart, ณรงค์=Narong,
    ถาวร=Thaworn, ทวีศักดิ์=Taweesak, ธีรพงษ์=Teerapong, นพดล=Noppadon, นิพนธ์=Nipon, บัณฑิต=Bundit,
    ปกรณ์=Pakorn, ปรีชา=Preecha, พีรพัฒน์=Peerapat, ภาณุพงศ์=Panupong, มนตรี=Montri,
    ยุทธนา=Yutthana, วสันต์=Wasan, สถาพร=Sathaporn, อำนาจ=Amnat
  `,
  surnames: `
    ทองดี=Thongdee, บุญมี=Boonmee, ใจดี=Jaidee, แสงจันทร์=Saengchan, จันทร์แก้ว=Chankaew,
    แก้วมณี=Kaewmanee, ศรีสุข=Srisuk, สุขสวัสดิ์=Suksawat, บุญเรือง=Boonrueang, พรหมมา=Promma,
    ศรีสวัสดิ์=Srisawat, สายทอง=Saithong, คำแก้ว=Khamkaew, ทองคำ=Thongkham, แสงทอง=Saengthong,
    บุญมา=Boonma, บุญเกิด=Boonkerd, บุญช่วย=Boonchuay, สุขใจ=Sukjai, ศรีวิชัย=Sriwichai,
    จันทร์หอม=Chanhom, ทองสุข=Thongsuk, อินทร์แก้ว=Inkaew, แก้วใส=Kaewsai, แก้วคำ=Kaewkham,
    ศรีทอง=Srithong, ทองแก้ว=Thongkaew, แสงแก้ว=Saengkaew, แสงสว่าง=Saengsawang,
    ชัยมงคล=Chaimongkol, ไชยวงศ์=Chaiwong, วงศ์ใหญ่=Wongyai, สมบูรณ์=Somboon, สุวรรณ=Suwan,
    สุวรรณรัตน์=Suwannarat, รัตนพันธ์=Rattanaphan, เพชรรัตน์=Phetcharat, เพชรแก้ว=Phetkaew,
    มีสุข=Meesuk, มั่นคง=Mankhong, อ่อนละมัย=Onlamai, อินทร์ทอง=Inthong, เจริญสุข=Charoensuk,
    จันทร์ศรี=Chansri, ดวงแก้ว=Duangkaew, ปานทอง=Panthong, โพธิ์ทอง=Phothong, โพธิ์ศรี=Phosri,
    ยอดแก้ว=Yodkaew, รุ่งเรือง=Rungrueang, วงค์คำ=Wongkham, ศรีจันทร์=Srichan, สิงห์ทอง=Singthong,
    สุขเกษม=Sukkasem, สุขสมบูรณ์=Suksomboon, แซ่ลิ้ม=Saelim, แซ่ตั้ง=Saetang, แซ่ลี้=Saelee,
    อุดมทรัพย์=Udomsap, คงทอง=Khongthong, คงแก้ว=Khongkaew, ชูแก้ว=Chookaew, หนูแก้ว=Nookaew,
    ทองมา=Thongma, บัวทอง=Buathong, บัวแก้ว=Buakaew
  `,
};

export default data;
