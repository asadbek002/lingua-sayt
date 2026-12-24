# Карты, каталоги и отзывы: пакет для Lingua Translation

Карты (Google, Яндекс, 2ГИС) и каталоги стоят в выдаче выше сайтов почти по каждому запросу «перевод/tarjima + город». Клиент звонит прямо из карточки. Здесь всё, что нужно вставить, по порядку.

**Главное правило: везде одинаковые название, адрес и телефон (NAP).** Поисковики сверяют их между сайтом, картами и каталогами; расхождения снижают позиции.

| | Наманган | Ташкент |
|---|---|---|
| Название | Lingua Translation | Lingua Translation |
| Адрес (RU) | Наманган, улица Бобуршох, 3 | Ташкент, Юнусабадский район, улица Богишамол, 21-Б |
| Manzil (UZ) | Namangan, Boburshoh ko'chasi, 3 (mo'ljal: Andijon petak) | Toshkent, Yunusobod tumani, Bog'ishamol ko'chasi, 21-B |
| Телефон | +998 90 789 61 61 | +998 77 705 62 62 |
| Сайт | https://linguatranslation.uz/tarjima-namangan | https://linguatranslation.uz/tarjima-tashkent |
| Часы | 09:00–19:00 (дни недели укажите фактические) | 09:00–19:00 |
| Email | linguatranslation24@gmail.com | linguatranslation24@gmail.com |
| Telegram | https://t.me/linguatranslate1 | https://t.me/linguatranslate1 |

В названии не пишите ключевые слова («… бюро переводов Ташкент нотариальный перевод»): Google за это блокирует карточки. Только «Lingua Translation».

---

## 1. Google Business Profile (google.com/business) — для каждого офиса отдельно

1. Войдите тем же Google-аккаунтом, что и Search Console. Если карточка уже есть — «Заявить права», если нет — «Добавить компанию».
2. **Основная категория:** «Бюро переводов» (Translation service). Дополнительные — те, что Google предложит по словам «перевод», «легализация документов».
3. **Описание** (до 750 знаков; можно вставить RU или UZ):

RU:
> Lingua Translation — бюро переводов в Намангане и Ташкенте. Переводим паспорта, дипломы и аттестаты, свидетельства о рождении и браке, справки о несудимости, медицинские и другие официальные документы. Нотариальный перевод от 100 000 сум за 1–2 рабочих дня, обычный перевод на английский от 60 000 сум за 2–3 часа, помощь с апостилем. Языки: узбекский, русский, английский, корейский, немецкий, китайский. Заказ и оплата онлайн через Payme и Click на сайте linguatranslation.uz, статус заказа приходит по SMS.

UZ:
> Lingua Translation — Namangan va Toshkentdagi tarjima byurosi. Pasport, diplom va attestat, tug'ilganlik va nikoh guvohnomasi, sudlanmaganlik ma'lumotnomasi, tibbiy va boshqa rasmiy hujjatlarni tarjima qilamiz. Notarial tarjima 100 000 so'mdan 1–2 ish kunida, ingliz tiliga oddiy tarjima 60 000 so'mdan 2–3 soatda, apostil bo'yicha yordam. Tillar: o'zbek, rus, ingliz, koreys, nemis, xitoy. linguatranslation.uz saytida Payme va Click orqali onlayn buyurtma va to'lov, buyurtma holati SMS orqali.

4. **Услуги с ценами** (раздел «Услуги»):
   - Нотариальный перевод — от 100 000 сум
   - Перевод на английский язык — от 60 000 сум
   - Перевод диплома — 270 000 сум
   - Перевод школьного аттестата — от 220 000 сум
   - Перевод свидетельства о рождении / о браке — 250 000 сум
   - Перевод справки о несудимости — 250 000 сум
   - Перевод водительского удостоверения — 250 000 сум
   - Апостиль — от 220 000 сум
5. **Фото** (минимум 10): вход с вывеской (чтобы было легко найти), интерьер, сотрудники за работой, пример готового перевода (с закрытыми личными данными), логотип, обложка.
6. **Ссылка на отзывы:** в профиле «Попросить отзывы» → скопировать ссылку (вида `https://g.page/r/.../review`). Вставьте её на сервере в `.env`:
   ```
   GOOGLE_REVIEW_URL_NAMANGAN=https://g.page/r/...наманган.../review
   GOOGLE_REVIEW_URL_TASHKENT=https://g.page/r/...ташкент.../review
   ```
   После этого короткие ссылки **linguatranslation.uz/baho/namangan** и **linguatranslation.uz/baho/toshkent** ведут сразу на форму отзыва (до этого — на офис на карте). Их можно печатать на визитках и в QR-коде на стойке.
7. **Публикации:** раз в неделю короткий пост («Перевод диплома для учёбы в Корее — 2 дня», фото + кнопка «Заказать» на linguatranslation.uz/buyurtma). Активные карточки Google показывает выше.

