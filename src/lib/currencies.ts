export interface Currency {
  code: string;
  name: string;
  en: string;
  symbol: string;
}

export const DEFAULT_CURRENCY = 'MAD';

/** Featured currencies shown first in the dropdown. */
export const FEATURED_CURRENCY_CODES = [
  'MAD', 'DZD', 'TND', 'EUR', 'USD', 'GBP', 'SAR', 'AED', 'QAR', 'KWD', 'EGP', 'CHF', 'CAD', 'JPY', 'CNY',
];

/** ISO 4217 world currencies (circulating fiat + major precious metals). */
export const CURRENCIES: Currency[] = [
  { code: 'MAD', name: 'درهم مغربي', en: 'Moroccan Dirham', symbol: 'د.م.' },
  { code: 'DZD', name: 'دينار جزائري', en: 'Algerian Dinar', symbol: 'دج' },
  { code: 'TND', name: 'دينار تونسي', en: 'Tunisian Dinar', symbol: 'د.ت' },
  { code: 'EUR', name: 'يورو', en: 'Euro', symbol: '€' },
  { code: 'USD', name: 'دولار أمريكي', en: 'US Dollar', symbol: '$' },
  { code: 'GBP', name: 'جنيه إسترليني', en: 'British Pound', symbol: '£' },
  { code: 'SAR', name: 'ريال سعودي', en: 'Saudi Riyal', symbol: 'ر.س' },
  { code: 'AED', name: 'درهم إماراتي', en: 'UAE Dirham', symbol: 'د.إ' },
  { code: 'QAR', name: 'ريال قطري', en: 'Qatari Riyal', symbol: 'ر.ق' },
  { code: 'KWD', name: 'دينار كويتي', en: 'Kuwaiti Dinar', symbol: 'د.ك' },
  { code: 'EGP', name: 'جنيه مصري', en: 'Egyptian Pound', symbol: 'ج.م' },
  { code: 'CHF', name: 'فرنك سويسري', en: 'Swiss Franc', symbol: 'Fr' },
  { code: 'CAD', name: 'دولار كندي', en: 'Canadian Dollar', symbol: 'C$' },
  { code: 'AUD', name: 'دولار أسترالي', en: 'Australian Dollar', symbol: 'A$' },
  { code: 'NZD', name: 'دولار نيوزيلندي', en: 'New Zealand Dollar', symbol: 'NZ$' },
  { code: 'JPY', name: 'ين ياباني', en: 'Japanese Yen', symbol: '¥' },
  { code: 'CNY', name: 'يوان صيني', en: 'Chinese Yuan', symbol: '¥' },
  { code: 'HKD', name: 'دولار هونغ كونغ', en: 'Hong Kong Dollar', symbol: 'HK$' },
  { code: 'SGD', name: 'دولار سنغافوري', en: 'Singapore Dollar', symbol: 'S$' },
  { code: 'INR', name: 'روبية هندية', en: 'Indian Rupee', symbol: '₹' },
  { code: 'PKR', name: 'روبية باكستانية', en: 'Pakistani Rupee', symbol: '₨' },
  { code: 'BDT', name: 'تاكا بنغلاديشي', en: 'Bangladeshi Taka', symbol: '৳' },
  { code: 'LKR', name: 'روبية سريلانكية', en: 'Sri Lankan Rupee', symbol: 'Rs' },
  { code: 'NPR', name: 'روبية نيبالية', en: 'Nepalese Rupee', symbol: 'रू' },
  { code: 'KRW', name: 'وون كوري جنوبي', en: 'South Korean Won', symbol: '₩' },
  { code: 'KPW', name: 'وون كوري شمالي', en: 'North Korean Won', symbol: '₩' },
  { code: 'THB', name: 'بات تايلاندي', en: 'Thai Baht', symbol: '฿' },
  { code: 'VND', name: 'دونغ فيتنامي', en: 'Vietnamese Dong', symbol: '₫' },
  { code: 'IDR', name: 'روبية إندونيسية', en: 'Indonesian Rupiah', symbol: 'Rp' },
  { code: 'MYR', name: 'رينغيت ماليزي', en: 'Malaysian Ringgit', symbol: 'RM' },
  { code: 'PHP', name: 'بيزو فلبيني', en: 'Philippine Peso', symbol: '₱' },
  { code: 'MMK', name: 'كيّات ميانماري', en: 'Myanmar Kyat', symbol: 'K' },
  { code: 'KHR', name: 'رييل كمبودي', en: 'Cambodian Riel', symbol: '៛' },
  { code: 'LAK', name: 'كيب لاوسي', en: 'Lao Kip', symbol: '₭' },
  { code: 'MNT', name: 'توغروغ منغولي', en: 'Mongolian Tugrik', symbol: '₮' },
  { code: 'TWD', name: 'دولار تايواني', en: 'New Taiwan Dollar', symbol: 'NT$' },
  { code: 'MOP', name: 'باتاكا ماكاوي', en: 'Macanese Pataca', symbol: 'MOP$' },
  { code: 'BND', name: 'دولار بروناي', en: 'Brunei Dollar', symbol: 'B$' },
  { code: 'FJD', name: 'دولار فيجي', en: 'Fijian Dollar', symbol: 'FJ$' },
  { code: 'PGK', name: 'كينا بابوا غينيا الجديدة', en: 'Papua New Guinean Kina', symbol: 'K' },
  { code: 'VUV', name: 'فاتو فانواتو', en: 'Vanuatu Vatu', symbol: 'Vt' },
  { code: 'WST', name: 'تالا ساموا', en: 'Samoan Tala', symbol: 'WS$' },
  { code: 'TOP', name: 'باانغا تونغا', en: 'Tongan Paʻanga', symbol: 'T$' },
  { code: 'SBD', name: 'دولار جزر سليمان', en: 'Solomon Islands Dollar', symbol: 'SI$' },
  { code: 'XPF', name: 'فرنك بولينيزيا الفرنسية', en: 'CFP Franc', symbol: '₣' },
  { code: 'XOF', name: 'فرنك غرب أفريقيا (CFA)', en: 'West African CFA Franc', symbol: 'F CFA' },
  { code: 'XAF', name: 'فرنك وسط أفريقيا (CFA)', en: 'Central African CFA Franc', symbol: 'FCFA' },
  { code: 'XCD', name: 'دولار شرق الكاريبي', en: 'East Caribbean Dollar', symbol: 'EC$' },
  { code: 'ILS', name: 'شيكل إسرائيلي', en: 'Israeli New Shekel', symbol: '₪' },
  { code: 'JOD', name: 'دينار أردني', en: 'Jordanian Dinar', symbol: 'د.أ' },
  { code: 'LBP', name: 'ليرة لبنانية', en: 'Lebanese Pound', symbol: 'ل.ل' },
  { code: 'SYP', name: 'ليرة سورية', en: 'Syrian Pound', symbol: 'ل.س' },
  { code: 'IQD', name: 'دينار عراقي', en: 'Iraqi Dinar', symbol: 'د.ع' },
  { code: 'IRR', name: 'ريال إيراني', en: 'Iranian Rial', symbol: '﷼' },
  { code: 'OMR', name: 'ريال عُماني', en: 'Omani Rial', symbol: 'ر.ع.' },
  { code: 'BHD', name: 'دينار بحريني', en: 'Bahraini Dinar', symbol: 'د.ب' },
  { code: 'YER', name: 'ريال يمني', en: 'Yemeni Rial', symbol: 'ر.ي' },
  { code: 'TRY', name: 'ليرة تركية', en: 'Turkish Lira', symbol: '₺' },
  { code: 'AZN', name: 'مانات أذربيجاني', en: 'Azerbaijani Manat', symbol: '₼' },
  { code: 'GEL', name: 'لاري جورجي', en: 'Georgian Lari', symbol: '₾' },
  { code: 'AMD', name: 'درام أرمني', en: 'Armenian Dram', symbol: '֏' },
  { code: 'RUB', name: 'روبل روسي', en: 'Russian Ruble', symbol: '₽' },
  { code: 'BYN', name: 'روبل بيلاروسي', en: 'Belarusian Ruble', symbol: 'Br' },
  { code: 'UAH', name: 'غريفنا أوكرانية', en: 'Ukrainian Hryvnia', symbol: '₴' },
  { code: 'PLN', name: 'زلوتي بولندي', en: 'Polish Zloty', symbol: 'zł' },
  { code: 'CZK', name: 'كورونا تشيكية', en: 'Czech Koruna', symbol: 'Kč' },
  { code: 'HUF', name: 'فورينت مجري', en: 'Hungarian Forint', symbol: 'Ft' },
  { code: 'RON', name: 'ليو روماني', en: 'Romanian Leu', symbol: 'lei' },
  { code: 'BGN', name: 'ليف بلغاري', en: 'Bulgarian Lev', symbol: 'лв' },
  { code: 'RSD', name: 'دينار صربي', en: 'Serbian Dinar', symbol: 'дин' },
  { code: 'MKD', name: 'دينار مقدوني', en: 'Macedonian Denar', symbol: 'ден' },
  { code: 'ALL', name: 'ليك ألباني', en: 'Albanian Lek', symbol: 'L' },
  { code: 'BAM', name: 'مارك بوسني', en: 'Bosnia-Herzegovina Convertible Mark', symbol: 'KM' },
  { code: 'MDL', name: 'ليو مولدوفي', en: 'Moldovan Leu', symbol: 'L' },
  { code: 'SEK', name: 'كرونة سويدية', en: 'Swedish Krona', symbol: 'kr' },
  { code: 'NOK', name: 'كرونة نرويجية', en: 'Norwegian Krone', symbol: 'kr' },
  { code: 'DKK', name: 'كرونة دنماركية', en: 'Danish Krone', symbol: 'kr' },
  { code: 'ISK', name: 'كرونة آيسلندية', en: 'Icelandic Króna', symbol: 'kr' },
  { code: 'GBP', name: 'جنيه إسترليني', en: 'British Pound', symbol: '£' },
  { code: 'GIP', name: 'جنيه جبل طارق', en: 'Gibraltar Pound', symbol: '£' },
  { code: 'FKP', name: 'جنيه جزر فوكلاند', en: 'Falkland Islands Pound', symbol: '£' },
  { code: 'SHP', name: 'جنيه سانت هيلينا', en: 'Saint Helena Pound', symbol: '£' },
  { code: 'ZAR', name: 'راند جنوب أفريقي', en: 'South African Rand', symbol: 'R' },
  { code: 'NGN', name: 'نايرا نيجيرية', en: 'Nigerian Naira', symbol: '₦' },
  { code: 'GHS', name: 'سيدي غاني', en: 'Ghanaian Cedi', symbol: '₵' },
  { code: 'KES', name: 'شلينغ كيني', en: 'Kenyan Shilling', symbol: 'KSh' },
  { code: 'TZS', name: 'شلينغ تنزاني', en: 'Tanzanian Shilling', symbol: 'TSh' },
  { code: 'UGX', name: 'شلينغ أوغندي', en: 'Ugandan Shilling', symbol: 'USh' },
  { code: 'ETB', name: 'بير إثيوبي', en: 'Ethiopian Birr', symbol: 'Br' },
  { code: 'EGP', name: 'جنيه مصري', en: 'Egyptian Pound', symbol: 'ج.م' },
  { code: 'LYD', name: 'دينار ليبي', en: 'Libyan Dinar', symbol: 'ل.د' },
  { code: 'SDG', name: 'جنيه سوداني', en: 'Sudanese Pound', symbol: 'ج.س' },
  { code: 'SOS', name: 'شلينغ صومالي', en: 'Somali Shilling', symbol: 'Sh' },
  { code: 'ERN', name: 'ناكفا إريتري', en: 'Eritrean Nakfa', symbol: 'Nfk' },
  { code: 'DJF', name: 'فرنك جيبوتي', en: 'Djiboutian Franc', symbol: 'Fdj' },
  { code: 'GMD', name: 'دالاسي غامبي', en: 'Gambian Dalasi', symbol: 'D' },
  { code: 'GNF', name: 'فرنك غيني', en: 'Guinean Franc', symbol: 'FG' },
  { code: 'SLE', name: 'ليون سيراليوني', en: 'Sierra Leonean Leone', symbol: 'Le' },
  { code: 'LRD', name: 'دولار ليبيري', en: 'Liberian Dollar', symbol: '$' },
  { code: 'CVE', name: 'إسكودو كابفيردي', en: 'Cabo Verde Escudo', symbol: '$' },
  { code: 'MUR', name: 'روبية موريشيوسية', en: 'Mauritian Rupee', symbol: '₨' },
  { code: 'MVR', name: 'روبية مالديفية', en: 'Maldivian Rufiyaa', symbol: 'Rf' },
  { code: 'MWK', name: 'كواشا ملاوية', en: 'Malawian Kwacha', symbol: 'MK' },
  { code: 'ZMW', name: 'كواشا زامبي', en: 'Zambian Kwacha', symbol: 'ZK' },
  { code: 'ZWL', name: 'دولار زيمبابوي', en: 'Zimbabwean Dollar', symbol: '$' },
  { code: 'MGA', name: 'أرياري مدغشقري', en: 'Malagasy Ariary', symbol: 'Ar' },
  { code: 'KMF', name: 'فرنك جزر القمر', en: 'Comorian Franc', symbol: 'CF' },
  { code: 'BWP', name: 'بولا بوتسواني', en: 'Botswanan Pula', symbol: 'P' },
  { code: 'LSL', name: 'لوتي ليسوثي', en: 'Lesotho Loti', symbol: 'L' },
  { code: 'SZL', name: 'ليلانغيني سوازيلاندي', en: 'Eswatini Lilangeni', symbol: 'E' },
  { code: 'NAD', name: 'دولار ناميبي', en: 'Namibian Dollar', symbol: 'N$' },
  { code: 'AOA', name: 'كوانزا أنغولي', en: 'Angolan Kwanza', symbol: 'Kz' },
  { code: 'MZN', name: 'ميتكال موزمبيقي', en: 'Mozambican Metical', symbol: 'MT' },
  { code: 'STN', name: 'دوبرا ساوتومي', en: 'São Tomé and Príncipe Dobra', symbol: 'Db' },
  { code: 'MRU', name: 'أوقية موريتانية', en: 'Mauritanian Ouguiya', symbol: 'UM' },
  { code: 'CDF', name: 'فرنك كونغولي', en: 'Congolese Franc', symbol: 'FC' },
  { code: 'RWF', name: 'فرنك رواندي', en: 'Rwandan Franc', symbol: 'RF' },
  { code: 'BIF', name: 'فرنك بوروندي', en: 'Burundian Franc', symbol: 'FBu' },
  { code: 'SSP', name: 'جنيه جنوب سوداني', en: 'South Sudanese Pound', symbol: '£' },
  { code: 'MXN', name: 'بيزو مكسيكي', en: 'Mexican Peso', symbol: '$' },
  { code: 'BRL', name: 'ريال برازيلي', en: 'Brazilian Real', symbol: 'R$' },
  { code: 'ARS', name: 'بيزو أرجنتيني', en: 'Argentine Peso', symbol: '$' },
  { code: 'CLP', name: 'بيزو تشيلي', en: 'Chilean Peso', symbol: '$' },
  { code: 'COP', name: 'بيزو كولومبي', en: 'Colombian Peso', symbol: '$' },
  { code: 'PEN', name: 'سول بيروفي', en: 'Peruvian Sol', symbol: 'S/' },
  { code: 'BOB', name: 'بوليفاريانو بوليفي', en: 'Bolivian Boliviano', symbol: 'Bs' },
  { code: 'PYG', name: 'غواراني باراغواياني', en: 'Paraguayan Guaraní', symbol: '₲' },
  { code: 'UYU', name: 'بيزو أوروغواياني', en: 'Uruguayan Peso', symbol: '$U' },
  { code: 'VES', name: 'بوليفار فنزويلي', en: 'Venezuelan Bolívar', symbol: 'Bs.S' },
  { code: 'GYD', name: 'دولار غوياني', en: 'Guyanese Dollar', symbol: '$' },
  { code: 'SRD', name: 'دولار سورينامي', en: 'Surinamese Dollar', symbol: '$' },
  { code: 'DOP', name: 'بيزو دومينيكاني', en: 'Dominican Peso', symbol: 'RD$' },
  { code: 'HTG', name: 'غورد هايتي', en: 'Haitian Gourde', symbol: 'G' },
  { code: 'CRC', name: 'كولون كوستاريكي', en: 'Costa Rican Colón', symbol: '₡' },
  { code: 'PAB', name: 'بالبوا بنمي', en: 'Panamanian Balboa', symbol: 'B/.' },
  { code: 'GTQ', name: 'كيتزال غواتيمالي', en: 'Guatemalan Quetzal', symbol: 'Q' },
  { code: 'HNL', name: 'لمبيرا هندوراسية', en: 'Honduran Lempira', symbol: 'L' },
  { code: 'NIO', name: 'كوردوبا نيكاراغوية', en: 'Nicaraguan Córdoba', symbol: 'C$' },
  { code: 'SVC', name: 'كولون سلفادوري', en: 'Salvadoran Colón', symbol: '₡' },
  { code: 'BZD', name: 'دولار بليزي', en: 'Belize Dollar', symbol: 'BZ$' },
  { code: 'JMD', name: 'دولار جامايكي', en: 'Jamaican Dollar', symbol: 'J$' },
  { code: 'TTD', name: 'دولار ترينيداد وتوباغو', en: 'Trinidad and Tobago Dollar', symbol: 'TT$' },
  { code: 'BBD', name: 'دولار بربادوس', en: 'Barbadian Dollar', symbol: 'Bds$' },
  { code: 'BSD', name: 'دولار باهاماس', en: 'Bahamian Dollar', symbol: '$' },
  { code: 'BMD', name: 'دولار برمودا', en: 'Bermudian Dollar', symbol: '$' },
  { code: 'KYD', name: 'دولار جزر كايمان', en: 'Cayman Islands Dollar', symbol: 'CI$' },
  { code: 'CUP', name: 'بيزو كوبي', en: 'Cuban Peso', symbol: '$' },
  { code: 'ANG', name: 'غولدر أروبي/أنتيل', en: 'Netherlands Antillean Guilder', symbol: 'ƒ' },
  { code: 'AWG', name: 'فلورين أروبي', en: 'Aruban Florin', symbol: 'ƒ' },
  { code: 'BTN', name: 'نغولتروم بوتاني', en: 'Bhutanese Ngultrum', symbol: 'Nu.' },
  { code: 'AFN', name: 'أفغاني', en: 'Afghan Afghani', symbol: '؋' },
  { code: 'TJS', name: 'سوموني طاجيكي', en: 'Tajikistani Somoni', symbol: 'ЅМ' },
  { code: 'TMT', name: 'مانات تركماني', en: 'Turkmenistan Manat', symbol: 'm' },
  { code: 'KZT', name: 'تينغي كازاخستاني', en: 'Kazakhstani Tenge', symbol: '₸' },
  { code: 'KGS', name: 'سوم قرغيزي', en: 'Kyrgyzstani Som', symbol: 'с' },
  { code: 'UZS', name: 'سوم أوزبكي', en: 'Uzbekistani Som', symbol: 'soʻm' },
  { code: 'ISK', name: 'كرونة آيسلندية', en: 'Icelandic Króna', symbol: 'kr' },
  { code: 'XAU', name: 'ذهب (أونصة)', en: 'Gold (troy ounce)', symbol: 'Au' },
  { code: 'XAG', name: 'فضة (أونصة)', en: 'Silver (troy ounce)', symbol: 'Ag' },
  { code: 'XDR', name: 'حقوق سحب خاصة', en: 'IMF Special Drawing Rights', symbol: 'SDR' },
];

