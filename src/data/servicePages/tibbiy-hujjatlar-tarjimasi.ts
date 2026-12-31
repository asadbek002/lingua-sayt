import type { ServiceDef } from "./types";

export const tibbiyHujjatlarTarjimasi: ServiceDef = {
  slug: "tibbiy-hujjatlar-tarjimasi",
  formService: "medical",
  related: ["notarial-tarjima", "apostil", "metrka-tarjimasi"],
  copy: {
    ru: {
      label: "Медицинский перевод",
      metaTitle: "Медицинский перевод документов — Наманган и Ташкент",
      metaDescription:
        "Перевод медицинских справок, анализов, заключений и документов для клиник в Намангане и Ташкенте.",
      h1: "Перевод медицинских документов",
      intro:
        "Профессиональный перевод медицинских справок, анализов и заключений. Работаем с русским, узбекским, корейским и английским языками.",
      serviceName: "Медицинский перевод документов",
      benefits: [
        "Перевод медицинских справок и заключений",
        "Перевод результатов анализов",
        "Корейский, английский, немецкий языки",
        "Нотариальное заверение при необходимости",
        "Конфиденциальность данных",
        "Онлайн-приём документов",
      ],
      sections: [
        {
          heading: "Перевод медицинских документов",
          paragraphs: [
            "Медицинский перевод требует особой точности — от корректности терминологии часто зависит правильность диагностики или лечения за рубежом. Мы переводим медицинские справки, выписки из истории болезни, результаты анализов, заключения врачей и другую медицинскую документацию.",
            "Такой перевод часто нужен при лечении за границей, оформлении медицинской страховки, подаче документов на визу по медицинским показаниям или для предоставления в иностранные клиники.",
          ],
        },
        {
          heading: "Конфиденциальность и точность",
          paragraphs: [
            "Мы гарантируем полную конфиденциальность медицинской информации наших клиентов. Перевод выполняется с сохранением всей терминологии и медицинских сокращений, при необходимости — с нотариальным заверением для официального использования документа.",
          ],
        },
      ],
      faqs: [
        { question: "Какие медицинские документы вы переводите?", answer: "Медицинские справки, результаты анализов, выписки из историй болезни, заключения врачей, документы для лечения за рубежом." },
        { question: "Нужно ли нотариальное заверение медицинских документов?", answer: "Зависит от требований принимающей стороны. Для визы и официального использования обычно требуется нотариальный перевод." },
        { question: "Переводите ли вы на корейский язык?", answer: "Да, мы работаем с корейским языком, что особенно важно для документов в корейские медицинские учреждения." },
        { question: "Как отправить медицинский документ?", answer: "Вы можете загрузить фото или скан через форму на сайте или отправить в Telegram." },
      ],
    },
    uz: {
      label: "Tibbiy tarjima",
      metaTitle: "Tibbiy hujjatlar tarjimasi — Namangan va Toshkent",
      metaDescription:
        "Namangan va Toshkentda tibbiy ma'lumotnomalar, tahlillar, xulosalar va klinikalar uchun hujjatlar tarjimasi.",
      h1: "Tibbiy hujjatlar tarjimasi",
      intro:
        "Tibbiy ma'lumotnomalar, tahlillar va xulosalarning professional tarjimasi. Rus, o'zbek, koreys va ingliz tillari bilan ishlaymiz.",
      serviceName: "Tibbiy hujjatlar tarjimasi",
      benefits: [
        "Tibbiy ma'lumotnoma va xulosalar tarjimasi",
        "Tahlil natijalari tarjimasi",
        "Koreys, ingliz, nemis tillari",
        "Kerak bo'lsa notarial tasdiqlash",
        "Ma'lumotlar maxfiyligi",
        "Hujjatlarni onlayn qabul qilish",
      ],
      sections: [
        {
          heading: "Tibbiy hujjatlar tarjimasi",
          paragraphs: [
            "Tibbiy tarjima alohida aniqlikni talab qiladi — chet elda tashxis va davolash to'g'riligi ko'pincha terminologiyaning to'g'riligiga bog'liq. Tibbiy ma'lumotnomalar, kasallik tarixidan ko'chirmalar, tahlil natijalari, shifokor xulosalari va boshqa tibbiy hujjatlarni tarjima qilamiz.",
            "Bunday tarjima chet elda davolanishda, tibbiy sug'urta rasmiylashtirishda, tibbiy ko'rsatmalar bo'yicha viza uchun hujjat topshirishda yoki xorijiy klinikalarga taqdim etishda ko'p kerak bo'ladi.",
          ],
        },
        {
          heading: "Maxfiylik va aniqlik",
          paragraphs: [
            "Mijozlarimizning tibbiy ma'lumotlari to'liq maxfiyligini kafolatlaymiz. Tarjima barcha terminologiya va tibbiy qisqartmalarni saqlagan holda bajariladi, hujjatni rasmiy ishlatish uchun kerak bo'lsa notarial tasdiqlanadi.",
          ],
        },
      ],
      faqs: [
        { question: "Qaysi tibbiy hujjatlarni tarjima qilasiz?", answer: "Tibbiy ma'lumotnomalar, tahlil natijalari, kasallik tarixidan ko'chirmalar, shifokor xulosalari, chet elda davolanish uchun hujjatlar." },
        { question: "Tibbiy hujjatlarni notarial tasdiqlash kerakmi?", answer: "Qabul qiluvchi tomon talabiga bog'liq. Viza va rasmiy foydalanish uchun odatda notarial tarjima talab qilinadi." },
        { question: "Koreys tiliga tarjima qilasizmi?", answer: "Ha, koreys tili bilan ishlaymiz, bu ayniqsa Koreya tibbiyot muassasalari uchun hujjatlarda muhim." },
        { question: "Tibbiy hujjatni qanday yuboraman?", answer: "Sayt orqali forma bilan rasm yoki skaner yuklashingiz yoki Telegram'ga yuborishingiz mumkin." },
      ],
    },
    en: {
      label: "Medical translation",
      metaTitle: "Medical Document Translation — Namangan and Tashkent",
      metaDescription:
        "Translation of medical certificates, test results, reports and documents for clinics in Namangan and Tashkent.",
      h1: "Translation of medical documents",
      intro:
        "Professional translation of medical certificates, test results and reports. We work with Russian, Uzbek, Korean and English.",
      serviceName: "Medical document translation",
      benefits: [
        "Translation of medical certificates and reports",
        "Translation of test results",
        "Korean, English, German languages",
        "Notarial certification if needed",
        "Data confidentiality",
        "Online document submission",
      ],
      sections: [
        {
          heading: "Translation of medical documents",
          paragraphs: [
            "Medical translation demands exceptional accuracy — correct terminology often determines the accuracy of diagnosis or treatment abroad. We translate medical certificates, discharge summaries, test results, doctors' reports and other medical records.",
            "Such translations are often needed for treatment abroad, medical insurance, visa applications on medical grounds, or for submission to foreign clinics.",
          ],
        },
        {
          heading: "Confidentiality and accuracy",
          paragraphs: [
            "We guarantee full confidentiality of our clients' medical information. Translation preserves all terminology and medical abbreviations and, if needed, is notarized for official use of the document.",
          ],
        },
      ],
      faqs: [
        { question: "Which medical documents do you translate?", answer: "Medical certificates, test results, discharge summaries, doctors' reports and documents for treatment abroad." },
        { question: "Do medical documents need notarization?", answer: "It depends on the receiving party's requirements. For a visa and official use a notarized translation is usually required." },
        { question: "Do you translate into Korean?", answer: "Yes, we work with Korean, which is especially important for documents for Korean medical institutions." },
        { question: "How do I send a medical document?", answer: "You can upload a photo or scan through the form on the website or send it on Telegram." },
      ],
    },
  },
};
