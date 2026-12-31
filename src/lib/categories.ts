export interface PresetCategory {
  name: string;
  group: string;
  keywords?: string;
}

/** Comprehensive catalog of retail / world product categories for quick creation. */
export const PRESET_CATEGORIES: PresetCategory[] = [
  // مواد غذائية
  { name: 'مواد غذائية', group: 'مواد غذائية', keywords: 'food grocery' },
  { name: 'أرز وحبوب', group: 'مواد غذائية', keywords: 'rice grains' },
  { name: 'دقيق ومعجنات', group: 'مواد غذائية', keywords: 'flour' },
  { name: 'معكرونة', group: 'مواد غذائية', keywords: 'pasta' },
  { name: 'زيوت ودهون', group: 'مواد غذائية', keywords: 'oil olive' },
  { name: 'زيت زيتون', group: 'مواد غذائية', keywords: 'olive oil' },
  { name: 'سكر وملح', group: 'مواد غذائية', keywords: 'sugar salt' },
  { name: 'توابل وبهارات', group: 'مواد غذائية', keywords: 'spices' },
  { name: 'صلصات ومعاجة', group: 'مواد غذائية', keywords: 'sauce ketchup' },
  { name: 'معلبات', group: 'مواد غذائية', keywords: 'canned' },
  { name: 'مجففات ومكسرات', group: 'مواد غذائية', keywords: 'nuts dried' },
  { name: 'شوكولاتة', group: 'مواد غذائية', keywords: 'chocolate' },
  { name: 'حلويات وبسكويت', group: 'مواد غذائية', keywords: 'sweets biscuits' },
  { name: 'حبوب الإفطار', group: 'مواد غذائية', keywords: 'cereal' },
  { name: 'مربى وعسل', group: 'مواد غذائية', keywords: 'jam honey' },
  { name: 'أغذية أطفال', group: 'مواد غذائية', keywords: 'baby food' },
  { name: 'أغذية رياضية', group: 'مواد غذائية', keywords: 'protein sports' },
  { name: 'أغذية خاصة وصحية', group: 'مواد غذائية', keywords: 'diet gluten free' },
  { name: 'مكملات غذائية', group: 'مواد غذائية', keywords: 'vitamins supplements' },

  // مشروبات
  { name: 'مشروبات', group: 'مشروبات', keywords: 'drinks beverages' },
  { name: 'مياه معدنية', group: 'مشروبات', keywords: 'water' },
  { name: 'مشروبات غازية', group: 'مشروبات', keywords: 'soda cola' },
  { name: 'عصائر', group: 'مشروبات', keywords: 'juice' },
  { name: 'شاي', group: 'مشروبات', keywords: 'tea' },
  { name: 'قهوة', group: 'مشروبات', keywords: 'coffee' },
  { name: 'حليب', group: 'مشروبات', keywords: 'milk' },
  { name: 'مشروبات طاقة', group: 'مشروبات', keywords: 'energy drink' },
  { name: 'مشروبات ساخنة', group: 'مشروبات', keywords: 'hot drinks' },
  { name: 'نبيذ ومشروبات كحولية', group: 'مشروبات', keywords: 'wine alcohol beer' },
  { name: 'جعة', group: 'مشروبات', keywords: 'beer' },

  // طازج
  { name: 'خضروات وفواكه', group: 'طازج', keywords: 'fresh produce fruits vegetables' },
  { name: 'خضروات', group: 'طازج', keywords: 'vegetables' },
  { name: 'فواكه', group: 'طازج', keywords: 'fruits' },
  { name: 'ألبان وبيض', group: 'طازج', keywords: 'dairy eggs' },
  { name: 'جبن', group: 'طازج', keywords: 'cheese' },
  { name: 'زبادي', group: 'طازج', keywords: 'yogurt' },
  { name: 'زبدة', group: 'طازج', keywords: 'butter' },
  { name: 'لحوم ودواجن', group: 'طازج', keywords: 'meat poultry chicken' },
  { name: 'أسماك ومأكولات بحرية', group: 'طازج', keywords: 'fish seafood' },
  { name: 'لحوم معالجة', group: 'طازج', keywords: 'charcuterie' },
  { name: 'مخبوزات', group: 'طازج', keywords: 'bakery bread' },
  { name: 'خبز', group: 'طازج', keywords: 'bread' },
  { name: 'معجنات وكرواسون', group: 'طازج', keywords: 'pastry croissant' },
  { name: 'أطعمة جاهزة', group: 'طازج', keywords: 'ready meals' },
  { name: 'مجمّدات', group: 'طازج', keywords: 'frozen' },
  { name: 'آيس كريم', group: 'طازج', keywords: 'ice cream' },
  { name: 'أعشاب طازجة', group: 'طازج', keywords: 'herbs' },

  // منزل وتنظيف
  { name: 'منزل', group: 'منزل وتنظيف', keywords: 'home' },
  { name: 'منظفات', group: 'منزل وتنظيف', keywords: 'cleaning detergent' },
  { name: 'غسيل الملابس', group: 'منزل وتنظيف', keywords: 'laundry' },
  { name: 'غسيل الأطباق', group: 'منزل وتنظيف', keywords: 'dishwashing' },
  { name: 'مطهرات ومعقمات', group: 'منزل وتنظيف', keywords: 'disinfectant' },
  { name: 'ورقيات ومناديل', group: 'منزل وتنظيف', keywords: 'paper tissue' },
  { name: 'أكياس وتغليف', group: 'منزل وتنظيف', keywords: 'bags packaging' },
  { name: 'أدوات مطبخ', group: 'منزل وتنظيف', keywords: 'kitchen utensils' },
  { name: 'أواني وقدور', group: 'منزل وتنظيف', keywords: 'cookware pots' },
  { name: 'أطباق وأكواب', group: 'منزل وتنظيف', keywords: 'dishes cups' },
  { name: 'أثاث', group: 'منزل وتنظيف', keywords: 'furniture' },
  { name: 'كراسي', group: 'منزل وتنظيف', keywords: 'chairs' },
  { name: 'طاولات', group: 'منزل وتنظيف', keywords: 'tables' },
  { name: 'سراير وأسرّة', group: 'منزل وتنظيف', keywords: 'beds bedding' },
  { name: 'فرش ومنسوجات منزلية', group: 'منزل وتنظيف', keywords: 'linen textiles' },
  { name: 'ديكور منزلي', group: 'منزل وتنظيف', keywords: 'decor' },
  { name: 'إضاءة ومصابيح', group: 'منزل وتنظيف', keywords: 'lighting lamps' },
  { name: 'سجاد وموكيت', group: 'منزل وتنظيف', keywords: 'carpet rug' },
  { name: 'ستائر', group: 'منزل وتنظيف', keywords: 'curtains' },
  { name: 'أدوات حديقة', group: 'منزل وتنظيف', keywords: 'garden' },
  { name: 'نباتات وأزهار', group: 'منزل وتنظيف', keywords: 'plants flowers' },
  { name: 'خزائن وتخزين', group: 'منزل وتنظيف', keywords: 'storage shelves' },

  // عناية شخصية
  { name: 'عناية شخصية', group: 'عناية شخصية', keywords: 'personal care' },
  { name: 'شامبو وعناية بالشعر', group: 'عناية شخصية', keywords: 'shampoo hair' },
  { name: 'صابون وغسول', group: 'عناية شخصية', keywords: 'soap body wash' },
  { name: 'عناية بالبشرة', group: 'عناية شخصية', keywords: 'skincare cream' },
  { name: 'كريمات ومرطبات', group: 'عناية شخصية', keywords: 'cream lotion' },
  { name: 'واقي شمس', group: 'عناية شخصية', keywords: 'sunscreen' },
  { name: 'مستحضرات تجميل', group: 'عناية شخصية', keywords: 'cosmetics makeup' },
  { name: 'عطور', group: 'عناية شخصية', keywords: 'perfume fragrance' },
  { name: 'عناية بالأسنان', group: 'عناية شخصية', keywords: 'dental toothpaste' },
  { name: 'حلاقة وموسات', group: 'عناية شخصية', keywords: 'shaving razor' },
  { name: 'عناية بالقدمين', group: 'عناية شخصية', keywords: 'foot care' },
  { name: 'مستلزمات نسائية', group: 'عناية شخصية', keywords: 'feminine hygiene' },
  { name: 'حفاضات أطفال', group: 'عناية شخصية', keywords: 'diapers baby' },

  // إلكترونيات
  { name: 'إلكترونيات', group: 'إلكترونيات', keywords: 'electronics' },
  { name: 'هواتف محمولة', group: 'إلكترونيات', keywords: 'phones smartphones mobile' },
  { name: 'إكسسوارات هواتف', group: 'إلكترونيات', keywords: 'phone accessories cases chargers' },
  { name: 'حواسيب ولابتوبات', group: 'إلكترونيات', keywords: 'computer laptop pc' },
  { name: 'ملحقات حاسوب', group: 'إلكترونيات', keywords: 'computer accessories keyboard mouse' },
  { name: 'أجهزة لوحية', group: 'إلكترونيات', keywords: 'tablet ipad' },
  { name: 'تلفزيونات', group: 'إلكترونيات', keywords: 'tv television' },
  { name: 'صوتيات وسماعات', group: 'إلكترونيات', keywords: 'audio speaker headphones' },
  { name: 'كاميرات', group: 'إلكترونيات', keywords: 'camera photo' },
  { name: 'ألعاب فيديو', group: 'إلكترونيات', keywords: 'video games console' },
  { name: 'أجهزة منزلية', group: 'إلكترونيات', keywords: 'appliances home' },
  { name: 'ثلاجات', group: 'إلكترونيات', keywords: 'fridge refrigerator' },
  { name: 'غسالات', group: 'إلكترونيات', keywords: 'washing machine' },
  { name: 'أفران وميكروويف', group: 'إلكترونيات', keywords: 'oven microwave' },
  { name: 'مكيفات ومراوح', group: 'إلكترونيات', keywords: 'air conditioner fan' },
  { name: 'بطاريات وشواحن', group: 'إلكترونيات', keywords: 'battery charger' },
  { name: 'أجهزة قياس وأدوات كهربائية', group: 'إلكترونيات', keywords: 'electrical tools' },
  { name: 'ساعات ذكية', group: 'إلكترونيات', keywords: 'smartwatch watch' },
  { name: 'طابعات وورق طباعة', group: 'إلكترونيات', keywords: 'printer ink' },
  { name: 'شبكات وإنترنت', group: 'إلكترونيات', keywords: 'router wifi network' },

  // ملابس وأحذية
  { name: 'ملابس', group: 'ملابس وأحذية', keywords: 'clothing apparel fashion' },
  { name: 'ملابس رجالية', group: 'ملابس وأحذية', keywords: 'men clothes' },
  { name: 'ملابس نسائية', group: 'ملابس وأحذية', keywords: 'women clothes' },
  { name: 'ملابس أطفال', group: 'ملابس وأحذية', keywords: 'kids children clothes' },
  { name: 'ملابس داخلية', group: 'ملابس وأحذية', keywords: 'underwear' },
  { name: 'ملابس رياضية', group: 'ملابس وأحذية', keywords: 'sportswear' },
  { name: 'قمصان وتيشرتات', group: 'ملابس وأحذية', keywords: 'shirts t-shirts' },
  { name: 'بناطيل وجينز', group: 'ملابس وأحذية', keywords: 'pants jeans' },
  { name: 'فساتين', group: 'ملابس وأحذية', keywords: 'dresses' },
  { name: 'جاكيتات ومعاطف', group: 'ملابس وأحذية', keywords: 'jackets coats' },
  { name: 'أحذية', group: 'ملابس وأحذية', keywords: 'shoes' },
  { name: 'أحذية رياضية', group: 'ملابس وأحذية', keywords: 'sneakers trainers' },
  { name: 'حقائب وشنط', group: 'ملابس وأحذية', keywords: 'bags handbags' },
  { name: 'إكسسوارات ملابس', group: 'ملابس وأحذية', keywords: 'fashion accessories belts' },
  { name: 'جواهر وساعات', group: 'ملابس وأحذية', keywords: 'jewelry watches' },
  { name: 'قبعات وغطاء رأس', group: 'ملابس وأحذية', keywords: 'hats caps' },
  { name: 'نظارات', group: 'ملابس وأحذية', keywords: 'glasses sunglasses' },

  // أطفال ورياضة
  { name: 'ألعاب أطفال', group: 'أطفال ورياضة', keywords: 'toys kids' },
  { name: 'مستلزمات أطفال', group: 'أطفال ورياضة', keywords: 'baby accessories' },
  { name: 'عربات أطفال', group: 'أطفال ورياضة', keywords: 'stroller' },
  { name: 'معدات رياضية', group: 'أطفال ورياضة', keywords: 'sports equipment fitness' },
  { name: 'دراجات', group: 'أطفال ورياضة', keywords: 'bicycle bike' },
  { name: 'معدات لياقة بدنية', group: 'أطفال ورياضة', keywords: 'gym fitness' },
  { name: 'ألعاب وترفيه', group: 'أطفال ورياضة', keywords: 'games entertainment' },
  { name: 'موسيقى وآلات موسيقية', group: 'أطفال ورياضة', keywords: 'music instruments' },
  { name: 'هوايات وفنون', group: 'أطفال ورياضة', keywords: 'hobby craft art' },

  // ثقافة وقرطاسية
  { name: 'كتب', group: 'ثقافة وقرطاسية', keywords: 'books' },
  { name: 'كتب مدرسية', group: 'ثقافة وقرطاسية', keywords: 'school books' },
  { name: 'قرطاسية', group: 'ثقافة وقرطاسية', keywords: 'stationery' },
  { name: 'أدوات مكتبية', group: 'ثقافة وقرطاسية', keywords: 'office supplies' },
  { name: 'أوراق ودفاتر', group: 'ثقافة وقرطاسية', keywords: 'paper notebooks' },
  { name: 'أقلام', group: 'ثقافة وقرطاسية', keywords: 'pens pencils' },
  { name: 'حقائب مدرسية', group: 'ثقافة وقرطاسية', keywords: 'school backpack' },
  { name: 'مجلات وصحف', group: 'ثقافة وقرطاسية', keywords: 'magazines newspaper' },
  { name: 'خرائط وأدوات تعليمية', group: 'ثقافة وقرطاسية', keywords: 'educational' },

  // سيارات وأدوات
  { name: 'سيارات', group: 'سيارات وأدوات', keywords: 'car auto automotive' },
  { name: 'قطع غيار سيارات', group: 'سيارات وأدوات', keywords: 'auto parts' },
  { name: 'زيوت ومواد سيارات', group: 'سيارات وأدوات', keywords: 'motor oil car care' },
  { name: 'إطارات', group: 'سيارات وأدوات', keywords: 'tires tyres' },
  { name: 'أدوات يدوية', group: 'سيارات وأدوات', keywords: 'hand tools' },
  { name: 'أدوات كهربائية', group: 'سيارات وأدوات', keywords: 'power tools' },
  { name: 'مواد بناء', group: 'سيارات وأدوات', keywords: 'construction building materials' },
  { name: 'سباكة', group: 'سيارات وأدوات', keywords: 'plumbing' },
  { name: 'دهانات', group: 'سيارات وأدوات', keywords: 'paint' },
  { name: 'مستلزمات كهربائية', group: 'سيارات وأدوات', keywords: 'electrical supplies' },
  { name: 'معدات زراعية', group: 'سيارات وأدوات', keywords: 'agricultural farming' },
  { name: 'أعلاف وحيوانات', group: 'سيارات وأدوات', keywords: 'pet food feed' },

  // صحة وحيوانات أليفة
  { name: 'صحة وصيدلية', group: 'صحة وحيوانات أليفة', keywords: 'health pharmacy' },
  { name: 'أدوية', group: 'صحة وحيوانات أليفة', keywords: 'medicine drugs' },
  { name: 'إسعافات أولية', group: 'صحة وحيوانات أليفة', keywords: 'first aid' },
  { name: 'أجهزة طبية', group: 'صحة وحيوانات أليفة', keywords: 'medical devices' },
  { name: 'حيوانات أليفة', group: 'صحة وحيوانات أليفة', keywords: 'pets' },
  { name: 'أغذية حيوانات أليفة', group: 'صحة وحيوانات أليفة', keywords: 'pet food' },
  { name: 'مستلزمات حيوانات أليفة', group: 'صحة وحيوانات أليفة', keywords: 'pet supplies' },

  // خدمات ومتنوعات
  { name: 'خدمات', group: 'خدمات ومتنوعات', keywords: 'services' },
  { name: 'توصيل', group: 'خدمات ومتنوعات', keywords: 'delivery' },
  { name: 'تغليف وهدايا', group: 'خدمات ومتنوعات', keywords: 'gifts wrapping' },
  { name: 'بطاقات وهدايا', group: 'خدمات ومتنوعات', keywords: 'cards gift' },
  { name: 'زهور', group: 'خدمات ومتنوعات', keywords: 'flowers' },
  { name: 'أجهزة بيع واستهلاك', group: 'خدمات ومتنوعات', keywords: 'wholesale bulk' },
  { name: 'متنوعات', group: 'خدمات ومتنوعات', keywords: 'misc other' },
];

export function filterPresetCategories(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return PRESET_CATEGORIES;
  return PRESET_CATEGORIES.filter(
    (c) =>
      c.name.includes(q) ||
      c.group.includes(q) ||
      (c.keywords ?? '').toLowerCase().includes(q),
  );
}
