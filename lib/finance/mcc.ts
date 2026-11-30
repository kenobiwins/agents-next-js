import type { Language } from "@/lib/agents/config";

export type MccGroup =
  | "groceries"
  | "restaurants"
  | "transport"
  | "fuel"
  | "utilities"
  | "health"
  | "shopping"
  | "home"
  | "entertainment"
  | "travel"
  | "education"
  | "finance"
  | "transfers"
  | "cash"
  | "services"
  | "personal"
  | "auto"
  | "digital"
  | "government"
  | "charity"
  | "other";

export const GROUPS: Record<MccGroup, Record<Language, string>> = {
  groceries: { uk: "Продукти", en: "Groceries" },
  restaurants: { uk: "Кафе та ресторани", en: "Restaurants and cafes" },
  transport: { uk: "Транспорт", en: "Transport" },
  fuel: { uk: "Пальне", en: "Fuel" },
  utilities: { uk: "Комунальні послуги та зв’язок", en: "Utilities and telecom" },
  health: { uk: "Здоров’я та аптеки", en: "Health and pharmacy" },
  shopping: { uk: "Покупки", en: "Shopping" },
  home: { uk: "Дім, ремонт та житло", en: "Home, repairs and housing" },
  entertainment: { uk: "Розваги та дозвілля", en: "Entertainment and leisure" },
  travel: { uk: "Подорожі та готелі", en: "Travel and hotels" },
  education: { uk: "Освіта та діти", en: "Education and kids" },
  finance: { uk: "Фінансові послуги", en: "Financial services" },
  transfers: { uk: "Перекази", en: "Transfers" },
  cash: { uk: "Готівка", en: "Cash withdrawals" },
  services: { uk: "Послуги", en: "Services" },
  personal: { uk: "Краса та догляд", en: "Beauty and personal care" },
  auto: { uk: "Авто", en: "Car" },
  digital: { uk: "Цифрові сервіси та підписки", en: "Digital services and subscriptions" },
  government: { uk: "Держава, податки та штрафи", en: "Government, taxes and fines" },
  charity: { uk: "Благодійність та організації", en: "Charity and organizations" },
  other: { uk: "Інше", en: "Other" },
};

type Entry = [group: MccGroup, uk: string, en: string];

