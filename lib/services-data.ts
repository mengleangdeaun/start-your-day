export interface ServiceItem {
  slug: string;
  title: string;
  khTitle: string;
  desc: string;
  longDesc: string;
  khLongDesc: string;
  images: string[];
  features: string[];
  khFeatures: string[];
  iconName: "Truck" | "BarChart3" | "Laptop" | "Rocket";
}

export const servicesData: ServiceItem[] = [
  {
    slug: "heat-insulation",
    title: "Heat Insulation",
    khTitle: "អ៊ីសូឡង់កម្តៅ",
    desc: "Advanced insulation materials for industrial and commercial applications.",
    longDesc: "Our cutting-edge heat insulation materials offer superior thermal resistance, reducing energy consumption and maintaining stable internal temperatures. Engineered for resilience in industrial plants, retail warehouses, and modern commercial offices, they prevent heat transfer, minimize thermal bridging, and significantly lower climate control costs.",
    khLongDesc: "សម្ភារៈអ៊ីសូឡង់កម្តៅដ៏ទំនើបរបស់យើងផ្តល់នូវភាពធន់នឹងកម្ដៅខ្ពស់ កាត់បន្ថយការប្រើប្រាស់ថាមពល និងរក្សាសីតុណ្ហភាពខាងក្នុងឱ្យមានស្ថិរភាព។ រចនាឡើងជាពិសេសសម្រាប់រោងចក្រឧស្សាហកម្ម ឃ្លាំងទំនិញ និងការិយាល័យពាណិជ្ជកម្មទំនើប ដើម្បីទប់ស្កាត់ការបញ្ជូនកម្ដៅ និងកាត់បន្ថយការចំណាយថាមពលបានយ៉ាងប្រសើរ។",
    images: [
      "/images/heat-isolation/image1.webp",
      "/images/heat-isolation/image2.webp",
      "/images/heat-isolation/image3.webp",
      "/images/heat-isolation/image4.webp",
      "/images/heat-isolation/image5.webp",
      "/images/heat-isolation/image6.webp"
    ],
    features: [
      "High thermal resistance (R-value)",
      "Excellent fire retardant properties",
      "Eco-friendly, non-toxic materials",
      "Durable, moisture-resistant lifecycle"
    ],
    khFeatures: [
      "ភាពធន់នឹងកម្ដៅខ្ពស់ (តម្លៃ R)",
      "លក្ខណៈការពារ និងពន្លត់ភ្លើងបានយ៉ាងល្អ",
      "សម្ភារៈដែលមិនប៉ះពាល់ដល់បរិស្ថាន និងគ្មានជាតិពុល",
      "ធន់នឹងសំណើម និងមានអាយុកាលប្រើប្រាស់យូរអង្វែង"
    ],
    iconName: "Truck"
  },
  {
    slug: "sound-insulation",
    title: "Sound Insulation",
    khTitle: "អ៊ីសូឡង់សំឡេង",
    desc: "Advanced soundproofing materials for industrial and commercial applications.",
    longDesc: "Designed to meet complex acoustic demands, our sound insulation systems absorb sound vibrations and block noise transmission. From commercial recording studios and workspaces to massive manufacturing facilities, we deliver acoustic comfort by containing indoor noise pollution and dampening mechanical vibrations.",
    khLongDesc: "រចនាឡើងដើម្បីឆ្លើយតបទៅនឹងតម្រូវការសូរស័ព្ទដ៏ស្មុគស្មាញ ប្រព័ន្ធអ៊ីសូឡង់សំឡេងរបស់យើងស្រូបទាញរំញ័រ និងរារាំងការបញ្ជូនសំឡេងរំខាន។ ចាប់ពីស្ទូឌីយ៉ូថតសំឡេង និងកន្លែងធ្វើការរហូតដល់រោងចក្រផលិតខ្នាតធំ យើងផ្តល់ជូននូវភាពស្ងប់ស្ងាត់ដោយការទប់ស្កាត់ការបំពុលសំឡេង និងកាត់បន្ថយរំញ័រគ្រឿងម៉ាស៊ីន។",
    images: [
      "/images/sound-isolation/image1.webp",
      "/images/sound-isolation/image2.webp",
      "/images/sound-isolation/image3.webp",
      "/images/sound-isolation/image4.webp",
      "/images/sound-isolation/image5.webp",
      "/images/sound-isolation/image6.webp"
    ],
    features: [
      "Outstanding sound absorption coefficient",
      "Broad-frequency noise reduction",
      "Lightweight dynamic installation layers",
      "Compliance with structural building codes"
    ],
    khFeatures: [
      "មេគុណស្រូបសំឡេងលេចធ្លោបំផុត",
      "កាត់បន្ថយសំឡេងរំខានក្នុងកម្រិតហ្វ្រេកង់ទូលំទូលាយ",
      "ស្រទាប់ដំឡើងទម្ងន់ស្រាល និងមានភាពបត់បែន",
      "ស្របតាមច្បាប់ និងស្តង់ដារសំណង់សំណង់"
    ],
    iconName: "BarChart3"
  },
  {
    slug: "roofing-systems",
    title: "Roofing Systems",
    khTitle: "ប្រព័ន្ធដំបូល",
    desc: "Advanced roofing systems for industrial and commercial applications.",
    longDesc: "Our advanced roofing solutions combine durable structural designs with maximum weather protection. Able to withstand intense sun, wind uplift, and heavy monsoons, these systems provide long-lasting safety, solar reflectivity, and architectural elegance for large-span industrial and commercial complexes.",
    khLongDesc: "ដំណោះស្រាយប្រព័ន្ធដំបូលដ៏ទំនើបរបស់យើង រួមបញ្ចូលគ្នានូវរចនាសម្ព័ន្ធដ៏រឹងមាំជាមួយនឹងការការពារអាកាសធាតុបានខ្ពស់បំផុត។ មានសមត្ថភាពទប់ទល់នឹងកម្ដៅថ្ងៃខ្លាំង ខ្យល់បក់ខ្លាំង និងភ្លៀងមូសុងខ្លាំង ប្រព័ន្ធទាំងនេះផ្តល់នូវសុវត្ថិភាព ឆ្លុះកម្ដៅថ្ងៃ និងសោភ័ណភាពស្ថាបត្យកម្មសម្រាប់សំណង់ឧស្សាហកម្ម និងពាណិជ្ជកម្មខ្នាតធំ។",
    images: [
      "/images/roofing/image1.webp",
      "/images/roofing/image2.webp",
      "/images/roofing/image3.webp",
      "/images/roofing/image4.webp",
      "/images/roofing/image5.webp",
      "/images/roofing/image6.webp"
    ],
    features: [
      "High wind uplift resistance class",
      "High solar reflectance index (SRI)",
      "Leak-proof interlocking joints",
      "Corrosion-resistant metal coatings"
    ],
    khFeatures: [
      "ថ្នាក់ធន់ទ្រាំនឹងកម្លាំងខ្យល់បោកបក់ខ្លាំង",
      "មេគុណឆ្លុះបញ្ចាំងពន្លឺព្រះអាទិត្យខ្ពស់ (SRI)",
      "សន្លាក់ភ្ជាប់គ្នាការពារការលេចធ្លាយទឹក ១០០%",
      "ថ្នាំកូតលោហៈប្រឆាំងនឹងការច្រែះ និងស៊ីច្រេះ"
    ],
    iconName: "Laptop"
  },
  {
    slug: "waterproofing",
    title: "Waterproofing",
    khTitle: "ប្រព័ន្ធការពារជម្រាបទឹក",
    desc: "Advanced metal roofing systems for industrial and commercial applications.",
    longDesc: "We provide commercial waterproofing systems that seal structures from foundation to rooftop. Engineered to resist chemical erosion, hydrostatic pressure, and heavy tropical rain, our advanced membranes ensure that commercial facilities stay completely dry, avoiding structural decay and internal moisture issues.",
    khLongDesc: "យើងផ្តល់ជូននូវប្រព័ន្ធការពារជម្រាបទឹកកម្រិតពាណិជ្ជកម្ម ដែលការពារសំណង់ចាប់ពីគ្រឹះរហូតដល់ដំបូល។ រចនាឡើងដើម្បីទប់ទល់នឹងការច្រេះដោយសារធាតុគីមី សម្ពាធទឹក និងភ្លៀងតំបន់ត្រូពិចខ្លាំង ស្រទាប់ការពារទឹកដ៏ទំនើបរបស់យើងធានាថាសំណង់អគារស្ងួតល្អ ជៀសវាងការខូចខាតរចនាសម្ព័ន្ធ និងបញ្ហាសំណើមខាងក្នុង។",
    images: [
      "/images/water-proofing/image1.jpg",
      "/images/water-proofing/image2.jpg",
      "/images/water-proofing/image3.jpg",
      "/images/water-proofing/image4.jpg",
      "/images/water-proofing/image5.jpg",
      "/images/water-proofing/image6.jpg"
    ],
    features: [
      "Seamless liquid membrane application",
      "High elasticity and crack-bridging",
      "UV-stable and weathering resistant",
      "Root penetration defense for green roofs"
    ],
    khFeatures: [
      "ការអនុវត្តស្រទាប់រាវការពារទឹកគ្មានសន្លាក់ភ្ជាប់",
      "ភាពបត់បែនខ្ពស់ និងសមត្ថភាពផ្សារភ្ជាប់ស្នាមប្រេះ",
      "ធន់នឹងកាំរស្មី UV និងការប្រែប្រួលអាកាសធាតុ",
      "ការពារការចាក់ទម្លុះដោយឫសឈើសម្រាប់ដំបូលបៃតង"
    ],
    iconName: "BarChart3"
  },
  {
    slug: "geosystem",
    title: "Geosystem",
    khTitle: "ប្រព័ន្ធភូមិសាស្ត្រសំណង់",
    desc: "Advanced metal decking systems for industrial and commercial applications.",
    longDesc: "Our advanced geosystem engineering integrates high-tensile geotextiles, geogrids, and geomembranes to solve civil soil stabilization, erosion control, and earth retention issues. We strengthen soil integrity on hillsides, roads, and foundations to ensure structural stability under intense loads.",
    khLongDesc: "វិស្វកម្មប្រព័ន្ធភូមិសាស្ត្រសំណង់ដ៏ទំនើបរបស់យើង រួមបញ្ចូលគ្នានូវសរសៃភូមិសាស្ត្រ (Geotextiles), សំណាញ់ភូមិសាស្ត្រ (Geogrids) និងស្រទាប់ភូមិសាស្ត្រ (Geomembranes) ដើម្បីដោះស្រាយការទប់លំនឹងដី ការគ្រប់គ្រងសំណឹក និងការរក្សាដី។ យើងពង្រឹងដីនៅលើជម្រាលភ្នំ ផ្លូវថ្នល់ និងគ្រឹះ ដើម្បីធានាបាននូវស្ថិរភាពសំណង់ក្រោមបន្ទុកធ្ងន់ៗ។",
    images: [
      "/images/geo/image1.webp",
      "/images/geo/image2.webp",
      "/images/geo/image3.webp",
      "/images/geo/image4.webp",
      "/images/geo/image5.webp",
      "/images/geo/image6.webp"
    ],
    features: [
      "High-tensile load distribution geosynthetics",
      "Excellent soil filtration and drainage",
      "Chemical and environmental resistance",
      "Long-term slope stability reinforcement"
    ],
    khFeatures: [
      "សម្ភារៈសំយោគចែកចាយបន្ទុកកម្លាំងទាញខ្ពស់",
      "ការច្រោះដី និងការបង្ហូរទឹកបានយ៉ាងល្អឥតខ្ចោះ",
      "ធន់នឹងសារធាតុគីមី និងការប្រែប្រួលបរិស្ថាន",
      "ការពង្រឹងស្ថិរភាពជម្រាលដីរយៈពេលវែង"
    ],
    iconName: "Laptop"
  },
  {
    slug: "subsurface-drainage",
    title: "Subsurface Drainage",
    khTitle: "ប្រព័ន្ធបង្ហូរទឹកក្រោមដី",
    desc: "Advanced ceiling systems for industrial and commercial applications.",
    longDesc: "Protecting structures from waterlogged soil is vital. Our subsurface drainage systems collect and channel excess groundwater away from structural footings, retaining walls, and commercial developments, ensuring basement dry-states and preventing foundation displacement.",
    khLongDesc: "ការការពារសំណង់ពីការជ្រាបទឹកពីក្នុងដីគឺសំខាន់ណាស់។ ប្រព័ន្ធបង្ហូរទឹកក្រោមដីរបស់យើងប្រមូល និងបង្វែរទឹកក្រោមដីដែលលើសចេញពីគ្រឹះសំណង់ ជញ្ជាំងទប់ដី និងគម្រោងពាណិជ្ជកម្ម ធានាឱ្យបន្ទប់ក្រោមដីស្ងួតល្អ និងការពារការរអិលគ្រឹះអគារ។",
    images: [
      "/images/drainage/image1.webp",
      "/images/drainage/image2.webp",
      "/images/drainage/image3.webp",
      "/images/drainage/image4.webp",
      "/images/drainage/image5.webp",
      "/images/drainage/image6.webp"
    ],
    features: [
      "High-discharge drainage capacity cell modules",
      "Prevents hydrostatic pressure buildup",
      "Lightweight, easily interlocking panels",
      "Long-lasting polymer construction"
    ],
    khFeatures: [
      "ម៉ូឌុលបង្ហូរទឹកដែលមានសមត្ថភាពបញ្ចេញទឹកខ្ពស់",
      "ការពារការបង្កើតសម្ពាធទឹកក្រោមដី",
      "បន្ទះបង្ហូរទឹកទម្ងន់ស្រាល ងាយស្រួលដំឡើងនិងភ្ជាប់គ្នា",
      "រចនាសម្ព័ន្ធប៉ូលីមែរមានភាពធន់ប្រើប្រាស់បានយូរ"
    ],
    iconName: "Truck"
  },
  {
    slug: "agro-envelopes",
    title: "Agro-Envelopes",
    khTitle: "ប្រព័ន្ធស្រោបកសិកម្មទំនើប",
    desc: "Advanced ceiling systems for industrial and commercial applications.",
    longDesc: "Supporting modern agribusiness, our agro-envelope systems protect crop systems from environmental hazards. These advanced netting and canopy setups control solar exposure, reduce evaporation loss, block pest threats, and optimize local microclimates for commercial greenhouse farms.",
    khLongDesc: "គាំទ្រដល់អាជីវកម្មកសិកម្មទំនើប ប្រព័ន្ធស្រោបកសិកម្មរបស់យើងការពារដំណាំពីគ្រោះថ្នាក់បរិស្ថាន។ ការរៀបចំសំណាញ់ និងដំបូលគ្របដ៏ទំនើបទាំងនេះគ្រប់គ្រងការប៉ះពន្លឺថ្ងៃ កាត់បន្ថយការបាត់បង់ជាតិទឹក ការពារសត្វល្អិតបំផ្លាញ និងបង្កើនលក្ខខណ្ឌអាកាសធាតុសមស្របសម្រាប់កសិដ្ឋានផ្ទះកញ្ចក់ពាណិជ្ជកម្ម។",
    images: [
      "/images/agro/image1.webp",
      "/images/agro/image2.webp",
      "/images/agro/image3.webp",
      "/images/agro/image4.webp",
      "/images/agro/image5.webp",
      "/images/agro/image6.webp"
    ],
    features: [
      "Optimized UV-filtering shade mesh panels",
      "High wind-breaking stability index",
      "Bespoke canopy climate control layers",
      "Lightweight, weather-resistant structures"
    ],
    khFeatures: [
      "បន្ទះសំណាញ់ការពារ និងច្រោះកាំរស្មី UV ដ៏មានប្រសិទ្ធភាព",
      "សន្ទស្សន៍លំនឹងទប់ទល់នឹងខ្យល់បក់ខ្លាំង",
      "ស្រទាប់គ្រប់គ្រងអាកាសធាតុដំបូលដែលផលិតតាមតម្រូវការ",
      "រចនាសម្ព័ន្ធទម្ងន់ស្រាល និងធន់នឹងអាកាសធាតុ"
    ],
    iconName: "Truck"
  },
  {
    slug: "steel-wiremesh",
    title: "Steel & Wiremesh",
    khTitle: "ដែក និងសំណាញ់លួសសំណង់",
    desc: "Advanced ceiling systems for industrial and commercial applications.",
    longDesc: "We distribute premium steel reinforcement rebars and welded wire mesh to strengthen industrial concrete pavements, retaining structural walls, and architectural decks. Manufactured to international load tolerances, they guarantee structural lifetime safety.",
    khLongDesc: "យើងចែកចាយដែកសំណង់គុណភាពខ្ពស់ និងសំណាញ់លួសផ្សារភ្ជាប់ ដើម្បីពង្រឹងកម្រាលបេតុងឧស្សាហកម្ម ជញ្ជាំងទប់សំណង់ និងដំបូលអគារ។ ផលិតឡើងស្របតាមស្តង់ដារផ្ទុកបន្ទុកអន្តរជាតិ ធានាបាននូវសុវត្ថិភាពសំណង់ពេញមួយជីវិត។",
    images: [
      "/images/wiremesh/image1.jpg",
      "/images/wiremesh/image2.jpg",
      "/images/wiremesh/image3.jpg",
      "/images/wiremesh/image4.jpg",
      "/images/wiremesh/image5.jpg",
      "/images/wiremesh/image6.jpg"
    ],
    features: [
      "High tensile reinforcement yield strength",
      "Precision-welded intersection joints",
      "Rust-inhibiting galvanized steel options",
      "Custom pre-cut spacing sizes available"
    ],
    khFeatures: [
      "កម្លាំងទាញ និងពង្រឹងរចនាសម្ព័ន្ធបេតុងខ្ពស់",
      "សន្លាក់ផ្លូវប្រសព្វដែកដែលផ្សារភ្ជាប់ដោយភាពជាក់លាក់",
      "ដែកថែបស័ង្កសីការពារការច្រែះ",
      "មានជម្រើសកាត់ទំហំជាមុនតាមតម្រូវការសំណង់"
    ],
    iconName: "Truck"
  },
  {
    slug: "fans-hvac",
    title: "Fans & HVAC",
    khTitle: "កង្ហារ និងប្រព័ន្ធម៉ាស៊ីនត្រជាក់ (HVAC)",
    desc: "Advanced ceiling systems for industrial and commercial applications.",
    longDesc: "Ensuring proper ventilation and air quality is fundamental. Our industrial fans, blower units, and comprehensive HVAC systems maintain optimal air exchange, cooling distribution, and humidity balances in commercial spaces and warehouses.",
    khLongDesc: "ការធានាបាននូវខ្យល់ចេញចូលត្រឹមត្រូវ និងគុណភាពខ្យល់ល្អគឺជារឿងចម្បង។ កង្ហារឧស្សាហកម្ម ម៉ាស៊ីនផ្លុំខ្យល់ និងប្រព័ន្ធ HVAC ដ៏ទូលំទូលាយរបស់យើងរក្សាការផ្លាស់ប្តូរខ្យល់ ការចែកចាយភាពត្រជាក់ និងតុល្យភាពសំណើមនៅក្នុងកន្លែងពាណិជ្ជកម្ម និងឃ្លាំងទំនិញធំៗ។",
    images: [
      "/images/fan/image1.webp",
      "/images/fan/image2.webp",
      "/images/fan/image3.webp",
      "/images/fan/image4.webp",
      "/images/fan/image5.webp",
      "/images/fan/image6.webp"
    ],
    features: [
      "High airflow output cubic capacity (CFM)",
      "Energy-efficient smart inverter motors",
      "Quiet operational low-decibel ratings",
      "Built-in heavy particle particulate filters"
    ],
    khFeatures: [
      "សមត្ថភាពលំហូរខ្យល់ចេញចូលខ្ពស់ (CFM)",
      "ម៉ូទ័រអាំងវឺរទ័រឆ្លាតវៃសន្សំសំចៃថាមពល",
      "កម្រិតសំឡេងប្រតិបត្តិការទាបបំផុត គ្មានការរំខាន",
      "តម្រងចម្រោះភាគល្អិតធូលីក្នុងខ្យល់ដែលភ្ជាប់មកជាមួយស្រាប់"
    ],
    iconName: "Truck"
  },
  {
    slug: "technical-surfacing",
    title: "Technical Surfacing",
    khTitle: "កម្រាលបច្ចេកទេសឧស្សាហកម្ម",
    desc: "Advanced ceiling systems for industrial and commercial applications.",
    longDesc: "We lay down high-durability epoxy surfacing, polyurethane screeds, and polished concrete finishes. Optimized to endure heavy forklifts, chemical drips, and continuous foot traffic, our surfaces provide safety, slip resistance, and clean visual highlights.",
    khLongDesc: "យើងផ្តល់សេវាកម្មចាក់កម្រាលអេប៉ុកស៊ី (Epoxy) ដែលមានភាពធន់ខ្ពស់ កម្រាលជ័រ (Polyurethane) និងការខាត់បេតុងឱ្យរលោង។ រៀបចំឡើងដើម្បីទប់ទល់នឹងឡានលើកទំនិញធុនធ្ងន់ ការលេចធ្លាយសារធាតុគីមី និងការដើរឆ្លងកាត់ជាប្រចាំ កម្រាលរបស់យើងផ្តល់នូវសុវត្ថិភាព ការពារការរអិល និងសោភ័ណភាពស្អាតល្អ។",
    images: [
      "/images/surfacing/image1.jpg",
      "/images/surfacing/image2.jpg",
      "/images/surfacing/image3.jpg",
      "/images/surfacing/image4.jpg",
      "/images/surfacing/image5.jpg",
      "/images/surfacing/image6.jpg"
    ],
    features: [
      "Heavy load and abrasion wear resistance",
      "Chemical spill protection barrier layout",
      "Anti-slip high safety coefficient texture",
      "Seamless, easy-to-clean hygienic surface"
    ],
    khFeatures: [
      "ធន់នឹងបន្ទុកធ្ងន់ និងការកកិតខ្លាំង",
      "របាំងការពារការលេចធ្លាយសារធាតុគីមី",
      "វាយនភាពការពារការរអិល ដើម្បីសុវត្ថិភាពខ្ពស់",
      "ផ្ទៃគ្មានសន្លាក់ភ្ជាប់ ងាយស្រួលសម្អាត និងមានអនាម័យ"
    ],
    iconName: "Truck"
  },
  {
    slug: "dry-construction",
    title: "Dry Construction",
    khTitle: "ប្រព័ន្ធសំណង់ស្ងួត (Drywall/Gypsum)",
    desc: "Advanced ceiling systems for industrial and commercial applications.",
    longDesc: "Dry construction technologies offer speed and flexible layouts. We construct high-performance partition drywalls, fire-barrier gypsum structures, and aesthetic suspended ceiling systems that expedite project timelines while delivering thermal and acoustical performance.",
    khLongDesc: "បច្ចេកវិទ្យាសំណង់ស្ងួតផ្តល់នូវភាពរហ័ស និងបត់បែនខ្ពស់ក្នុងការរៀបចំបន្ទប់។ យើងសាងសង់ជញ្ជាំងខណ្ឌបន្ទប់ (Drywall) គុណភាពខ្ពស់ រចនាសម្ព័ន្ធហ្គីបស៊ូមការពារភ្លើង និងប្រព័ន្ធពិដានព្យួរដ៏ស្រស់ស្អាត ដែលជួយពន្លឿនពេលវេលាសាងសង់ ព្រមទាំងផ្តល់នូវអ៊ីសូឡង់កម្ដៅ និងសំឡេងបានយ៉ាងល្អ។",
    images: [
      "/images/dry-construction/image1.webp",
      "/images/dry-construction/image2.webp",
      "/images/dry-construction/image3.webp",
      "/images/dry-construction/image4.webp",
      "/images/dry-construction/image5.webp",
      "/images/dry-construction/image6.webp"
    ],
    features: [
      "Fast, moisture-free drywall assembly",
      "Certified acoustic and thermal boundaries",
      "High fire rating integrity profiles",
      "Flexible, lightweight structural layout"
    ],
    khFeatures: [
      "ការដំឡើងជញ្ជាំងស្ងួតលឿន និងគ្មានសំណើម",
      "ដែនកំណត់ការពារសំឡេង និងកម្ដៅដែលបានបញ្ជាក់ស្តង់ដារ",
      "កម្រិតការពារ និងពន្លត់អគ្គីភ័យខ្ពស់",
      "រចនាសម្ព័ន្ធទម្ងន់ស្រាល និងមានភាពបត់បែន"
    ],
    iconName: "Truck"
  },
  {
    slug: "protection-film",
    title: "Protection Film",
    khTitle: "ហ្វីលការពារឆ្កូត និងកម្តៅ",
    desc: "Advanced ceiling systems for industrial and commercial applications.",
    longDesc: "Preserve and protect building windows and automotive surfaces with premium clear paint protection films (PPF) and solar heat rejection films. High optical clarity protects from deep scratches, solar glare, and UV damage.",
    khLongDesc: "ថែរក្សា និងការពារកញ្ចក់អគារ និងផ្ទៃរថយន្តរបស់អ្នកជាមួយនឹងហ្វីលការពារឆ្កូតគុណភាពខ្ពស់ (PPF) និងហ្វីលការពារកម្ដៅថ្ងៃ។ ភាពថ្លាខ្ពស់ជួយការពារពីការឆ្កូតខ្លាំង ការពារចំណាំងផ្លាតពន្លឺថ្ងៃ និងការខូចខាតដោយសារកាំរស្មី UV។",
    images: [
      "/images/protective-film/image1.webp",
      "/images/protective-film/image2.webp",
      "/images/protective-film/image3.webp",
      "/images/protective-film/image4.webp",
      "/images/protective-film/image5.webp",
      "/images/protective-film/image6.webp"
    ],
    features: [
      "Self-healing surface technology films",
      "Advanced solar infrared rejection rates",
      "High impact resistance shielding protection",
      "Optically clear, distortion-free view"
    ],
    khFeatures: [
      "បច្ចេកវិទ្យាហ្វីលព្យាបាលផ្ទៃឆ្កូតដោយខ្លួនឯង",
      "អត្រាការពារ និងឆ្លុះបញ្ចាំងកាំរស្មីកម្តៅថ្ងៃ (Infrared) ខ្ពស់",
      "របាំងការពារការប៉ះទង្គិច និងឆ្កូតខ្លាំង",
      "ភាពថ្លាច្បាស់លាស់ មិនប៉ះពាល់ដល់ការមើលឃើញ"
    ],
    iconName: "Truck"
  }
];
