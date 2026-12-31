type I18n = { ru: string; uz: string; en: string };

export type Office = {
  city: string;
  cityI18n: I18n;
  label: string;
  street: string;
  /** Full postal address for the contact card, per language. */
  address: I18n;
  /** A landmark visitors can look for. Leave undefined when it is not known — never guess one. */
  landmark?: I18n;
  /**
   * Photo of the office entrance. Put the file under /public/offices/ and set the path here,
   * e.g. "/offices/tashkent-entrance.jpg" or "/offices/namangan-entrance.jpg". Not rendered while unset.
   */
  entrancePhoto?: string;
  geo: { latitude: number; longitude: number };
  phone: string;
  mapUrl: string;
};

/** Google Maps turn-by-turn directions to the office, from wherever the visitor is. */
export const directionsUrl = (office: Pick<Office, "geo">) =>
  `https://www.google.com/maps/dir/?api=1&destination=${office.geo.latitude},${office.geo.longitude}`;

const offices: Office[] = [
  {
    city: "Наманган",
    cityI18n: { ru: "Наманган", uz: "Namangan", en: "Namangan" },
    label: "Офис Наманган",
    street: "Boburshoh ko'chasi, 3",
    address: {
      ru: "г. Наманган, ул. Бобуршох, 3",
      uz: "Namangan sh., Boburshoh ko'chasi, 3",
      en: "3 Boburshoh Street, Namangan",
    },
    // landmark: unknown for Namangan — add it here once the office confirms one.
    geo: { latitude: 40.99535021534623, longitude: 71.67520928895642 },
    phone: "+998907896161",
    mapUrl: "https://share.google/3bw25bEt6zSrWTExK",
  },
  {
    city: "Ташкент",
    cityI18n: { ru: "Ташкент", uz: "Toshkent", en: "Tashkent" },
    label: "Офис Ташкент",
    street: "Bog'ishamol ko'chasi, 21-B",
    address: {
      ru: "г. Ташкент, ул. Богишамол, 21-Б",
      uz: "Toshkent sh., Bog'ishamol ko'chasi, 21-B",
      en: "21-B Bogishamol Street, Tashkent",
    },
    landmark: { ru: "Юнусабадский район", uz: "Yunusobod tumani", en: "Yunusabad district" },
    geo: { latitude: 41.356675141537664, longitude: 69.33510884098393 },
    phone: "+998777056262",
    mapUrl: "https://maps.app.goo.gl/soFBYrAZFcixWNaC8",
  },
];

export const company = {
  name: "Lingua Translation",
  legalName: "LINGUA TRANSLATION",
  slogan: "Tezkor va sifatli tarjima xizmatlari",
  description:
    "Lingua Translation — бюро переводов, которое оказывает услуги письменного, нотариального, медицинского перевода, апостиля и перевода официальных документов.",

  email: "linguatranslation24@gmail.com",

  workingHours: "09:00–19:00",

  phones: [
    {
      city: "Наманган",
      cityI18n: { ru: "Наманган", uz: "Namangan", en: "Namangan" },
      phone: "+998907896161",
      label: "Офис Наманган",
    },
    {
      city: "Ташкент",
      cityI18n: { ru: "Ташкент", uz: "Toshkent", en: "Tashkent" },
      phone: "+998777056262",
      label: "Офис Ташкент",
    },
  ],

  offices,

  socialLinks: {
    instagram: "https://www.instagram.com/lingua_translation1/",
    telegram: "https://t.me/linguatranslate1",
  },

  servicesUz: [
    "Notarial tarjima",
    "Apostil",
    "Diplom, metrka, nikoh guvohnomasi va barcha hujjatlar tarjimasi",
    "Tibbiy hujjatlar tarjimasi",
    "Tezkor va sifatli xizmat",
  ],
};