/** Deduplicate by code while keeping first (localized) entry. */
const byCode = new Map<string, Currency>();
for (const c of CURRENCIES) {
  if (!byCode.has(c.code)) byCode.set(c.code, c);
}
export const ALL_CURRENCIES: Currency[] = [...byCode.values()].sort((a, b) =>
  a.name.localeCompare(b.name, 'ar'),
);

const legacyMap: Record<string, string> = {
  'دج': 'DZD', 'دينار جزائري': 'DZD',
  'د.م': 'MAD', 'د.م.': 'MAD', 'درهم': 'MAD', 'درهم مغربي': 'MAD',
  'د.ت': 'TND', 'دينار تونسي': 'TND',
  '€': 'EUR', 'يورو': 'EUR',
  '$': 'USD', 'دولار': 'USD', 'دولار أمريكي': 'USD',
  '£': 'GBP',
  'ر.س': 'SAR', 'ريال سعودي': 'SAR',
  'د.إ': 'AED',
};

export function normalizeCurrency(value?: string | null): string {
  const raw = (value ?? '').trim();
  if (!raw) return DEFAULT_CURRENCY;
  if (legacyMap[raw]) return legacyMap[raw];
  const upper = raw.toUpperCase();
  if (byCode.has(upper)) return upper;
  return DEFAULT_CURRENCY;
}

export function currencyInfo(code: string): Currency {
  return byCode.get(normalizeCurrency(code)) ?? byCode.get(DEFAULT_CURRENCY)!;
}

export function currencySymbol(code: string): string {
  return currencyInfo(code).symbol;
}

export function currencyLabel(code: string): string {
  const c = currencyInfo(code);
  return `${c.name} (${c.code})`;
}
