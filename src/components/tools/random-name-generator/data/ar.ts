import type { RawNameData } from '../types';

/** 阿拉伯语姓名（名在前，姓为家族名，常带定冠词 ال）；写作“阿拉伯文=罗马字” */
const data: RawNameData = {
  female: `
    فاطمة=Fatima, عائشة=Aisha, مريم=Maryam, زينب=Zainab, خديجة=Khadija, سارة=Sarah, ليلى=Layla,
    هند=Hind, سلمى=Salma, ياسمين=Yasmin, رانيا=Rania, ريم=Reem, دينا=Dina, هدى=Huda, منى=Mona,
    سميرة=Samira, نادية=Nadia, أمل=Amal, إيمان=Iman, آية=Aya, أسماء=Asma, بسمة=Basma, جميلة=Jamila,
    حنان=Hanan, دانا=Dana, رنا=Rana, رشا=Rasha, رغد=Raghad, زهراء=Zahra, سعاد=Suad, سناء=Sanaa,
    شيماء=Shaimaa, شهد=Shahd, عبير=Abeer, غادة=Ghada, فرح=Farah, كوثر=Kawthar, لمى=Lama, لينا=Lina,
    لبنى=Lubna, مها=Maha, ميساء=Maysa, نجلاء=Najla, نهى=Noha, نوال=Nawal, هالة=Hala, هبة=Heba,
    وفاء=Wafa, يسرى=Yusra, جنى=Jana, تالا=Tala, سمر=Samar, بشرى=Bushra, رحمة=Rahma
  `,
  male: `
    محمد=Muhammad, أحمد=Ahmad, علي=Ali, عمر=Omar, يوسف=Yusuf, إبراهيم=Ibrahim, خالد=Khalid,
    حسن=Hassan, حسين=Hussein, كريم=Karim, طارق=Tariq, سامي=Sami, ماجد=Majid, فيصل=Faisal,
    سلطان=Sultan, عبد الله=Abdullah, عبد الرحمن=Abdulrahman, مصطفى=Mustafa, محمود=Mahmoud,
    ياسر=Yasser, زياد=Ziad, رامي=Rami, وليد=Walid, هشام=Hisham, بلال=Bilal, أنس=Anas, عمرو=Amr,
    آدم=Adam, إلياس=Elias, جمال=Jamal, جابر=Jaber, راشد=Rashid, سعيد=Saeed, سليم=Salim, شادي=Shadi,
    صالح=Saleh, عادل=Adel, عماد=Imad, فادي=Fadi, فارس=Faris, فهد=Fahd, قاسم=Qasim, مازن=Mazen,
    مالك=Malik, منير=Munir, نادر=Nader, ناصر=Nasser, نبيل=Nabil, هاني=Hani, حمزة=Hamza, زيد=Zaid,
    أيمن=Ayman, باسم=Basem, تامر=Tamer, لؤي=Luay, يحيى=Yahya
  `,
  surnames: `
    الخطيب=Al-Khatib, حداد=Haddad, المصري=Al-Masri, النجار=Al-Najjar, الشامي=Al-Shami, العلي=Al-Ali,
    الحسن=Al-Hassan, الأحمد=Al-Ahmad, الحربي=Al-Harbi, العتيبي=Al-Otaibi, القحطاني=Al-Qahtani,
    الغامدي=Al-Ghamdi, الزهراني=Al-Zahrani, الشمري=Al-Shammari, الدوسري=Al-Dosari,
    المطيري=Al-Mutairi, العنزي=Al-Anazi, خوري=Khoury, صباغ=Sabbagh, نصار=Nassar, منصور=Mansour,
    سليمان=Suleiman, عثمان=Othman, إسماعيل=Ismail, حمدان=Hamdan, زيدان=Zidan, شاهين=Shaheen,
    عيسى=Issa, غانم=Ghanem, كنعان=Kanaan, مراد=Murad, نجم=Najm, هاشم=Hashem, الهاشمي=Al-Hashimi,
    اليوسف=Al-Yousef, العمري=Al-Omari, البصري=Al-Basri, التميمي=Al-Tamimi, الجبوري=Al-Jubouri,
    الحلبي=Al-Halabi, الدليمي=Al-Dulaimi, الراوي=Al-Rawi, الرفاعي=Al-Rifai, الزعبي=Al-Zoubi,
    السعدي=Al-Saadi, السيد=Al-Sayed, الشريف=Al-Sharif, الصالح=Al-Saleh, الطويل=Al-Tawil,
    العبيدي=Al-Obaidi, القاضي=Al-Qadi, الكردي=Al-Kurdi, النعيمي=Al-Nuaimi, الهلالي=Al-Hilali,
    الإدريسي=Al-Idrisi, بناني=Bennani, العلوي=Al-Alawi, التازي=Al-Tazi, بركات=Barakat,
    درويش=Darwish, رزق=Rizk, سالم=Salem, عطية=Attia, فرج=Farag, عواد=Awad, حجازي=Hegazi, طه=Taha,
    عاشور=Ashour
  `,
};

export default data;
