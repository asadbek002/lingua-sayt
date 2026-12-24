# Lingua Translation

Next.js 16 site for a translation bureau (Namangan / Tashkent) with a lead form and an admin panel.

## Setup

```bash
cp .env.example .env      # fill DATABASE_URL and ADMIN_PASSWORD at minimum
npm install               # also runs `prisma generate`
npx prisma migrate deploy # create tables
npm run dev
```

## Admin panel

`/admin` — log in with `ADMIN_PASSWORD`. Sections: applications (filters, search, pagination, file viewer),
blog, SEO/AI tools, Google Business.

If login says "ADMIN_PASSWORD is not set", add the variable to your hosting environment and redeploy.
If the applications page shows a database error, check `DATABASE_URL` and run `npx prisma migrate deploy`.

## Notes

- Uploaded files are stored on local disk (`uploads/`). On serverless / ephemeral hosting switch
  `storageService` to S3/R2 — files are lost on redeploy otherwise.
- The in-memory rate limiter is per-process.

## Content agent

The agent drafts content; nothing is published without approval in the admin panel.

- **Blog** (`job=blog`): picks the next topic from `src/data/agentTopics.ts` that is not in the blog yet, writes the article in Russian from a fixed fact sheet (prices, terms, official apostille rules), translates it to Uzbek and English and saves it as a **draft** in `/admin/blog`.
- **Google Business** (`job=gbp`): drafts one post per office, rotating through `GBP_TOPICS`; approve on `/admin/agent`.
- **Telegram channel**: when a blog post is published for the first time, an announcement (uz + ru) is drafted on `/admin/agent`.
- **Instagram reels** (`job=reel`): a weekly ready-to-shoot script (hook, presenter text uz + ru, captions, post description) to produce in an AI-video tool.
- **AI photos for the Telegram channel**: with `GEMINI_API_KEY` set, each channel announcement gets a modern text-free photo from Gemini (`IMAGE_MODEL`, default `gemini-nano-banana-2.1`) with the logo and headline composited on top; stored in `uploads/agent/`. Without the key, or if generation fails, the branded card is used.
- **Images**: Google Business posts and channel announcements get a branded card (`/api/agent/card/task/<id>.jpg`); blog posts get a cover and link preview (`/api/agent/card/post/<slug>.jpg`). Rendered with sharp: the server needs a font with Cyrillic, e.g. `apt install fonts-dejavu-core`.
- Every new draft is announced in the staff chat (`TELEGRAM_ADMIN_CHAT_IDS`).

Environment (`.env`):

```
AGENT_CRON_SECRET=<long random string>   # sent by the cron as the x-agent-secret header
TELEGRAM_CHANNEL_ID=@your_channel        # the bot must be an admin of the channel; leave empty to disable announcements
```

Schedule (server crontab, `Asia/Tashkent`): 2 articles and 3 rounds of Google Business posts a week.

```
0 10 * * 2,5   curl -s -X POST -H "x-agent-secret: $AGENT_CRON_SECRET" "http://127.0.0.1:3001/api/agent/run?job=blog"
0 11 * * 1,3,6 curl -s -X POST -H "x-agent-secret: $AGENT_CRON_SECRET" "http://127.0.0.1:3001/api/agent/run?job=gbp"
0 10 * * 4     curl -s -X POST -H "x-agent-secret: $AGENT_CRON_SECRET" "http://127.0.0.1:3001/api/agent/run?job=reel"
```

## Online payments (Payme, Click)

Clients pay directly to the company account through Payme and Click; there is no intermediary.

How it works:

**Self-service order** — `/buyurtma` (linked from the header and from every price card):
the client picks a document from the price list (`orderableItems` in `src/data/priceList.ts`: translation items
with a fixed regular price), the number of documents, uploads a scan and leaves name, phone and pickup office.
The server prices the order from the price list (never from the browser), creates the application
(source `ONLINE_ORDER`) with its invoice and sends the client to `/pay/<token>`. After payment the same page
shows the order's progress (accepted → translating → ready), driven by the application status in the admin panel.
Documents not on the list go through the regular application form.

**Invoice from the admin panel** — for orders priced individually:

1. In `/admin/applications` the admin clicks **Выставить счёт (Payme / Click)** on an application and enters the amount.
   A link `https://<site>/pay/<token>` is created and a ready message for the client (uz + ru) is copied to the clipboard.
2. The client opens the link, sees the amount and pays with the Payme or Click button.
3. Payme / Click call the site; the invoice becomes **Оплачен** and the staff chat (`TELEGRAM_ADMIN_CHAT_IDS`) gets a notice.
   A refund made in the Payme cabinet marks the invoice **Возврат**. An unpaid invoice can be cancelled from the admin panel.

Setup in the payment cabinets (the company signs the contract with each provider itself):

- **Payme Business** (cashbox): endpoint URL `https://<site>/api/payments/payme`; account field name **`order_id`**.
  Test first with the test key and `PAYME_CHECKOUT_URL=https://test.paycom.uz` in the Payme sandbox, then switch to the
  production key and remove `PAYME_CHECKOUT_URL`.
