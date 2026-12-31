import type { Locale } from "@/i18n/config";
import { priceList } from "@/data/priceList";
import type { ServiceDef } from "./types";

// Prices and turnaround times are read from the price list, so this page never drifts from it.
// There is no fixed package price: the turnkey total is quoted after the documents are reviewed.
function priceItem(id: string) {
  const item = priceList.find((i) => i.id === id);
  if (!item) throw new Error(`koreya-uchun-hujjatlar: price list item "${id}" not found`);
  return item;
}

function price(id: string, lang: Locale): string {
  const value = priceItem(id).regularPrice;
  return lang === "ru" ? value.replace("so'm", "сум") : lang === "en" ? value.replace("so'm", "UZS") : value;
}

function term(id: string, lang: Locale): string {
  const d = priceItem(id).duration[lang];
  return lang === "uz" ? d : d.charAt(0).toLowerCase() + d.slice(1);
}

// TODO(kakaotalk): the bureau has no KakaoTalk account in the code yet. When the owner provides the real
// KakaoTalk ID / open-chat link, add it to company.socialLinks and mention it in the "contact" section below.

export const koreyaUchunHujjatlar: ServiceDef = {
  slug: "koreya-uchun-hujjatlar",
  related: [
    "koreys-tiliga-tarjima",
    "diplom-tarjimasi",
    "apostil-diplom",
    "sudlanmaganlik-malumotnomasi-tarjimasi",
    "metrka-tarjimasi",
    "nikoh-guvohnomasi-tarjimasi",
  ],
  copy: {
    ru: {
      label: "Документы для Южной Кореи",
      metaTitle: "Документы для Южной Кореи: перевод, нотариус, апостиль — Наманган и Ташкент",
      metaDescription:
        "Документы для учёбы, работы и визы в Южную Корею: перевод на корейский или английский, нотариальное заверение и помощь с апостилем. Офисы в Намангане и Ташкенте.",
      h1: "Документы для Южной Кореи",
      intro:
        "Готовим документы для учёбы, работы и визы в Республику Корея: переводим на корейский или английский язык, заверяем у нотариуса и помогаем с апостилем. Пришлите фото документов — подскажем, что понадобится, и рассчитаем стоимость пакета.",
      serviceName: "Подготовка документов для Южной Кореи",
      benefits: [
        "Пакеты для учёбы, работы и семейной визы",
        "Перевод на корейский или английский — как требует принимающая сторона",
        "Нотариальное заверение перевода",
        "Помощь с апостилем на оригиналы документов",
        `Перевод диплома — ${price("diploma", "ru")}, справки о несудимости — ${price("criminal-record", "ru")}`,
        "Офисы в Намангане и Ташкенте, документы можно прислать онлайн",
      ],
      sections: [
        {
          heading: "Пакет для учёбы: университет и языковые курсы (D-2, D-4)",
          paragraphs: [
            "Для поступления в корейский университет или на языковую программу обычно запрашивают документ об образовании (диплом или школьный аттестат) с приложением с оценками, справку с места учёбы и документы, подтверждающие родство со спонсором, например свидетельство о рождении. Точный список задаёт университет — сверьтесь с его требованиями перед подачей.",
            `Цены на перевод по прайсу: диплом колледжа или бакалавра — ${price("diploma", "ru")}, школьный аттестат с QR-кодом — ${price("school-certificate-qr", "ru")}, школьный аттестат — ${price("school-certificate", "ru")}, свидетельство о рождении — ${price("birth-certificate", "ru")}.`,
            "Многие корейские вузы просят апостиль на документ об образовании. Апостиль ставится на оригинал — мы подскажем, на какие документы он нужен, и поможем его оформить.",
          ],
        },
        {
          heading: "Пакет для работы (E-9, E-7)",
          paragraphs: [
            "Для трудоустройства в Корее обычно нужны паспорт, документ об образовании или квалификации и справка о несудимости; опыт работы иногда подтверждают трудовой книжкой. Набор документов зависит от типа визы и требований работодателя или агентства.",
            `Цены на перевод по прайсу: диплом — ${price("diploma", "ru")}, справка о несудимости — ${price("criminal-record", "ru")} (${term("criminal-record", "ru")}), трудовая книжка — ${price("employment-book", "ru")}. Стоимость перевода паспорта назовём после просмотра документа.`,
          ],
        },
        {
          heading: "Пакет для визы и семьи (F-визы, брак, воссоединение)",
          paragraphs: [
            "Для семейных виз и регистрации брака обычно запрашивают свидетельство о рождении, свидетельство о браке, справку о незамужестве или неженатости и справку о несудимости. Какие именно документы нужны, зависит от вашей ситуации и требований консульства или миграционной службы.",
            `Цены на перевод по прайсу: свидетельство о рождении — ${price("birth-certificate", "ru")}, свидетельство о браке — ${price("marriage-certificate", "ru")}, справка о незамужестве / неженатости — ${price("single-status", "ru")}, справка о несудимости — ${price("criminal-record", "ru")}.`,
          ],
        },
        {
          heading: "Как мы готовим пакет и сколько он стоит",
          paragraphs: [
            "Вы присылаете фото или сканы документов и говорите, для какой цели они нужны. Мы проверяем состав пакета, уточняем язык перевода, переводим, заверяем перевод у нотариуса и помогаем с апостилем, если он требуется.",
            "Фиксированной цены пакета нет: стоимость под ключ рассчитываем после просмотра документов. Она складывается из перевода каждого документа по прайсу и апостиля, если он нужен. Итоговую сумму и срок называем до начала работы.",
          ],
        },
        {
          heading: "Как с нами связаться",
          paragraphs: [
            "Напишите нам в Telegram или позвоните в офис в Намангане или Ташкенте — контакты указаны на странице ниже. Можно также оставить заявку через форму на этой странице, и мы перезвоним.",
          ],
        },
      ],
      faqs: [
        {
          question: "Нужен ли апостиль для документов в Корею?",
          answer:
            "Узбекистан и Южная Корея — участники Гаагской конвенции, поэтому для официальных документов из Узбекистана вместо консульской легализации обычно используют апостиль. Нужен ли он на конкретный документ, зависит от требований университета, работодателя или консульства — мы подскажем, на какие документы его ставить.",
        },
        {
          question: "На какой язык переводить — корейский или английский?",
          answer:
            "Это решает принимающая сторона: одни университеты и учреждения принимают документы на английском, другие просят перевод на корейский. Уточните требования, и мы переведём на нужный язык.",
        },
        {
          question: "Сколько стоит пакет документов под ключ?",
          answer: `Фиксированной цены пакета нет — она зависит от состава документов. Перевод каждого документа считается по прайсу (например, диплом — ${price("diploma", "ru")}, справка о несудимости — ${price("criminal-record", "ru")}), апостиль — отдельно, если он нужен. Пришлите фото документов, и мы назовём итоговую сумму до начала работы.`,
        },
        {
          question: "Сколько времени занимает подготовка?",
          answer: `Срок зависит от состава пакета. По прайсу перевод справки о несудимости занимает ${term("criminal-record", "ru")}, свидетельства о браке — ${term("marriage-certificate", "ru")}; апостиль требует дополнительного времени. Точный срок назовём вместе со стоимостью.`,
        },
        {
          question: "Можно ли отправить документы онлайн?",
          answer:
            "Да, фото или сканы для оценки и перевода можно прислать в Telegram или через форму на сайте. Для апостиля нужен оригинал документа — как его передать, подскажет менеджер.",
        },
      ],
    },
    uz: {
      label: "Janubiy Koreya uchun hujjatlar",
      metaTitle: "Janubiy Koreya uchun hujjatlar: tarjima, notarius, apostil — Namangan va Toshkent",
      metaDescription:
        "Janubiy Koreyada o'qish, ishlash va viza uchun hujjatlar: koreys yoki ingliz tiliga tarjima, notarial tasdiqlash va apostil bo'yicha yordam. Namangan va Toshkentdagi ofislar.",
      h1: "Janubiy Koreya uchun hujjatlar",
      intro:
        "Koreya Respublikasida o'qish, ishlash va viza uchun hujjatlarni tayyorlaymiz: koreys yoki ingliz tiliga tarjima qilamiz, notariusda tasdiqlaymiz va apostil bo'yicha yordam beramiz. Hujjatlar suratini yuboring — nima kerakligini aytamiz va paket narxini hisoblaymiz.",
      serviceName: "Janubiy Koreya uchun hujjatlarni tayyorlash",
      benefits: [
        "O'qish, ish va oilaviy viza uchun paketlar",
        "Koreys yoki ingliz tiliga tarjima — qabul qiluvchi tomon talabiga ko'ra",
        "Tarjimani notarial tasdiqlash",
        "Hujjatlar asliga apostil qo'yishda yordam",
        `Diplom tarjimasi — ${price("diploma", "uz")}, sudlanmaganlik ma'lumotnomasi — ${price("criminal-record", "uz")}`,
        "Namangan va Toshkentda ofislar, hujjatlarni onlayn yuborish mumkin",
      ],
      sections: [
        {
          heading: "O'qish uchun paket: universitet va til kurslari (D-2, D-4)",
          paragraphs: [
            "Koreya universitetiga yoki til dasturiga kirish uchun odatda baholar ilovasi bilan ta'lim hujjati (diplom yoki maktab attestati), o'qish joyidan ma'lumotnoma va homiy bilan qarindoshlikni tasdiqlovchi hujjatlar, masalan tug'ilganlik haqidagi guvohnoma so'raladi. Aniq ro'yxatni universitet belgilaydi — topshirishdan oldin uning talablarini tekshiring.",
            `Narxlar ro'yxati bo'yicha tarjima narxi: kollej yoki bakalavr diplomi — ${price("diploma", "uz")}, QR kodli maktab attestati — ${price("school-certificate-qr", "uz")}, maktab attestati — ${price("school-certificate", "uz")}, tug'ilganlik haqidagi guvohnoma — ${price("birth-certificate", "uz")}.`,
            "Ko'plab Koreya oliygohlari ta'lim hujjatiga apostil talab qiladi. Apostil hujjatning asliga qo'yiladi — qaysi hujjatlarga kerakligini aytamiz va rasmiylashtirishda yordam beramiz.",
          ],
        },
        {
          heading: "Ish uchun paket (E-9, E-7)",
          paragraphs: [
            "Koreyada ishga joylashish uchun odatda pasport, ta'lim yoki malaka hujjati va sudlanmaganlik ma'lumotnomasi kerak bo'ladi; ish tajribasi ba'zan mehnat daftarchasi bilan tasdiqlanadi. Hujjatlar to'plami viza turi va ish beruvchi yoki agentlik talablariga bog'liq.",
            `Narxlar ro'yxati bo'yicha tarjima narxi: diplom — ${price("diploma", "uz")}, sudlanmaganlik ma'lumotnomasi — ${price("criminal-record", "uz")} (${term("criminal-record", "uz")}), mehnat daftarchasi — ${price("employment-book", "uz")}. Pasport tarjimasi narxini hujjatni ko'rib chiqqandan keyin aytamiz.`,
          ],
        },
        {
          heading: "Viza va oila uchun paket (F-vizalar, nikoh, oilaning birlashishi)",
          paragraphs: [
            "Oilaviy vizalar va nikohni ro'yxatdan o'tkazish uchun odatda tug'ilganlik haqidagi guvohnoma, nikoh guvohnomasi, turmush qurmaganlik haqidagi ma'lumotnoma va sudlanmaganlik ma'lumotnomasi so'raladi. Aynan qaysi hujjatlar kerakligi vaziyatingiz va konsullik yoki migratsiya xizmati talablariga bog'liq.",
            `Narxlar ro'yxati bo'yicha tarjima narxi: tug'ilganlik haqidagi guvohnoma — ${price("birth-certificate", "uz")}, nikoh guvohnomasi — ${price("marriage-certificate", "uz")}, turmush qurmaganlik guvohnomasi — ${price("single-status", "uz")}, sudlanmaganlik ma'lumotnomasi — ${price("criminal-record", "uz")}.`,
          ],
        },
        {
          heading: "Paketni qanday tayyorlaymiz va narxi qancha",
          paragraphs: [
            "Siz hujjatlarning surati yoki skanini yuborasiz va ular nima uchun kerakligini aytasiz. Biz paket tarkibini tekshiramiz, tarjima tilini aniqlaymiz, tarjima qilamiz, tarjimani notariusda tasdiqlaymiz va kerak bo'lsa apostil bo'yicha yordam beramiz.",
            "Paketning qat'iy narxi yo'q: to'liq xizmat narxini hujjatlarni ko'rib chiqqandan keyin hisoblaymiz. U har bir hujjat tarjimasining narxlar ro'yxatidagi narxi va kerak bo'lsa apostildan iborat. Yakuniy summa va muddatni ish boshlanishidan oldin aytamiz.",
          ],
        },
        {
          heading: "Biz bilan qanday bog'lanish mumkin",
          paragraphs: [
            "Bizga Telegram orqali yozing yoki Namangan yoki Toshkentdagi ofisga qo'ng'iroq qiling — kontaktlar sahifaning pastida. Shuningdek, ushbu sahifadagi forma orqali ariza qoldirishingiz mumkin, biz qayta qo'ng'iroq qilamiz.",
          ],
        },
      ],
      faqs: [
        {
          question: "Koreya uchun hujjatlarga apostil kerakmi?",
          answer:
            "O'zbekiston va Janubiy Koreya Gaaga konvensiyasi ishtirokchilari, shuning uchun O'zbekistonda berilgan rasmiy hujjatlar uchun konsullik legalizatsiyasi o'rniga odatda apostil qo'llaniladi. Muayyan hujjatga kerakmi yoki yo'qmi — universitet, ish beruvchi yoki konsullik talablariga bog'liq; qaysi hujjatlarga qo'yish kerakligini aytamiz.",
        },
        {
          question: "Qaysi tilga tarjima qilish kerak — koreys yoki ingliz?",
          answer:
            "Buni qabul qiluvchi tomon hal qiladi: ba'zi universitet va muassasalar hujjatlarni ingliz tilida qabul qiladi, boshqalari koreys tiliga tarjima so'raydi. Talablarni aniqlang, biz kerakli tilga tarjima qilamiz.",
        },
        {
          question: "To'liq hujjatlar paketi qancha turadi?",
          answer: `Paketning qat'iy narxi yo'q — u hujjatlar tarkibiga bog'liq. Har bir hujjat tarjimasi narxlar ro'yxati bo'yicha hisoblanadi (masalan, diplom — ${price("diploma", "uz")}, sudlanmaganlik ma'lumotnomasi — ${price("criminal-record", "uz")}), apostil kerak bo'lsa alohida. Hujjatlar suratini yuboring, yakuniy summani ish boshlanishidan oldin aytamiz.`,
        },
        {
          question: "Tayyorlash qancha vaqt oladi?",
          answer: `Muddat paket tarkibiga bog'liq. Narxlar ro'yxati bo'yicha sudlanmaganlik ma'lumotnomasi tarjimasi ${term("criminal-record", "uz")}, nikoh guvohnomasi ${term("marriage-certificate", "uz")} tayyor bo'ladi; apostil qo'shimcha vaqt talab qiladi. Aniq muddatni narx bilan birga aytamiz.`,
        },
        {
          question: "Hujjatlarni onlayn yuborsa bo'ladimi?",
          answer:
            "Ha, baholash va tarjima uchun surat yoki skanlarni Telegram yoki saytdagi forma orqali yuborishingiz mumkin. Apostil uchun hujjatning asli kerak — uni qanday topshirishni menejer aytadi.",
        },
      ],
    },
    en: {
      label: "Documents for South Korea",
      metaTitle: "Documents for South Korea: translation, notarization, apostille — Namangan and Tashkent",
      metaDescription:
        "Documents for study, work and visas in South Korea: translation into Korean or English, notarization and help with the apostille. Offices in Namangan and Tashkent.",
      h1: "Documents for South Korea",
      intro:
        "We prepare documents for study, work and visas in the Republic of Korea: we translate them into Korean or English, have the translation notarized and help with the apostille. Send us photos of your documents — we will tell you what you need and calculate the price of the package.",
      serviceName: "Document preparation for South Korea",
      benefits: [
        "Packages for study, work and family visas",
        "Translation into Korean or English — as the receiving institution requires",
        "Notarized translations",
        "Help with the apostille on original documents",
        `Diploma translation — ${price("diploma", "en")}, police clearance — ${price("criminal-record", "en")}`,
        "Offices in Namangan and Tashkent, documents can be sent online",
      ],
      sections: [
        {
          heading: "Study package: university and language courses (D-2, D-4)",
          paragraphs: [
            "Korean universities and language programmes usually ask for your education document (diploma or school certificate) with its transcript of grades, a certificate from your place of study, and documents proving your relationship to your sponsor, such as a birth certificate. The exact list is set by the university — check its requirements before you apply.",
            `Translation prices from our price list: college or bachelor's diploma — ${price("diploma", "en")}, school certificate with QR code — ${price("school-certificate-qr", "en")}, school certificate — ${price("school-certificate", "en")}, birth certificate — ${price("birth-certificate", "en")}.`,
            "Many Korean universities require an apostille on the education document. The apostille is placed on the original — we will tell you which documents need one and help you get it.",
          ],
        },
        {
          heading: "Work package (E-9, E-7)",
          paragraphs: [
            "Employment in Korea usually requires a passport, an education or qualification document and a police clearance certificate; work experience is sometimes confirmed with an employment record book. The set of documents depends on the visa type and on the employer's or agency's requirements.",
            `Translation prices from our price list: diploma — ${price("diploma", "en")}, police clearance certificate — ${price("criminal-record", "en")} (${term("criminal-record", "en")}), employment record book — ${price("employment-book", "en")}. We quote passport translation after seeing the document.`,
          ],
        },
        {
          heading: "Visa and family package (F visas, marriage, family reunion)",
          paragraphs: [
            "Family visas and marriage registration usually require a birth certificate, a marriage certificate, a single status certificate and a police clearance certificate. Exactly which documents you need depends on your situation and on the requirements of the consulate or immigration office.",
            `Translation prices from our price list: birth certificate — ${price("birth-certificate", "en")}, marriage certificate — ${price("marriage-certificate", "en")}, single status certificate — ${price("single-status", "en")}, police clearance certificate — ${price("criminal-record", "en")}.`,
          ],
        },
        {
          heading: "How we prepare the package and what it costs",
          paragraphs: [
            "You send photos or scans of your documents and tell us what they are for. We check the package, confirm the target language, translate, have the translation notarized and help with the apostille if it is required.",
            "There is no fixed package price: we calculate the turnkey price after reviewing your documents. It is made up of the price-list price for each translated document plus the apostille where needed. We give you the total and the turnaround time before we start.",
          ],
        },
        {
          heading: "How to reach us",
          paragraphs: [
            "Message us on Telegram or call our office in Namangan or Tashkent — the contacts are further down this page. You can also leave a request through the form on this page and we will call you back.",
          ],
        },
      ],
      faqs: [
        {
          question: "Do documents for Korea need an apostille?",
          answer:
            "Uzbekistan and South Korea are both parties to the Hague Apostille Convention, so official documents from Uzbekistan are usually apostilled instead of going through consular legalisation. Whether a particular document needs one depends on the university, employer or consulate — we will tell you which documents to apostille.",
        },
        {
          question: "Should the translation be into Korean or English?",
          answer:
            "The receiving side decides: some universities and institutions accept documents in English, others ask for a Korean translation. Check their requirements and we will translate into the language you need.",
        },
        {
          question: "How much does a turnkey document package cost?",
          answer: `There is no fixed package price — it depends on which documents you have. Each translation is priced according to our price list (for example, a diploma is ${price("diploma", "en")} and a police clearance certificate is ${price("criminal-record", "en")}); the apostille is extra where needed. Send us photos of your documents and we will give you the total before we start.`,
        },
        {
          question: "How long does it take?",
          answer: `It depends on the package. According to our price list, a police clearance translation takes ${term("criminal-record", "en")} and a marriage certificate ${term("marriage-certificate", "en")}; the apostille takes additional time. We give you the exact timing together with the price.`,
        },
        {
          question: "Can I send my documents online?",
          answer:
            "Yes, you can send photos or scans for the quote and the translation via Telegram or the form on the site. The apostille requires the original document — your manager will tell you how to hand it over.",
        },
      ],
    },
  },
};