## 2. Яндекс Бизнес (yandex.uz/sprav) и Яндекс.Вебмастер

1. Офис в Намангане на Яндекс.Картах уже есть — заявите права на карточку и заполните её так же, как Google (описание, услуги с ценами, фото, часы). Ташкентский офис добавьте как новую организацию.
2. **Яндекс.Вебмастер** (webmaster.yandex.ru): добавьте сайт https://linguatranslation.uz → способ подтверждения «Мета-тег» → скопируйте только значение `content="..."` и вставьте на сервере в `.env`:
   ```
   YANDEX_VERIFICATION=код_из_мета_тега
   ```
   Затем `npm run build && pm2 restart lingua-site --update-env` и нажмите «Проверить». После подтверждения в разделе «Индексирование → Файлы Sitemap» добавьте `https://linguatranslation.uz/sitemap.xml`, в «Региональность» укажите Узбекистан.

## 3. 2ГИС (2gis.uz)

Внизу сайта 2ГИС → «Добавить организацию» (или через приложение «2ГИС для бизнеса»). Для каждого офиса: те же название, адрес, телефон, рубрика «Бюро переводов», сайт, часы, фото.

## 4. Бесплатные каталоги

Каждая запись — ещё одна ссылка на сайт и ещё один источник звонков. Данные — из таблицы выше.

- goldenpages.uz — «Добавить компанию», рубрика «Бюро переводов» и «Нотариальное заверение переводов»
- yellowpages.uz — рубрики «Переводы» и «Нотариальные переводы», для Ташкента и Намангана
- top.uz — раздел «Переводы и легализация документов»
- OLX.uz — объявление в «Услуги → Услуги переводчиков» (по одному на город):

> **Нотариальный перевод документов — от 100 000 сум, 1–2 дня**
> Бюро переводов Lingua Translation (Ташкент, Юнусабад, Богишамол 21-Б / Наманган, Бобуршох 3). Переводим паспорта, дипломы, аттестаты, свидетельства, справки о несудимости. Обычный перевод на английский — от 60 000 сум за 2–3 часа. Помощь с апостилем. Языки: английский, русский, корейский, немецкий, китайский. Заказ и оплата онлайн: linguatranslation.uz/buyurtma. Тел.: +998 77 705 62 62 (Ташкент), +998 90 789 61 61 (Наманган).

## 5. Отзывы: как собирать каждый день

На картах выше стоят те, у кого больше свежих отзывов. Цель — 3–5 отзывов в неделю на каждый офис.

1. **При выдаче перевода** — попросить устно и показать QR-код на стойке (QR ведёт на linguatranslation.uz/baho/namangan или /baho/toshkent).
2. **SMS «перевод готов» со ссылкой на отзыв.** Зарегистрируйте в Eskiz ещё два шаблона:

   ```
   Lingua Translation: tarjimangiz tayyor, Toshkentdagi ofisimizdan olib ketishingiz mumkin. Baho bering: https://linguatranslation.uz/baho/toshkent
   ```
   ```
   Lingua Translation: tarjimangiz tayyor, Namangandagi ofisimizdan olib ketishingiz mumkin. Baho bering: https://linguatranslation.uz/baho/namangan
   ```
   Когда Eskiz их одобрит, добавьте на сервере в `.env` (в одинарных кавычках) и перезапустите сайт:
   ```
   ESKIZ_READY_TEXT='Lingua Translation: tarjimangiz tayyor, {office} olib ketishingiz mumkin. Baho bering: {review}'
   ```
   Сайт сам подставит офис и ссылку на его отзывы.
3. **Отвечать на каждый отзыв** в течение суток — и на хорошие, и на плохие. Это тоже учитывается в ранжировании.

Не покупайте отзывы и не просите сотрудников писать их: Google и Яндекс удаляют такие отзывы и понижают карточку.

## 6. После обновления сайта на сервере

```bash
cd /var/www/lingua-site
git pull origin main
npm run build
pm2 restart lingua-site --update-env
node scripts/seed-blog-posts.mjs                                   # публикует 3 новые статьи
SITEMAP_URL=http://127.0.0.1:3001/sitemap.xml node scripts/indexnow.mjs --apply   # сообщает Яндексу и Bing о новых страницах
```

В Google Search Console: «Проверка URL» → вставить https://linguatranslation.uz/notarial-tarjima-toshkent → «Запросить индексирование». То же для /tarjima-tashkent и трёх статей блога.

## 7. Что смотреть через месяц

- Search Console → «Эффективность»: показы и клики по запросам со словами «Ташкент/Toshkent».
- Позиции по запросам: «нотариальный перевод Ташкент», «notarial tarjima Toshkent», «бюро переводов Ташкент», «tarjima byurosi Toshkent», «перевод документов Наманган».
- Число отзывов и звонков из карточек Google и Яндекса (в их статистике).