- **Click merchant cabinet** (service): Prepare URL and Complete URL are both `https://<site>/api/payments/click`.

Environment (`.env`):

```
PAYME_MERCHANT_ID=<cashbox id>
PAYME_KEY='<cashbox key>'               # in single quotes (keys may contain # or %); test key while testing in the sandbox
# PAYME_CHECKOUT_URL=https://test.paycom.uz   # sandbox only
# Fiscal receipt data (required if the cashbox has fiscalization on): IKPU code and package code from tasnif.soliq.uz
PAYME_IKPU_CODE=
PAYME_PACKAGE_CODE=
PAYME_VAT_PERCENT=0

CLICK_SERVICE_ID=<service id>
CLICK_MERCHANT_ID=<merchant id>
CLICK_SECRET_KEY=<secret key>
```

`NEXT_PUBLIC_SITE_URL` must be the public https address: it is used in the payment links and return URLs.
Run `npx prisma migrate deploy` after updating (adds the `Invoice`, `PaymentTransaction` and `PaymentKey` tables).

When Payme changes the cashbox key itself (its `ChangePassword` call), the new key is stored in the `PaymentKey` table
and used instead of `PAYME_KEY`. Putting a different key into `.env` (e.g. switching from the test key to the production
key) overrides the stored one again, so `.env` stays the way to set the key by hand.

## Order lookup by phone (Eskiz SMS)

`/buyurtmam`: the client enters the phone number from their order, gets a 6-digit code by SMS and sees all their
orders with their status and payment links (pay a pending invoice, reopen a paid one). Linked from the header,
the footer and the pay page.

- A code is sent only if some application was placed with that number (matched on the last 9 digits, however it was
  typed); the answer is the same either way, so the page never reveals whether a number has orders.
- A code lives 5 minutes and allows 5 tries; a new one can be asked after 60 s, at most 5 an hour per number.

Environment (`.env`), the same Eskiz account as another project can be used:

```
ESKIZ_EMAIL=<login email of the Eskiz account>
ESKIZ_PASSWORD='<secret key from the Eskiz cabinet>'
# ESKIZ_FROM=4546                        # sender name, if the account has its own
# ESKIZ_CODE_TEXT="Lingua Translation: buyurtmalaringizni ko'rish uchun kod: {code}. Kodni hech kimga bermang."
```

Eskiz sends only texts that match a template approved in its cabinet: register the code text (with the code as the
variable) before going live; `ESKIZ_CODE_TEXT` must then be exactly that text with `{code}` in place of the code.
Run `npx prisma migrate deploy` (adds the `PhoneCode` table).

### SMS to the client about their order

With Eskiz configured, the client gets an SMS (to the phone in the application, Uzbek numbers only):

| When | Text (default) | Override |
|---|---|---|
| Staff create an invoice in the admin panel ("SMS клиенту" ticked, the default) | `Lingua Translation: tarjima uchun {amount} so'm to'lov (hisob {number}). Onlayn to'lash: {link}` | `ESKIZ_INVOICE_TEXT` |
| An invoice is paid (Payme or Click) | `Lingua Translation: to'lovingiz qabul qilindi, {amount} so'm (hisob {number}). Buyurtma holati: {link}` | `ESKIZ_PAID_TEXT` |
| Staff set the application to "Завершена" (only the first time) | `Lingua Translation: tarjimangiz tayyor. {office} olib ketishingiz mumkin. Tel: {phone}` | `ESKIZ_READY_TEXT` |

`{link}` is the invoice's `/pay/...` page; `{office}`/`{phone}` follow the application's office. The defaults fit in one
SMS (GSM alphabet, at most 160 characters: avoid `№` and Cyrillic, which cut an SMS to 70). Each text needs its own
approved template in Eskiz; if Eskiz words it differently, put the approved wording in the override variable with the
placeholders in place of the values. Eskiz refuses some words in templates, among them `payme` and `click`:
leave payment system names out of the texts. A failed SMS never blocks a payment or an admin action: it is logged
(`[clientSms]`), and in the admin panel the invoice form says the SMS did not go.


## Local SEO

See [docs/local-seo.md](docs/local-seo.md): texts for Google Business Profile, Yandex, 2GIS, directories and OLX, the
review routine and the steps after a deploy. Related settings:

```
YANDEX_VERIFICATION=<content of the Yandex.Webmaster meta tag>
GOOGLE_REVIEW_URL_NAMANGAN=<"ask for reviews" link of the Namangan Google Business Profile>
GOOGLE_REVIEW_URL_TASHKENT=<same for Tashkent>
```

`/baho/namangan` and `/baho/toshkent` redirect to those review links (to the office on the map until they are set);
`{review}` in the SMS texts is the office's short link. `node scripts/seed-blog-posts.mjs` publishes the SEO articles
once (existing slugs are skipped).