// Source: ISO 18245 merchant category codes. The Ukrainian wording is written
// to be readable by non-experts. To add or fix a code, edit one line here.
const CODES: Record<string, Entry> = {
  // Groceries
  "5411": ["groceries", "Супермаркети та продуктові магазини", "Supermarkets and grocery stores"],
  "5422": ["groceries", "М’ясні та рибні магазини", "Meat and fish shops"],
  "5441": ["groceries", "Кондитерські та солодощі", "Candy and confectionery"],
  "5451": ["groceries", "Молочні магазини", "Dairy shops"],
  "5462": ["groceries", "Пекарні", "Bakeries"],
  "5499": [
    "groceries",
    "Міні-маркети та магазини біля дому",
    "Convenience stores and specialty food",
  ],
  "5921": ["groceries", "Алкоголь, пиво та вино (магазини)", "Liquor, beer and wine stores"],

  // Restaurants
  "5811": ["restaurants", "Кейтеринг", "Catering"],
  "5812": ["restaurants", "Ресторани та кафе", "Restaurants and cafes"],
  "5813": ["restaurants", "Бари та нічні клуби", "Bars and nightclubs"],
  "5814": ["restaurants", "Фастфуд", "Fast food"],

  // Transport
  "4111": ["transport", "Міський транспорт (метро, трамвай, тролейбус)", "Local public transport"],
  "4112": ["transport", "Пасажирські залізничні перевезення", "Passenger railways"],
  "4121": ["transport", "Таксі та райдшерінг", "Taxi and ride-hailing"],
  "4131": ["transport", "Автобуси та маршрутки", "Buses and shuttles"],
  "4784": ["transport", "Платні дороги та мости", "Tolls and bridge fees"],
  "4789": ["transport", "Транспортні послуги", "Transportation services"],
  "7523": ["transport", "Паркування", "Parking"],

  // Fuel
  "5541": ["fuel", "АЗС", "Gas stations"],
  "5542": ["fuel", "АЗС самообслуговування", "Self-service fuel pumps"],
  "5983": ["fuel", "Пропан, дрова та вугілля", "Propane, firewood and coal"],

  // Utilities and telecom
  "4900": [
    "utilities",
    "Комунальні послуги (світло, газ, вода)",
    "Utilities (electricity, gas, water)",
  ],
  "4814": ["utilities", "Мобільний зв’язок та телефонія", "Mobile and telephone services"],
  "4812": ["utilities", "Телекомунікаційне обладнання", "Telecom equipment"],
  "4816": ["utilities", "Інтернет та мережеві послуги", "Internet and network services"],
  "4899": [
    "utilities",
    "Кабельне, супутникове ТБ та стрімінг",
    "Cable, satellite TV and streaming",
  ],

  // Health
  "5912": ["health", "Аптеки", "Pharmacies"],
  "5976": ["health", "Ортопедичні товари", "Orthopedic goods"],
  "5047": ["health", "Медичне обладнання та витратні матеріали", "Medical supplies"],
  "8011": ["health", "Лікарі", "Doctors"],
  "8021": ["health", "Стоматологи", "Dentists"],
  "8041": ["health", "Мануальні терапевти", "Chiropractors"],
  "8042": ["health", "Офтальмологи та оптометристи", "Eye doctors"],
  "8043": ["health", "Оптики (окуляри, лінзи)", "Opticians"],
  "8050": ["health", "Догляд та медсестринські послуги", "Nursing and personal care"],
  "8062": ["health", "Лікарні", "Hospitals"],
  "8071": ["health", "Медичні лабораторії", "Medical laboratories"],
  "8099": ["health", "Медичні послуги", "Medical services"],

  // Shopping
  "5300": ["shopping", "Гуртові магазини та склади", "Wholesale clubs"],
  "5310": ["shopping", "Дисконтні магазини", "Discount stores"],
  "5311": ["shopping", "Універмаги", "Department stores"],
  "5331": ["shopping", "Магазини фіксованих цін", "Variety stores"],
  "5399": ["shopping", "Універсальні магазини", "General merchandise"],
  "5611": ["shopping", "Чоловічий одяг", "Men’s clothing"],
  "5621": ["shopping", "Жіночий одяг", "Women’s clothing"],
  "5631": ["shopping", "Жіночі аксесуари", "Women’s accessories"],
  "5641": ["shopping", "Дитячий одяг", "Children’s clothing"],
  "5651": ["shopping", "Одяг для всієї родини", "Family clothing"],
  "5655": ["shopping", "Спортивний одяг", "Sports apparel"],
  "5661": ["shopping", "Взуття", "Shoes"],
  "5681": ["shopping", "Хутряні вироби", "Furs"],
  "5691": ["shopping", "Чоловічий і жіночий одяг", "Men’s and women’s clothing"],
  "5697": ["shopping", "Ательє та пошиття одягу", "Tailors"],
  "5699": ["shopping", "Одяг та аксесуари", "Apparel and accessories"],
  "5732": ["shopping", "Електроніка та техніка", "Electronics"],
  "5733": ["shopping", "Музичні інструменти", "Musical instruments"],
  "5734": ["shopping", "Комп’ютерне програмне забезпечення", "Computer software"],
  "5735": ["shopping", "Музичні записи", "Music and records"],
  "5931": ["shopping", "Секонд-хенд та вживані речі", "Second-hand goods"],
  "5932": ["shopping", "Антикваріат", "Antiques"],
  "5933": ["shopping", "Ломбарди", "Pawn shops"],
  "5940": ["shopping", "Велосипеди", "Bicycle shops"],
  "5941": ["shopping", "Спорттовари", "Sporting goods"],
  "5942": ["shopping", "Книгарні", "Bookstores"],
  "5943": ["shopping", "Канцелярія", "Stationery and office supplies"],
  "5944": ["shopping", "Ювелірні вироби та годинники", "Jewelry and watches"],
  "5945": ["shopping", "Іграшки та хобі", "Toys and hobbies"],
  "5946": ["shopping", "Фототовари", "Photo equipment"],
  "5947": ["shopping", "Подарунки та сувеніри", "Gifts and souvenirs"],
  "5948": ["shopping", "Сумки та шкіряні вироби", "Luggage and leather goods"],
  "5949": ["shopping", "Тканини та рукоділля", "Fabric and sewing"],
  "5950": ["shopping", "Скло та кришталь", "Glassware and crystal"],
  "5964": ["shopping", "Замовлення за каталогом", "Catalog orders"],
  "5965": ["shopping", "Каталоги та роздрібні магазини", "Catalog and retail"],
  "5969": ["shopping", "Інші онлайн-замовлення", "Other direct marketing"],
  "5970": ["shopping", "Товари для творчості", "Art and craft supplies"],
  "5972": ["shopping", "Колекційні марки та монети", "Stamps and coins"],
  "5973": ["shopping", "Релігійні товари", "Religious goods"],
  "5992": ["shopping", "Квіти", "Florists"],
  "5993": ["shopping", "Тютюнові вироби", "Tobacco shops"],
  "5994": ["shopping", "Преса та газетні кіоски", "Newsstands"],
  "5995": ["shopping", "Зоомагазини", "Pet shops"],
  "5999": ["shopping", "Спеціалізовані магазини (інше)", "Other specialty retail"],

  // Home and housing
  "5200": ["home", "Будівельні супермаркети та товари для дому", "Home improvement stores"],
  "5211": ["home", "Будівельні матеріали", "Building materials"],
  "5231": ["home", "Фарби, скло та шпалери", "Paint, glass and wallpaper"],
  "5251": ["home", "Інструменти та господарські товари", "Hardware"],
  "5261": ["home", "Садові центри та розсадники", "Garden centers"],
  "5712": ["home", "Меблі", "Furniture"],
  "5713": ["home", "Підлогові покриття", "Floor coverings"],
  "5714": ["home", "Штори та текстиль для дому", "Curtains and home textiles"],
  "5719": ["home", "Товари для дому", "Home furnishings"],
  "5722": ["home", "Побутова техніка", "Household appliances"],
  "6513": ["home", "Оренда житла та управління нерухомістю", "Rent and property management"],
  "1520": ["home", "Будівництво та ремонт житла", "Residential contractors"],
  "1711": ["home", "Сантехніка, опалення та кондиціонери", "Plumbing, heating and A/C"],
  "1731": ["home", "Електромонтажні роботи", "Electrical work"],
  "1740": ["home", "Мурування та плитка", "Masonry and tiling"],
  "1750": ["home", "Столярні роботи", "Carpentry"],
  "1761": ["home", "Покрівля та фасади", "Roofing and siding"],
  "1771": ["home", "Бетонні роботи", "Concrete work"],
  "1799": ["home", "Спеціалізовані будівельні роботи", "Specialty contractors"],

  // Entertainment
  "7832": ["entertainment", "Кінотеатри", "Movie theaters"],
  "7841": ["entertainment", "Прокат відео", "Video rental"],
  "7911": ["entertainment", "Танцювальні зали та студії", "Dance halls and studios"],
  "7922": ["entertainment", "Театри та квитки на події", "Theaters and event tickets"],
  "7929": ["entertainment", "Музиканти та гурти", "Bands and musicians"],
  "7932": ["entertainment", "Більярд", "Billiards"],
  "7933": ["entertainment", "Боулінг", "Bowling"],
  "7941": ["entertainment", "Спортивні заходи та арени", "Sports events and venues"],
  "7991": ["entertainment", "Туристичні атракції та виставки", "Tourist attractions and exhibits"],
  "7992": ["entertainment", "Гольф-клуби", "Golf courses"],
  "7994": ["entertainment", "Ігрові зали", "Video game arcades"],
  "7995": ["entertainment", "Азартні ігри, ставки та лотереї", "Gambling, betting and lotteries"],
  "7996": ["entertainment", "Парки розваг", "Amusement parks"],
  "7997": ["entertainment", "Спортивні та фітнес-клуби", "Sports and fitness clubs"],
  "7998": ["entertainment", "Акваріуми та дельфінарії", "Aquariums"],
  "7999": ["entertainment", "Розваги та відпочинок", "Recreation services"],

  // Personal care
  "5977": ["personal", "Косметика та парфумерія", "Cosmetics and perfume"],
  "7230": ["personal", "Перукарні та салони краси", "Hair and beauty salons"],
  "7297": ["personal", "Масаж", "Massage"],
  "7298": ["personal", "Спа та оздоровчі центри", "Spas and wellness"],

  // Travel
  "4411": ["travel", "Круїзи", "Cruises"],
  "4511": ["travel", "Авіакомпанії", "Airlines"],
  "4582": ["travel", "Аеропорти", "Airports"],
  "4722": ["travel", "Турагентства та організатори поїздок", "Travel agencies and tour operators"],
  "7011": ["travel", "Готелі та проживання", "Hotels and lodging"],
  "7012": ["travel", "Таймшер", "Timeshares"],
  "7032": ["travel", "Табори та бази відпочинку", "Camps and recreation bases"],
  "7033": ["travel", "Кемпінги", "Campgrounds"],
  "7512": ["travel", "Прокат автомобілів", "Car rental"],
  "7513": ["travel", "Прокат вантажівок і причепів", "Truck and trailer rental"],
  "7519": ["travel", "Прокат автобудинків", "RV rental"],

  // Education
  "8211": ["education", "Школи", "Schools"],
  "8220": ["education", "Університети та коледжі", "Universities and colleges"],
  "8241": ["education", "Заочні та дистанційні курси", "Correspondence courses"],
  "8244": ["education", "Ділові та секретарські курси", "Business schools"],
  "8249": ["education", "Професійні та ремісничі курси", "Vocational and trade schools"],
  "8299": ["education", "Курси та навчальні центри", "Courses and educational services"],
  "8351": ["education", "Дитячі садки та догляд за дітьми", "Child care"],

  // Cash, transfers and financial services
  "6010": ["cash", "Видача готівки у відділенні банку", "Cash at a bank branch"],
  "6011": ["cash", "Банкомат (зняття готівки)", "ATM cash withdrawal"],
  "4829": ["transfers", "Грошові перекази", "Money transfers"],
  "6536": ["transfers", "Перекази між картками (MoneySend)", "Card transfers (MoneySend)"],
  "6537": ["transfers", "Перекази між картками (MoneySend)", "Card transfers (MoneySend)"],
  "6538": ["transfers", "Перекази між картками (MoneySend)", "Card transfers (MoneySend)"],
  "6540": ["transfers", "Поповнення картки або гаманця", "Card or wallet top-up"],
  "6012": ["finance", "Банківські та фінансові послуги", "Banking and financial services"],
  "6051": ["finance", "Обмін валюти та грошові ордери", "Currency exchange and money orders"],
  "6211": ["finance", "Брокери та цінні папери", "Brokers and securities"],
  "6300": ["finance", "Страхування", "Insurance"],

  // Services
  "0742": ["services", "Ветеринарні послуги", "Veterinary services"],
  "4214": ["services", "Вантажні перевезення", "Freight and trucking"],
  "4215": ["services", "Кур’єрські послуги та пошта (посилки)", "Courier and parcel services"],
  "4225": ["services", "Склади та зберігання", "Warehousing and storage"],
  "7210": ["services", "Пральні та хімчистка", "Laundry and cleaning"],
  "7211": ["services", "Пральні", "Laundries"],
  "7216": ["services", "Хімчистка", "Dry cleaning"],
  "7221": ["services", "Фотостудії", "Photo studios"],
  "7277": ["services", "Консультації (психологи, тренінги)", "Counseling services"],
  "7311": ["services", "Реклама", "Advertising"],
  "7338": ["services", "Копіювання та друк", "Copying and printing"],
  "7349": ["services", "Клінінг та прибирання", "Cleaning services"],
  "7361": ["services", "Агенції з працевлаштування", "Employment agencies"],
  "7392": ["services", "Консалтинг та PR", "Consulting and PR"],
  "7394": ["services", "Оренда обладнання та інструментів", "Equipment rental"],
  "7399": ["services", "Бізнес-послуги (інше)", "Other business services"],
  "7622": ["services", "Ремонт електроніки", "Electronics repair"],
  "7623": ["services", "Ремонт кондиціонерів і холодильників", "A/C and refrigerator repair"],
  "7629": ["services", "Ремонт побутової техніки", "Appliance repair"],
  "7631": ["services", "Ремонт годинників і прикрас", "Watch and jewelry repair"],
  "7641": ["services", "Ремонт і перетяжка меблів", "Furniture repair"],
  "7699": ["services", "Ремонтні майстерні (інше)", "Other repair shops"],
  "8111": ["services", "Юридичні послуги", "Legal services"],
  "8911": ["services", "Архітектурні та інженерні послуги", "Architectural and engineering"],
  "8931": ["services", "Бухгалтерські та аудиторські послуги", "Accounting and auditing"],
  "8999": ["services", "Професійні послуги (інше)", "Other professional services"],

  // Car
  "5511": ["auto", "Автосалони (нові та вживані авто)", "Car dealers"],
  "5521": ["auto", "Автосалони (вживані авто)", "Used car dealers"],
  "5531": ["auto", "Автотовари для авто та дому", "Auto and home supply"],
  "5532": ["auto", "Шини", "Tire shops"],
  "5533": ["auto", "Автозапчастини та аксесуари", "Auto parts and accessories"],
  "5571": ["auto", "Мотоцикли", "Motorcycle dealers"],
  "5599": ["auto", "Інші транспортні засоби", "Other vehicle dealers"],
  "7531": ["auto", "Кузовний ремонт", "Auto body repair"],
  "7535": ["auto", "Автофарбування", "Auto paint shops"],
  "7538": ["auto", "СТО та автосервіси", "Auto service shops"],
  "7542": ["auto", "Автомийки", "Car washes"],
  "7549": ["auto", "Евакуація та буксирування", "Towing"],

  // Digital
  "5815": ["digital", "Цифрові медіа (книги, фільми, музика)", "Digital media"],
  "5816": ["digital", "Цифрові ігри", "Digital games"],
  "5817": ["digital", "Мобільні застосунки", "Mobile apps"],
  "5818": ["digital", "Цифрові товари та сервіси", "Digital goods"],
  "5968": ["digital", "Підписки та регулярні платежі", "Subscriptions"],
  "7372": ["digital", "Програмування та ІТ-послуги", "Software and IT services"],

  // Government
  "9211": ["government", "Судові збори", "Court costs"],
  "9222": ["government", "Штрафи", "Fines"],
  "9223": ["government", "Застава та поручительство", "Bail and bond payments"],
  "9311": ["government", "Податки", "Tax payments"],
  "9399": ["government", "Державні послуги", "Government services"],
  "9402": ["government", "Поштові послуги", "Postal services"],

  // Charity and organizations
  "8398": ["charity", "Благодійні організації та збори", "Charities and fundraisers"],
  "8641": ["charity", "Громадські організації", "Civic and social organizations"],
  "8661": ["charity", "Релігійні організації", "Religious organizations"],
  "8699": ["charity", "Членські організації", "Membership organizations"],
};

