export type AnswerLetter = 'A' | 'B' | 'C' | 'D';

export interface QuestionOption {
  letter: AnswerLetter;
  text: string;
}

export interface QuestionItem {
  id: number;
  groupIndex: number;
  groupTitle: string;
  question: string;
  options: QuestionOption[];
}

export const QUESTION_GROUPS = [
  {index: 1, title: 'Muammoga yondashuv'},
  {index: 2, title: "Sabr va qat'iyat"},
  {index: 3, title: 'Jamoada ishlash'},
  {index: 4, title: "Mas'uliyat"},
  {index: 5, title: 'Kreativlik va fikrlash'},
  {index: 6, title: 'Shaxsiy rivojlanish'},
  {index: 7, title: 'Yakuniy savollar'},
] as const;

export const QUESTIONS: QuestionItem[] = [
  {
    id: 1,
    groupIndex: 1,
    groupTitle: 'Muammoga yondashuv',
    question: 'Dastur ishlamay qoldi, xatoni soatlab topa olmayapsiz:',
    options: [
      {letter: 'A', text: "Tanaffus qilib, keyin yangi ko'z bilan qaytaman"},
      {letter: 'B', text: "Kodni qismlarga bo'lib, log orqali tekshiraman"},
      {letter: 'C', text: "Internet yoki AI'dan yechim izlayman"},
      {letter: 'D', text: "Jamoadoshdan yordam so'rayman"},
    ],
  },
  {
    id: 2,
    groupIndex: 1,
    groupTitle: 'Muammoga yondashuv',
    question: 'Notanish texnologiya topshirildi:',
    options: [
      {letter: 'A', text: "Rasmiy hujjatni o'qiyman"},
      {letter: 'B', text: "Video darslik ko'raman"},
      {letter: 'C', text: 'Darrov kichik tajriba loyiha qilaman'},
      {letter: 'D', text: "Biladigan odamdan so'rayman"},
    ],
  },
  {
    id: 3,
    groupIndex: 1,
    groupTitle: 'Muammoga yondashuv',
    question: "Yechim topolmasangiz, qachon yordam so'raysiz?",
    options: [
      {letter: 'A', text: '30 daqiqadan keyin'},
      {letter: 'B', text: '1–2 soatdan keyin'},
      {letter: 'C', text: "Butun kun urinib ko'rgach"},
      {letter: 'D', text: "Imkon qadar o'zim hal qilaman"},
    ],
  },
  {
    id: 4,
    groupIndex: 2,
    groupTitle: "Sabr va qat'iyat",
    question: 'Bir xil xato qayta-qayta chiqsa:',
    options: [
      {letter: 'A', text: 'Sababini topib, qayta takrorlanmasligi uchun test yozaman'},
      {letter: 'B', text: 'Har safar tuzataveraman'},
      {letter: 'C', text: "Jamoa bilan jarayonni qayta ko'rib chiqaman"},
      {letter: 'D', text: 'Avvaliga asabiylashaman, keyin yechim qidiraman'},
    ],
  },
  {
    id: 5,
    groupIndex: 2,
    groupTitle: "Sabr va qat'iyat",
    question: "Qiziq bo'lmagan, ammo zarur vazifa:",
    options: [
      {letter: 'A', text: 'Tezroq tugatib qutulaman'},
      {letter: 'B', text: 'Avtomatlashtirishga harakat qilaman'},
      {letter: 'C', text: 'Boshqa ish bilan almashtirib navbatlab bajaraman'},
      {letter: 'D', text: "Jiddiy bajarib, undan ham nimadir o'rganaman"},
    ],
  },
  {
    id: 6,
    groupIndex: 2,
    groupTitle: "Sabr va qat'iyat",
    question: "Bir oy natija ko'rinmasa:",
    options: [
      {letter: 'A', text: "Kichik haftalik maqsadlar qo'yaman"},
      {letter: 'B', text: "Yondashuvimni qayta ko'rib chiqaman"},
      {letter: 'C', text: 'Shunchaki davom etaman, natija keladi'},
      {letter: 'D', text: "Jamoadan fikr-mulohaza so'rayman"},
    ],
  },
  {
    id: 7,
    groupIndex: 3,
    groupTitle: 'Jamoada ishlash',
    question: 'Jamoadosh fikringizga keskin qarshi chiqdi:',
    options: [
      {letter: 'A', text: 'Oxirigacha tinglab, dalillarini tahlil qilaman'},
      {letter: 'B', text: "O'z fikrimni dalillar bilan himoya qilaman"},
      {letter: 'C', text: "Ikkala fikrni sinab ko'rishni taklif qilaman"},
      {letter: 'D', text: 'Jamoa rahbari qaror qilsin deyman'},
    ],
  },
  {
    id: 8,
    groupIndex: 3,
    groupTitle: 'Jamoada ishlash',
    question: "Siz vazifani bajardingiz, boshqa a'zo bajarmadi:",
    options: [
      {letter: 'A', text: 'Unga yordam taklif qilaman'},
      {letter: 'B', text: "Sababini so'rayman"},
      {letter: 'C', text: 'Rahbarga xabar beraman'},
      {letter: 'D', text: "Uning ishini o'zim tugataman"},
    ],
  },
  {
    id: 9,
    groupIndex: 3,
    groupTitle: 'Jamoada ishlash',
    question: 'Jamoada sizdan bilimliroq inson bor:',
    options: [
      {letter: 'A', text: "Undan faol o'rganaman"},
      {letter: 'B', text: "Savollar berib, maslahat so'rayman"},
      {letter: 'C', text: "Kod review so'rayman"},
      {letter: 'D', text: "O'z ishimga e'tibor berib, kuzataman"},
    ],
  },
  {
    id: 10,
    groupIndex: 4,
    groupTitle: "Mas'uliyat",
    question: 'Muddatga ulgurmasligingizni sezdingiz:',
    options: [
      {letter: 'A', text: "Darhol jamoaga ma'lum qilaman"},
      {letter: 'B', text: 'Vazifani qisqartirib, asosiy qismini topshiraman'},
      {letter: 'C', text: "Kechalari ishlab, o'zim yetib olaman"},
      {letter: 'D', text: "Qo'shimcha vaqt so'rayman"},
    ],
  },
  {
    id: 11,
    groupIndex: 4,
    groupTitle: "Mas'uliyat",
    question: "Xatongiz butun loyihaga ta'sir qildi:",
    options: [
      {letter: 'A', text: 'Darhol tan olib, tuzatishni boshlayman'},
      {letter: 'B', text: 'Avval muammoni hal qilaman, keyin tushuntiraman'},
      {letter: 'C', text: 'Sababini tahlil qilib, hisobot yozaman'},
      {letter: 'D', text: 'Jamoa bilan birga yechim izlayman'},
    ],
  },
  {
    id: 12,
    groupIndex: 4,
    groupTitle: "Mas'uliyat",
    question: 'Hech kim nazorat qilmaydigan vazifa:',
    options: [
      {letter: 'A', text: "O'zimga muddatli reja tuzaman"},
      {letter: 'B', text: "Oraliq natijalarni o'zim taqdim etaman"},
      {letter: 'C', text: 'Odatdagidek ishlayman'},
      {letter: 'D', text: 'Muddatga yaqin intensiv ishlayman'},
    ],
  },
  {
    id: 13,
    groupIndex: 5,
    groupTitle: 'Kreativlik va fikrlash',
    question: "Yo'q bo'lgan, hayotni yengillashtiradigan AI agent. Qaysi yo'nalish sizga yaqin?",
    options: [
      {letter: 'A', text: "Ta'lim va o'qish"},
      {letter: 'B', text: "Sog'liq va kundalik reja"},
      {letter: 'C', text: 'Ish va biznes'},
      {letter: 'D', text: "Boshqa g'oya (yozaman)"},
    ],
  },
  {
    id: 14,
    groupIndex: 5,
    groupTitle: 'Kreativlik va fikrlash',
    question: "Telegram botni aqlliroq qilish uchun avvalo nimani qo'shasiz?",
    options: [
      {letter: 'A', text: 'Suhbat kontekstini eslab qolishni'},
      {letter: 'B', text: 'Ovozli va fayl xabarlarni tushunishni'},
      {letter: 'C', text: 'Tashqi servislar (kalendar, ob-havo) bilan integratsiyani'},
      {letter: 'D', text: 'Eslatma va avtomatik vazifalarni'},
    ],
  },
  {
    id: 15,
    groupIndex: 5,
    groupTitle: 'Kreativlik va fikrlash',
    question: 'Bitta muammoga uch xil yechim topish:',
    options: [
      {letter: 'A', text: 'Osongina topaman'},
      {letter: 'B', text: "Biroz o'ylansam, topaman"},
      {letter: 'C', text: 'Odatda bitta-ikkita topaman'},
      {letter: 'D', text: 'Uch xilini topish qiyin, lekin urinaman'},
    ],
  },
  {
    id: 16,
    groupIndex: 6,
    groupTitle: 'Shaxsiy rivojlanish',
    question: 'Bilim yoki tajriba?',
    options: [
      {letter: 'A', text: 'Bilim muhimroq'},
      {letter: 'B', text: 'Tajriba muhimroq'},
      {letter: 'C', text: 'Ikkalasi teng'},
      {letter: 'D', text: 'Vaziyatga qarab'},
    ],
  },
  {
    id: 17,
    groupIndex: 6,
    groupTitle: 'Shaxsiy rivojlanish',
    question: "Mustaqil o'rganishni oxirgi marta qachon qildingiz?",
    options: [
      {letter: 'A', text: 'Shu haftada'},
      {letter: 'B', text: 'Shu oyda'},
      {letter: 'C', text: 'Bir necha oy oldin'},
      {letter: 'D', text: "Odatda kurs yoki ustoz bilan o'rganaman"},
    ],
  },
  {
    id: 18,
    groupIndex: 6,
    groupTitle: 'Shaxsiy rivojlanish',
    question: 'Maqsad uchun qancha vaqt muntazam ishlay olasiz?',
    options: [
      {letter: 'A', text: 'Bir necha hafta'},
      {letter: 'B', text: '1–3 oy'},
      {letter: 'C', text: "6 oydan ko'proq"},
      {letter: 'D', text: "Maqsad aniq bo'lsa, yillab"},
    ],
  },
  {
    id: 19,
    groupIndex: 7,
    groupTitle: 'Yakuniy savollar',
    question: "AgentCraft jamoasiga qo'shilishning asosiy sababi:",
    options: [
      {letter: 'A', text: "AI agentlar sohasida o'sish"},
      {letter: 'B', text: 'Amaliy loyiha tajribasi'},
      {letter: 'C', text: 'Kuchli jamoa bilan ishlash'},
      {letter: 'D', text: 'Kelajak kasbiga tayyorlanish'},
    ],
  },
  {
    id: 20,
    groupIndex: 7,
    groupTitle: 'Yakuniy savollar',
    question: "Katta mas'uliyat berilsa:",
    options: [
      {letter: 'A', text: 'Ishlaydigan, sinalgan natija topshiraman'},
      {letter: 'B', text: 'Jamoani muntazam xabardor qilib boraman'},
      {letter: 'C', text: 'Sifat va muddatni muvozanatda saqlayman'},
      {letter: 'D', text: "Hammasidan avval o'rganishga e'tibor beraman"},
    ],
  },
];
