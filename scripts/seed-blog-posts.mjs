// Publishes the SEO articles below on the blog (Russian base text + Uzbek translation).
// Run once on the server from the site folder:   node scripts/seed-blog-posts.mjs
// A post whose slug already exists is left as it is, so running it again changes nothing.
// Afterwards, notify search engines:   SITEMAP_URL=http://127.0.0.1:3001/sitemap.xml node scripts/indexnow.mjs --apply
import { PrismaClient } from "@prisma/client";

const POSTS = [
  {
    slug: "notarialnyy-perevod-tsena-tashkent-namangan",
    ru: {
      title: "Сколько стоит нотариальный перевод в Ташкенте и Намангане",
      description:
        "Цены на нотариальный перевод документов в Ташкенте и Намангане: паспорт, диплом, свидетельства, справки. От чего зависит стоимость и сроки.",
      content: `Нотариальный перевод нужен почти всем, кто подаёт документы за границу: на визу, учёбу, работу или брак. Ниже — актуальные цены Lingua Translation и то, от чего зависит итоговая стоимость.

Цены на перевод документов

— Обычный перевод на английский язык — от 60 000 сум, 2–3 часа.
— Нотариальный перевод на английский язык — от 100 000 сум, 1–2 рабочих дня.
— Школьный аттестат с QR-кодом — 220 000 сум, 2–3 рабочих дня.
— Диплом колледжа или бакалавра — 270 000 сум.
— Свидетельство о рождении, свидетельство о браке — 250 000 сум.
— Справка о несудимости — 250 000 сум, 3–5 рабочих дней.
— Водительское удостоверение, трудовая книжка, кадастровые документы — 250 000 сум, 3–4 рабочих дня.

Цены одинаковые в офисах в Ташкенте и Намангане.

От чего зависит стоимость

1. Объём документа. Цены указаны за стандартный документ. Диплом с длинным приложением или многостраничная справка стоят дороже — менеджер назовёт цену до начала работы.
2. Язык. Английский, русский и узбекский — самые частые. Корейский, немецкий и китайский уточняйте у менеджера.
3. Нотариальное заверение. Нотариус заверяет подпись переводчика — это отдельный этап, поэтому нотариальный перевод дороже обычного.
4. Срочность. Если документ нужен быстрее, скажите об этом сразу: мы подскажем, возможно ли ускорить.

Нужен ли вам именно нотариальный перевод

Обычный перевод подходит для личного пользования и некоторых работодателей. Посольства, иностранные вузы и госорганы почти всегда требуют нотариальный перевод, а иногда — ещё и апостиль на оригинал документа. Уточните требования у принимающей стороны: так вы не переплатите и не потеряете время.

Как заказать

Выберите документ на странице «Заказать онлайн» на нашем сайте, загрузите скан и оплатите через Payme или Click. Работа начнётся сразу после оплаты, а о готовности придёт SMS. Можно также прийти в офис: Ташкент, Юнусабад, Богишамол, 21-Б, или Наманган, улица Бобуршох, 3.`,
      faq: [
        { question: "Сколько стоит нотариальный перевод паспорта?", answer: "Нотариальный перевод на английский — от 100 000 сум. Точную цену назовёт менеджер по фото документа." },
        { question: "Отличаются ли цены в Ташкенте и Намангане?", answer: "Нет, цены в обоих офисах одинаковые." },
        { question: "Можно ли оплатить перевод онлайн?", answer: "Да, через Payme или Click на странице «Заказать онлайн»." },
      ],
    },
    uz: {
      title: "Toshkent va Namanganda notarial tarjima narxi qancha",
      description:
        "Toshkent va Namanganda hujjatlarni notarial tarjima qilish narxlari: pasport, diplom, guvohnoma, ma'lumotnomalar. Narx va muddat nimaga bog'liq.",
      content: `Notarial tarjima chet elga hujjat topshiradigan deyarli har bir kishiga kerak bo'ladi: viza, o'qish, ish yoki nikoh uchun. Quyida Lingua Translation'ning joriy narxlari va yakuniy narx nimaga bog'liqligi.

Hujjatlar tarjimasi narxlari

— Ingliz tiliga oddiy tarjima — 60 000 so'mdan, 2–3 soat.
— Ingliz tiliga notarial tarjima — 100 000 so'mdan, 1–2 ish kuni.
— QR kodli maktab attestati — 220 000 so'm, 2–3 ish kuni.
— Kollej yoki bakalavr diplomi — 270 000 so'm.
— Tug'ilganlik va nikoh guvohnomasi — 250 000 so'm.
— Sudlanmaganlik ma'lumotnomasi — 250 000 so'm, 3–5 ish kuni.
— Haydovchilik guvohnomasi, mehnat daftarchasi, kadastr hujjatlari — 250 000 so'm, 3–4 ish kuni.

Narxlar Toshkent va Namangandagi ofislarda bir xil.

Narx nimaga bog'liq

1. Hujjat hajmi. Narxlar standart hujjat uchun. Uzun ilovali diplom yoki ko'p sahifali ma'lumotnoma qimmatroq — menejer narxni ishni boshlashdan oldin aytadi.
2. Til. Ingliz, rus va o'zbek tillari eng ko'p so'raladi. Koreys, nemis va xitoy tillarini menejerdan aniqlang.
3. Notarial tasdiq. Notarius tarjimon imzosini tasdiqlaydi — bu alohida bosqich, shuning uchun notarial tarjima oddiysidan qimmatroq.
4. Shoshilinchlik. Hujjat tezroq kerak bo'lsa, darhol ayting: tezlashtirish mumkinmi, aytib beramiz.

Sizga aynan notarial tarjima kerakmi

Oddiy tarjima shaxsiy foydalanish va ba'zi ish beruvchilar uchun yetarli. Elchixonalar, chet el universitetlari va davlat idoralari deyarli har doim notarial tarjima, ba'zan esa hujjat asliga apostil ham talab qiladi. Talablarni qabul qiluvchi tomondan aniqlang: ortiqcha pul to'lamaysiz va vaqt yo'qotmaysiz.

Qanday buyurtma berish mumkin

Saytimizdagi «Onlayn buyurtma» sahifasida hujjatni tanlang, skanerini yuklang va Payme yoki Click orqali to'lang. Ish to'lovdan so'ng darhol boshlanadi, tayyor bo'lganda SMS keladi. Ofisga ham kelishingiz mumkin: Toshkent, Yunusobod, Bog'ishamol, 21-B yoki Namangan, Boburshoh ko'chasi, 3.`,
      faq: [
        { question: "Pasportni notarial tarjima qilish qancha turadi?", answer: "Ingliz tiliga notarial tarjima — 100 000 so'mdan. Aniq narxni menejer hujjat rasmiga qarab aytadi." },
        { question: "Toshkent va Namanganda narxlar farq qiladimi?", answer: "Yo'q, ikkala ofisda narxlar bir xil." },
        { question: "Tarjimani onlayn to'lash mumkinmi?", answer: "Ha, «Onlayn buyurtma» sahifasida Payme yoki Click orqali." },
      ],
    },
  },
  {
    slug: "kak-zakazat-perevod-dokumenta-onlayn",
    ru: {
      title: "Как заказать перевод документа онлайн, не приезжая в офис",
      description:
        "Пошаговая инструкция: как заказать и оплатить перевод документа онлайн через Payme или Click и следить за статусом заказа.",
      content: `Чтобы перевести документ, не обязательно ехать в бюро переводов. В Lingua Translation весь заказ можно оформить с телефона за несколько минут.

Шаг 1. Выберите документ

Откройте страницу «Заказать онлайн» на сайте linguatranslation.uz и выберите документ из списка: диплом, аттестат, свидетельство о рождении или браке, справку, водительское удостоверение и другие. Для каждого документа сразу видны цена и срок.

Шаг 2. Загрузите скан или фото

Подойдёт PDF, JPG, PNG или Word до 15 МБ. Если страниц несколько, соберите их в один PDF. Фотографируйте при хорошем освещении, без бликов, чтобы были видны все печати и подписи.

Шаг 3. Укажите данные и офис

Введите имя, телефон и офис, где хотите забрать перевод: Ташкент или Наманган. Можно добавить Telegram — пришлём туда готовый файл — и комментарий, например как писать имя латиницей.

Шаг 4. Оплатите через Payme или Click

Сумма считается автоматически по прайсу. После оплаты работа начинается сразу. Если документ окажется объёмнее обычного, менеджер свяжется с вами до начала работы.

Как следить за заказом

После оплаты придёт SMS со ссылкой на заказ. По ней видно, на каком он этапе: принят, переводится или готов. Когда перевод будет готов, придёт ещё одно SMS. Потеряли ссылку — откройте страницу «Мой заказ», введите номер телефона и код из SMS.

Документа нет в списке? Оставьте заявку на сайте или напишите в Telegram — рассчитаем цену и пришлём ссылку на оплату.`,
      faq: [
        { question: "Какие файлы можно загрузить?", answer: "PDF, JPG, PNG или Word размером до 15 МБ." },
        { question: "Как узнать, что перевод готов?", answer: "Придёт SMS. Статус также виден по ссылке из SMS и на странице «Мой заказ»." },
        { question: "Что делать, если нужного документа нет в списке?", answer: "Оставьте заявку на сайте или напишите в Telegram — мы рассчитаем цену и пришлём ссылку на оплату." },
      ],
    },
    uz: {
      title: "Ofisga kelmasdan hujjat tarjimasiga onlayn buyurtma berish",
      description:
        "Bosqichma-bosqich: hujjat tarjimasiga onlayn buyurtma berish, Payme yoki Click orqali to'lash va buyurtma holatini kuzatish.",
      content: `Hujjatni tarjima qildirish uchun tarjima byurosiga borish shart emas. Lingua Translation'da butun buyurtmani telefondan bir necha daqiqada rasmiylashtirish mumkin.

1-qadam. Hujjatni tanlang

linguatranslation.uz saytidagi «Onlayn buyurtma» sahifasini oching va ro'yxatdan hujjatni tanlang: diplom, attestat, tug'ilganlik yoki nikoh guvohnomasi, ma'lumotnoma, haydovchilik guvohnomasi va boshqalar. Har bir hujjatning narxi va muddati darhol ko'rinadi.

2-qadam. Skaner yoki rasmni yuklang

PDF, JPG, PNG yoki Word, 15 MB gacha. Bir necha sahifa bo'lsa, ularni bitta PDF qiling. Barcha muhr va imzolar ko'rinishi uchun yorug' joyda, yaltirashsiz suratga oling.

3-qadam. Ma'lumotlaringiz va ofisni kiriting

Ismingiz, telefoningiz va tarjimani qayerdan olishingizni kiriting: Toshkent yoki Namangan. Telegram'ni ham qoldirsangiz, tayyor faylni o'sha yerga yuboramiz. Izohga, masalan, ismingiz lotincha qanday yozilishini yozishingiz mumkin.

4-qadam. Payme yoki Click orqali to'lang

Summa narxlar ro'yxati bo'yicha avtomatik hisoblanadi. To'lovdan so'ng ish darhol boshlanadi. Hujjat odatdagidan katta bo'lsa, menejer ishni boshlashdan oldin siz bilan bog'lanadi.

Buyurtmani qanday kuzatish mumkin

To'lovdan keyin buyurtma havolasi bilan SMS keladi. Unda buyurtma qaysi bosqichda ekani ko'rinadi: qabul qilindi, tarjima qilinmoqda yoki tayyor. Tarjima tayyor bo'lganda yana SMS keladi. Havolani yo'qotsangiz, «Buyurtmam» sahifasini oching, telefon raqamingiz va SMS'dagi kodni kiriting.

Hujjatingiz ro'yxatda yo'qmi? Saytda ariza qoldiring yoki Telegram'ga yozing — narxni hisoblab, to'lov havolasini yuboramiz.`,
      faq: [
        { question: "Qanday fayllarni yuklash mumkin?", answer: "PDF, JPG, PNG yoki Word, 15 MB gacha." },
        { question: "Tarjima tayyor bo'lganini qanday bilaman?", answer: "SMS keladi. Holatni SMS'dagi havola va «Buyurtmam» sahifasida ham ko'rasiz." },
        { question: "Kerakli hujjat ro'yxatda bo'lmasa-chi?", answer: "Saytda ariza qoldiring yoki Telegram'ga yozing — narxni hisoblab, to'lov havolasini yuboramiz." },
      ],
    },
  },
  {
    slug: "kakie-dokumenty-perevesti-dlya-ucheby-za-granitsey",
    ru: {
      title: "Какие документы перевести для учёбы за границей",
      description:
        "Список документов, которые обычно переводят для поступления в зарубежный вуз: диплом, аттестат, приложение, паспорт. Когда нужен нотариальный перевод и апостиль.",
      content: `Поступление в зарубежный вуз начинается с документов. Требования у каждого университета свои, но набор почти всегда похожий. Разберём, что обычно нужно перевести и как не ошибиться.

Документы, которые переводят чаще всего

— Школьный аттестат с приложением — для поступления на бакалавриат.
— Диплом колледжа или бакалавра с приложением (транскриптом оценок) — для поступления в магистратуру.
— Паспорт — для анкеты и визы.
— Свидетельство о рождении — некоторые вузы и посольства просят его для визы.
— Справка о несудимости — нужна для визы в ряд стран.
— Медицинские справки — если их требует вуз или страна.

Обычный или нотариальный перевод

Большинство вузов и посольств принимают только нотариальный перевод: нотариус заверяет подпись переводчика. Некоторые университеты принимают перевод от бюро переводов без нотариуса — это написано в требованиях к поступающим. Если требование не указано, выбирайте нотариальный перевод: его примут везде.

Нужен ли апостиль

Апостиль ставят на оригинал документа (или на нотариальную копию), чтобы его признали в другой стране. Для учёбы его чаще всего просят на диплом и аттестат. Нужен ли апостиль именно вам, зависит от страны и университета: уточните это в приёмной комиссии до перевода, потому что от этого зависит порядок оформления.

Как не потерять время

1. Сначала соберите требования вуза и посольства к документам.
2. Проверьте, как ваше имя написано в загранпаспорте: во всех переводах оно должно совпадать.
3. Переводите все документы в одном месте — так написание имён, названий вуза и предметов будет одинаковым.
4. Закладывайте запас по времени: перевод диплома с приложением и апостиль могут занять неделю и больше.

Lingua Translation переводит дипломы, аттестаты и приложения с сохранением названий предметов, оценок и часов, делает нотариальный перевод и помогает с апостилем. Заказ можно оформить онлайн или в офисах в Ташкенте и Намангане.`,
      faq: [
        { question: "Какие документы нужны для поступления за границу?", answer: "Обычно аттестат или диплом с приложением, паспорт, иногда свидетельство о рождении и справка о несудимости. Точный список даёт вуз." },
        { question: "Нужен ли нотариальный перевод диплома?", answer: "В большинстве случаев да. Если вуз не указал иное, выбирайте нотариальный перевод." },
        { question: "Сколько времени занимает перевод диплома с апостилем?", answer: "Закладывайте не меньше недели: перевод и апостиль оформляются по очереди." },
      ],
    },
    uz: {
      title: "Chet elda o'qish uchun qaysi hujjatlarni tarjima qilish kerak",
      description:
        "Chet el universitetiga kirish uchun odatda tarjima qilinadigan hujjatlar: diplom, attestat, ilova, pasport. Notarial tarjima va apostil qachon kerak.",
      content: `Chet el universitetiga kirish hujjatlardan boshlanadi. Har bir universitetning talablari o'ziga xos, lekin hujjatlar to'plami deyarli doim o'xshash. Odatda nimani tarjima qilish kerakligi va qanday xato qilmaslikni ko'rib chiqamiz.

Eng ko'p tarjima qilinadigan hujjatlar

— Maktab attestati ilovasi bilan — bakalavriatga kirish uchun.
— Kollej yoki bakalavr diplomi ilovasi (baholar transkripti) bilan — magistraturaga kirish uchun.
— Pasport — anketa va viza uchun.
— Tug'ilganlik haqidagi guvohnoma — ba'zi universitetlar va elchixonalar viza uchun so'raydi.
— Sudlanmaganlik ma'lumotnomasi — bir qator davlatlarga viza uchun kerak.
— Tibbiy ma'lumotnomalar — universitet yoki davlat talab qilsa.

Oddiy yoki notarial tarjima

Ko'pchilik universitet va elchixonalar faqat notarial tarjimani qabul qiladi: notarius tarjimon imzosini tasdiqlaydi. Ba'zi universitetlar notariussiz, tarjima byurosi tarjimasini ham qabul qiladi — bu abituriyentlarga qo'yiladigan talablarda yozilgan bo'ladi. Talab ko'rsatilmagan bo'lsa, notarial tarjimani tanlang: uni hamma joyda qabul qilishadi.

Apostil kerakmi

Apostil hujjat boshqa davlatda tan olinishi uchun hujjat asliga (yoki notarial nusxasiga) qo'yiladi. O'qish uchun uni ko'pincha diplom va attestatga so'rashadi. Sizga apostil kerakmi — davlat va universitetga bog'liq: buni tarjimadan oldin qabul komissiyasidan aniqlang, chunki rasmiylashtirish tartibi shunga bog'liq.

Vaqtni qanday tejash mumkin

1. Avval universitet va elchixonaning hujjatlarga talablarini to'plang.
2. Xorijiy pasportingizda ismingiz qanday yozilganini tekshiring: barcha tarjimalarda u bir xil bo'lishi kerak.
3. Barcha hujjatlarni bir joyda tarjima qildiring — shunda ismlar, universitet va fanlar nomlari bir xil yoziladi.
4. Vaqt zaxirasini qoldiring: ilovali diplom tarjimasi va apostil bir hafta va undan ko'proq vaqt olishi mumkin.

Lingua Translation diplom, attestat va ilovalarni fanlar nomlari, baholar va soatlarni saqlagan holda tarjima qiladi, notarial tarjima qiladi va apostil qo'yishda yordam beradi. Buyurtmani onlayn yoki Toshkent va Namangandagi ofislarda berish mumkin.`,
      faq: [
        { question: "Chet elda o'qishga kirish uchun qanday hujjatlar kerak?", answer: "Odatda ilovali attestat yoki diplom, pasport, ba'zan tug'ilganlik guvohnomasi va sudlanmaganlik ma'lumotnomasi. Aniq ro'yxatni universitet beradi." },
        { question: "Diplomni notarial tarjima qilish kerakmi?", answer: "Ko'p hollarda ha. Universitet boshqacha ko'rsatmagan bo'lsa, notarial tarjimani tanlang." },
        { question: "Diplom tarjimasi apostil bilan qancha vaqt oladi?", answer: "Kamida bir hafta zaxira qoldiring: tarjima va apostil navbatma-navbat rasmiylashtiriladi." },
      ],
    },
  },
];

const prisma = new PrismaClient();
try {
  for (const p of POSTS) {
    const existing = await prisma.blogPost.findUnique({ where: { slug: p.slug }, select: { id: true } });
    if (existing) {
      console.log(`skip (already exists): /blog/${p.slug}`);
      continue;
    }
    const now = new Date();
    await prisma.blogPost.create({
      data: {
        slug: p.slug,
        title: p.ru.title,
        description: p.ru.description,
        content: p.ru.content,
        faq: p.ru.faq,
        status: "published",
        publishedAt: now,
        translations: {
          create: [{ locale: "uz", title: p.uz.title, description: p.uz.description, content: p.uz.content, faq: p.uz.faq }],
        },
      },
    });
    console.log(`published: /blog/${p.slug}`);
  }
} finally {
  await prisma.$disconnect();
}