// Code ranges that ISO assigns to individual airlines, car rental brands and hotel chains.
const RANGES: { from: number; to: number; entry: Entry }[] = [
  { from: 3000, to: 3299, entry: ["travel", "Авіакомпанії", "Airlines"] },
  { from: 3351, to: 3441, entry: ["travel", "Прокат автомобілів", "Car rental"] },
  { from: 3501, to: 3838, entry: ["travel", "Готелі та проживання", "Hotels and lodging"] },
];

export type MccInfo = {
  code: string;
  group: MccGroup;
  groupLabel: string;
  label: string;
  known: boolean;
};

/** "5411", 5411, " 5411 " and Excel-mangled "742" (for 0742) all normalize to a 4-digit code. */
export function normalizeMcc(raw: unknown): string | null {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (!digits || digits.length > 4) return null;
  return digits.padStart(4, "0");
}

export function lookupMcc(raw: unknown, lang: Language): MccInfo | null {
  const code = normalizeMcc(raw);
  if (!code) return null;

  const n = Number(code);
  const entry = CODES[code] ?? RANGES.find((r) => n >= r.from && n <= r.to)?.entry;

  if (!entry) {
    return {
      code,
      group: "other",
      groupLabel: GROUPS.other[lang],
      label: lang === "uk" ? `Інше (MCC ${code})` : `Other (MCC ${code})`,
      known: false,
    };
  }

  const [group, uk, en] = entry;
  return {
    code,
    group,
    groupLabel: GROUPS[group][lang],
    label: lang === "uk" ? uk : en,
    known: true,
  };
}
