export type VastuLang = 'en' | 'hi' | 'mr'

export const vastuLanguages: { code: VastuLang; native: string }[] = [
  { code: 'en', native: 'English' },
  { code: 'hi', native: 'हिंदी' },
  { code: 'mr', native: 'मराठी' },
]

export const vastuPageIntro: Record<VastuLang, { title: string; body: string }> = {
  en: {
    title: 'Vastu Shastra — A Builder’s Reference',
    body: 'Vastu Shastra is the traditional Indian system of architecture that aligns a building with the eight compass directions, natural elements and energy flow. Many clients ask for it alongside structural and legal requirements — this page is a quick, shareable reference your team can walk a customer through, in the language they’re most comfortable with.',
  },
  hi: {
    title: 'वास्तु शास्त्र — निर्माताओं के लिए संदर्भ',
    body: 'वास्तु शास्त्र भारत की पारंपरिक वास्तुकला पद्धति है, जो भवन को आठ दिशाओं, पंच तत्वों और ऊर्जा प्रवाह के अनुसार संतुलित करती है। कई ग्राहक संरचनात्मक और कानूनी आवश्यकताओं के साथ-साथ इसकी भी माँग करते हैं — यह पेज आपकी टीम के लिए एक त्वरित संदर्भ है, जिसे ग्राहक की पसंदीदा भाषा में समझाया जा सकता है।',
  },
  mr: {
    title: 'वास्तुशास्त्र — बांधकाम व्यावसायिकांसाठी मार्गदर्शक',
    body: 'वास्तुशास्त्र ही भारतीय पारंपरिक स्थापत्यशास्त्र पद्धत आहे, जी इमारतीची रचना आठ दिशा, पंचतत्वे आणि ऊर्जा प्रवाहाशी सुसंगत ठेवते. अनेक ग्राहक संरचनात्मक व कायदेशीर गरजांसोबत वास्तु विचारतात — हे पान तुमच्या टीमसाठी जलद संदर्भ आहे, जे ग्राहकाच्या आवडत्या भाषेत समजावता येईल.',
  },
}

export interface VastuTopic {
  id: string
  icon: 'compass' | 'door' | 'flame' | 'bed' | 'droplet' | 'stairs' | 'grid' | 'map' | 'sparkle' | 'window' | 'layers' | 'building'
  diagramId?: string
  title: Record<VastuLang, string>
  points: Record<VastuLang, string[]>
}

export interface VastuVideo {
  lang: VastuLang
  youtubeId: string
  title: string
  source: string
}

// Real, publicly available YouTube videos (found via web search) — not
// produced by this app. Shown with attribution and a "watch on YouTube"
// fallback link so staff know exactly what they're showing a client.
export const vastuVideos: VastuVideo[] = [
  {
    lang: 'en',
    youtubeId: 'gufN_y5vx1U',
    title: '7-Minute Vastu Shastra: Simple Tips for a Balanced Home',
    source: 'Astro Arun Pandit · YouTube',
  },
  {
    lang: 'hi',
    youtubeId: 'DmNgf1tpCQY',
    title: 'Vastu Masterclass Episode 1 — वास्तु शास्त्र के अनुसार घर का नक्शा, 16 दिशाएं, 5 तत्व',
    source: 'YouTube',
  },
  {
    lang: 'mr',
    youtubeId: 'VPKxpQhhqDI',
    title: 'वास्तुशास्त्रानुसार घर कसे असावे?',
    source: 'Lokmat Bhakti · YouTube',
  },
]

export const vastuTopics: VastuTopic[] = [
  {
    id: 'directions',
    icon: 'compass',
    diagramId: 'direction-wheel',
    title: {
      en: 'The Eight Directions & Elements',
      hi: 'आठ दिशाएँ और पंच तत्व',
      mr: 'आठ दिशा आणि पंचतत्वे',
    },
    points: {
      en: [
        'Each of the 8 directions is linked to a ruling deity and a natural element — e.g. North-East (Ishanya) to water and sanctity, South-East (Agni) to fire.',
        'North and East are considered open, light-filled zones; South and West are treated as heavier, more solid zones.',
        'Design decisions (room placement, openings, heights) are generally weighted lighter in the NE and heavier in the SW.',
        'The five elements — Earth (Prithvi), Water (Jal), Fire (Agni), Air (Vayu) and Space (Akasha) — are each assigned a zone, and a balanced plan tries to give every element its place rather than letting one dominate.',
      ],
      hi: [
        'प्रत्येक दिशा का एक अधिष्ठाता देवता और तत्व होता है — जैसे ईशान्य (उत्तर-पूर्व) जल और पवित्रता से, आग्नेय (दक्षिण-पूर्व) अग्नि से जुड़ा है।',
        'उत्तर और पूर्व को खुला, प्रकाशयुक्त क्षेत्र माना जाता है; दक्षिण और पश्चिम को भारी, ठोस क्षेत्र माना जाता है।',
        'कमरों की ऊँचाई व भार सामान्यतः ईशान्य में हल्का तथा नैऋत्य (दक्षिण-पश्चिम) में भारी रखा जाता है।',
        'पंच तत्व — पृथ्वी, जल, अग्नि, वायु और आकाश — प्रत्येक को एक क्षेत्र सौंपा गया है, और संतुलित योजना में हर तत्व को उसका स्थान देने का प्रयास किया जाता है, ताकि कोई एक तत्व हावी न हो।',
      ],
      mr: [
        'प्रत्येक दिशेला एक अधिपती देवता आणि तत्व जोडलेले आहे — उदा. ईशान्य (उत्तर-पूर्व) जल व पावित्र्याशी, आग्नेय (दक्षिण-पूर्व) अग्नीशी संबंधित आहे.',
        'उत्तर व पूर्व दिशा मोकळी, प्रकाशमय मानली जाते; दक्षिण व पश्चिम दिशा जड व भक्कम मानली जाते.',
        'खोल्यांची उंची व वजन साधारणपणे ईशान्येला हलके आणि नैऋत्येला (दक्षिण-पश्चिम) जड ठेवले जाते.',
        'पंचतत्वे — पृथ्वी, जल, अग्नी, वायू आणि आकाश — यापैकी प्रत्येकाला एक क्षेत्र नेमलेले आहे, आणि संतुलित आराखड्यात प्रत्येक तत्वाला त्याची जागा देण्याचा प्रयत्न केला जातो, जेणेकरून एकच तत्व वरचढ होणार नाही.',
      ],
    },
  },
  {
    id: 'mandala',
    icon: 'grid',
    diagramId: 'vastu-mandala',
    title: {
      en: 'Vastu Purusha Mandala & Brahmasthan',
      hi: 'वास्तु पुरुष मंडल और ब्रह्मस्थान',
      mr: 'वास्तु पुरुष मंडल आणि ब्रह्मस्थान',
    },
    points: {
      en: [
        'The plot is conceptually divided into a 9x9 grid of 81 "padas" representing the cosmic being, Vastu Purusha.',
        'The centre square — the Brahmasthan — is traditionally kept open, light and free of heavy structure (no beam, toilet or staircase directly over it).',
        'A courtyard, skylight or open living space at the centre of the plan is a common way to honour this principle.',
      ],
      hi: [
        'भूखंड को संकल्पनात्मक रूप से 9x9 की 81 "पद" ग्रिड में बाँटा जाता है, जो वास्तु पुरुष (ब्रह्मांडीय देवता) का प्रतिनिधित्व करता है।',
        'केंद्रीय वर्ग — ब्रह्मस्थान — को परंपरागत रूप से खुला, हल्का और भारी संरचना (बीम, शौचालय, सीढ़ी) से मुक्त रखा जाता है।',
        'योजना के केंद्र में आँगन, स्काईलाइट या खुला बैठक क्षेत्र रखना इस सिद्धांत का सामान्य पालन है।',
      ],
      mr: [
        'भूखंडाची संकल्पनात्मकरीत्या 9x9 अशा 81 "पद" रचनेत विभागणी केली जाते, जी वास्तु पुरुष (विश्वव्यापी देवता) दर्शवते.',
        'मध्यवर्ती चौरस — ब्रह्मस्थान — पारंपरिकपणे मोकळा, हलका आणि जड बांधकाम (तुळई, स्वच्छतागृह, जिना) विरहित ठेवला जातो.',
        'आराखड्याच्या मध्यभागी अंगण, स्कायलाइट किंवा मोकळी बैठकीची जागा ठेवणे हे या तत्त्वाचे सर्वसामान्य पालन आहे.',
      ],
    },
  },
  {
    id: 'plot-selection',
    icon: 'map',
    title: {
      en: 'Site & Plot Selection',
      hi: 'भूखंड का चयन',
      mr: 'भूखंड निवड',
    },
    points: {
      en: [
        'A square or rectangular plot is considered ideal; triangular, L-shaped or very irregular plots are treated as less favourable unless corrected on paper.',
        'The land should ideally slope from South/South-West (higher) towards North/North-East (lower), so that rainwater naturally drains towards the sacred NE corner.',
        'A plot that is wider at the front (East/North) and narrower at the back is generally preferred over the reverse.',
        'Check the plot’s orientation against true North (not magnetic North) before finalising room layout — even a few degrees of rotation changes which pada each room falls into.',
      ],
      hi: [
        'वर्गाकार या आयताकार भूखंड को आदर्श माना जाता है; त्रिकोणीय, L-आकार या अत्यधिक अनियमित भूखंड, जब तक कागज़ पर सुधारे न जाएँ, कम शुभ माने जाते हैं।',
        'भूमि को दक्षिण/दक्षिण-पश्चिम (ऊँचा) से उत्तर/उत्तर-पूर्व (नीचा) की ओर ढलान वाला होना चाहिए, ताकि वर्षा जल स्वाभाविक रूप से पवित्र ईशान्य कोने की ओर बहे।',
        'आगे (पूर्व/उत्तर) की ओर चौड़ा और पीछे की ओर संकरा भूखंड, इसके विपरीत की तुलना में सामान्यतः बेहतर माना जाता है।',
        'कमरों की योजना बनाने से पहले भूखंड की दिशा को वास्तविक उत्तर (चुंबकीय उत्तर नहीं) के सापेक्ष जाँच लें — कुछ डिग्री का घुमाव भी बदल देता है कि कौन-सा कमरा किस पद में आता है।',
      ],
      mr: [
        'चौरस किंवा आयताकृती भूखंड आदर्श मानला जातो; त्रिकोणी, L-आकाराचे किंवा अत्यंत अनियमित भूखंड, कागदावर दुरुस्त केल्याशिवाय, कमी शुभ मानले जातात.',
        'जमिनीचा उतार दक्षिण/दक्षिण-पश्चिमेकडून (उंच) उत्तर/उत्तर-पूर्वेकडे (सखल) असावा, जेणेकरून पावसाचे पाणी नैसर्गिकरीत्या पवित्र ईशान्य कोपऱ्याकडे वाहत जाईल.',
        'समोरून (पूर्व/उत्तर) रुंद आणि मागून निमुळता होणारा भूखंड, याउलट असण्यापेक्षा सर्वसाधारणपणे अधिक चांगला मानला जातो.',
        'खोल्यांची मांडणी ठरवण्याआधी भूखंडाची दिशा खऱ्या उत्तरेच्या (चुंबकीय उत्तर नव्हे) सापेक्ष तपासा — काही अंशांचा फरकसुद्धा कोणती खोली कोणत्या पदात येते हे बदलतो.',
      ],
    },
  },
  {
    id: 'entrance',
    icon: 'door',
    diagramId: 'entrance-chart',
    title: {
      en: 'Main Entrance',
      hi: 'मुख्य प्रवेश द्वार',
      mr: 'मुख्य प्रवेशद्वार',
    },
    points: {
      en: [
        'North, North-East, East and West facing entrances are generally considered favourable.',
        'The entrance should ideally be the largest door of the house and open inward, without obstruction directly in front.',
        'A well-lit, clutter-free entrance with a threshold (doorstep) is a widely followed practice.',
        'Within each direction, specific sub-sections ("padas") are considered more auspicious than others — e.g. in the East, the sections nearest North-East are generally preferred over the ones nearest South-East; a Vastu consultant can pinpoint the exact pada for a given plot.',
      ],
      hi: [
        'उत्तर, उत्तर-पूर्व, पूर्व और पश्चिम मुखी प्रवेश द्वार सामान्यतः शुभ माने जाते हैं।',
        'प्रवेश द्वार घर का सबसे बड़ा दरवाज़ा होना चाहिए और अंदर की ओर खुलना चाहिए, सामने कोई रुकावट नहीं होनी चाहिए।',
        'अच्छी रोशनी वाला, साफ-सुथरा प्रवेश द्वार और दहलीज़ रखना एक व्यापक रूप से अपनाई जाने वाली प्रथा है।',
        'प्रत्येक दिशा के भीतर कुछ उप-खंड ("पद") दूसरों से अधिक शुभ माने जाते हैं — जैसे पूर्व में, उत्तर-पूर्व के निकट वाले खंड दक्षिण-पूर्व के निकट वाले खंडों की तुलना में अधिक पसंद किए जाते हैं; एक वास्तु सलाहकार किसी भूखंड के लिए सटीक पद बता सकता है।',
      ],
      mr: [
        'उत्तर, उत्तर-पूर्व, पूर्व आणि पश्चिम दिशेला असलेले प्रवेशद्वार सामान्यतः शुभ मानले जातात.',
        'प्रवेशद्वार घरातील सर्वात मोठा दरवाजा असावा आणि तो आतल्या बाजूने उघडावा, समोर कोणताही अडथळा नसावा.',
        'चांगली प्रकाशयोजना असलेले, नीटनेटके प्रवेशद्वार आणि उंबरठा ठेवणे ही सर्वत्र पाळली जाणारी पद्धत आहे.',
        'प्रत्येक दिशेमध्ये काही उप-भाग ("पद") इतरांपेक्षा अधिक शुभ मानले जातात — उदा. पूर्वेमध्ये, उत्तर-पूर्वेजवळील भाग दक्षिण-पूर्वेजवळील भागांपेक्षा अधिक पसंत केले जातात; वास्तु सल्लागार एखाद्या भूखंडासाठी नेमके पद सांगू शकतो.',
      ],
    },
  },
  {
    id: 'kitchen',
    icon: 'flame',
    diagramId: 'room-zone-map',
    title: {
      en: 'Kitchen Placement',
      hi: 'रसोई का स्थान',
      mr: 'स्वयंपाकघराचे स्थान',
    },
    points: {
      en: [
        'South-East (the Agni / fire corner) is the preferred location for the kitchen.',
        'The cook should ideally face East while cooking, with the stove placed away from the main door and sink.',
        'If South-East isn’t available, North-West is considered the next best option.',
        'Avoid placing the kitchen directly below a bathroom or directly opposite the main entrance; keep it a reasonable distance from the pooja room.',
      ],
      hi: [
        'रसोई के लिए दक्षिण-पूर्व (अग्नि कोण) को सबसे उपयुक्त स्थान माना जाता है।',
        'खाना बनाते समय रसोइए का मुख पूर्व दिशा की ओर होना चाहिए, तथा चूल्हा मुख्य द्वार और सिंक से दूर रखना चाहिए।',
        'यदि दक्षिण-पूर्व उपलब्ध न हो, तो उत्तर-पश्चिम को अगला सर्वोत्तम विकल्प माना जाता है।',
        'रसोई को बाथरूम के ठीक नीचे या मुख्य द्वार के ठीक सामने रखने से बचें; इसे पूजा कक्ष से उचित दूरी पर रखें।',
      ],
      mr: [
        'स्वयंपाकघरासाठी दक्षिण-पूर्व (अग्नी कोपरा) ही सर्वात योग्य जागा मानली जाते.',
        'स्वयंपाक करताना व्यक्तीचे तोंड पूर्व दिशेकडे असावे, आणि गॅस शेगडी मुख्य दरवाजा व सिंकपासून दूर असावी.',
        'दक्षिण-पूर्व उपलब्ध नसल्यास, उत्तर-पश्चिम हा पुढचा सर्वोत्तम पर्याय मानला जातो.',
        'स्वयंपाकघर स्नानगृहाच्या अगदी खाली किंवा मुख्य दरवाजाच्या अगदी समोर ठेवणे टाळा; ते पूजाघरापासून योग्य अंतरावर ठेवा.',
      ],
    },
  },
  {
    id: 'pooja',
    icon: 'sparkle',
    diagramId: 'room-zone-map',
    title: {
      en: 'Pooja (Prayer) Room',
      hi: 'पूजा कक्ष',
      mr: 'पूजाघर',
    },
    points: {
      en: [
        'North-East (Ishanya) — the most sacred corner — is the traditional location for the prayer room.',
        'The idol/altar should face West so the person praying faces East, or face East so they face West; avoid facing South.',
        'Keep this space free of storage, and ideally not directly under a bathroom or staircase.',
      ],
      hi: [
        'पूजा कक्ष के लिए परंपरागत रूप से उत्तर-पूर्व (ईशान्य) — सबसे पवित्र कोना — चुना जाता है।',
        'मूर्ति/वेदी पश्चिम की ओर रखें ताकि पूजा करने वाला पूर्व की ओर मुख करे, या पूर्व की ओर रखें ताकि वह पश्चिम की ओर मुख करे; दक्षिण की ओर मुख करने से बचें।',
        'इस स्थान को भंडारण से मुक्त रखें, और यह बाथरूम या सीढ़ी के ठीक नीचे न हो, यह सुनिश्चित करें।',
      ],
      mr: [
        'पूजाघरासाठी परंपरेनुसार उत्तर-पूर्व (ईशान्य) — सर्वात पवित्र कोपरा — निवडला जातो.',
        'मूर्ती/देव्हारा पश्चिमेकडे ठेवावा जेणेकरून पूजा करणाऱ्याचे तोंड पूर्वेकडे राहील, किंवा पूर्वेकडे ठेवून तोंड पश्चिमेकडे राहील; दक्षिणेकडे तोंड करणे टाळावे.',
        'ही जागा साठवणीपासून मुक्त ठेवा, आणि ती स्नानगृह किंवा जिन्याच्या अगदी खाली नसावी याची खात्री करा.',
      ],
    },
  },
  {
    id: 'bedroom',
    icon: 'bed',
    diagramId: 'room-zone-map',
    title: {
      en: 'Bedroom Placement',
      hi: 'शयनकक्ष का स्थान',
      mr: 'शयनकक्षाचे स्थान',
    },
    points: {
      en: [
        'South-West is recommended for the master bedroom — the heaviest, most stable corner of the plot.',
        'Sleep with the head towards South or East; sleeping with the head towards North is generally avoided.',
        'Avoid a mirror directly facing the bed, and avoid placing the bed directly under a beam.',
      ],
      hi: [
        'मुख्य शयनकक्ष के लिए दक्षिण-पश्चिम की सिफारिश की जाती है — भूखंड का सबसे भारी और स्थिर कोना।',
        'सिर दक्षिण या पूर्व की ओर करके सोएँ; सिर उत्तर की ओर करके सोने से सामान्यतः बचा जाता है।',
        'बिस्तर के ठीक सामने दर्पण रखने से बचें, और बिस्तर को सीधे बीम के नीचे न रखें।',
      ],
      mr: [
        'मुख्य शयनकक्षासाठी दक्षिण-पश्चिम दिशेची शिफारस केली जाते — भूखंडाचा सर्वात जड व स्थिर कोपरा.',
        'डोके दक्षिण किंवा पूर्वेकडे करून झोपावे; डोके उत्तरेकडे करून झोपणे सहसा टाळले जाते.',
        'पलंगासमोर थेट आरसा ठेवणे टाळा, आणि पलंग थेट तुळईखाली ठेवू नका.',
      ],
    },
  },
  {
    id: 'toilet',
    icon: 'droplet',
    diagramId: 'room-zone-map',
    title: {
      en: 'Toilets & Bathrooms',
      hi: 'शौचालय और स्नानघर',
      mr: 'स्वच्छतागृह व स्नानगृह',
    },
    points: {
      en: [
        'North-West or West is preferred for toilets; North-East is generally avoided for a toilet.',
        'Keep the toilet seat oriented North-South rather than East-West where possible.',
        'A separate, well-ventilated bathroom is preferred over combining it directly with the pooja room wall.',
      ],
      hi: [
        'शौचालय के लिए उत्तर-पश्चिम या पश्चिम दिशा उपयुक्त मानी जाती है; उत्तर-पूर्व में शौचालय से सामान्यतः बचा जाता है।',
        'जहाँ संभव हो, शौचालय की सीट को पूर्व-पश्चिम के बजाय उत्तर-दक्षिण दिशा में रखें।',
        'पूजा कक्ष की दीवार से सीधे जुड़े होने की बजाय, एक अलग और अच्छी हवादार स्नानघर को प्राथमिकता दी जाती है।',
      ],
      mr: [
        'स्वच्छतागृहासाठी उत्तर-पश्चिम किंवा पश्चिम दिशा योग्य मानली जाते; उत्तर-पूर्वेला स्वच्छतागृह सहसा टाळले जाते.',
        'शक्य असल्यास, कमोडची दिशा पूर्व-पश्चिमऐवजी उत्तर-दक्षिण ठेवावी.',
        'पूजाघराच्या भिंतीला थेट जोडण्याऐवजी, वेगळे व हवेशीर स्नानगृह असणे पसंत केले जाते.',
      ],
    },
  },
  {
    id: 'staircase',
    icon: 'stairs',
    diagramId: 'room-zone-map',
    title: {
      en: 'Staircase',
      hi: 'सीढ़ियाँ',
      mr: 'जिना',
    },
    points: {
      en: [
        'South, South-West or West are preferred locations for the staircase.',
        'Stairs are traditionally built to ascend in a clockwise direction, with an odd number of steps.',
        'Avoid placing a staircase directly above the main entrance or the Brahmasthan (centre).',
      ],
      hi: [
        'सीढ़ी के लिए दक्षिण, दक्षिण-पश्चिम या पश्चिम दिशा उपयुक्त मानी जाती है।',
        'सीढ़ियाँ परंपरागत रूप से दक्षिणावर्त (क्लॉकवाइज़) दिशा में चढ़ने के लिए और विषम संख्या में सीढ़ियों के साथ बनाई जाती हैं।',
        'मुख्य द्वार या ब्रह्मस्थान (केंद्र) के ठीक ऊपर सीढ़ी बनाने से बचें।',
      ],
      mr: [
        'जिन्यासाठी दक्षिण, दक्षिण-पश्चिम किंवा पश्चिम दिशा योग्य मानली जाते.',
        'जिना पारंपरिकपणे घड्याळाच्या काट्याच्या दिशेने चढणारा आणि पायऱ्यांची संख्या विषम ठेवून बांधला जातो.',
        'मुख्य प्रवेशद्वार किंवा ब्रह्मस्थानाच्या (मध्यभागी) अगदी वर जिना बांधणे टाळावे.',
      ],
    },
  },
  {
    id: 'openings',
    icon: 'window',
    title: {
      en: 'Windows, Ventilation & Colour',
      hi: 'खिड़कियाँ, वेंटिलेशन और रंग',
      mr: 'खिडक्या, हवेशीरपणा आणि रंग',
    },
    points: {
      en: [
        'More and larger windows/openings on the North and East let in morning light and keep those "light" zones open, as the principle intends.',
        'Fewer, smaller openings on the South and West reduce harsh afternoon heat and keep those "heavy" zones solid.',
        'Light, cool colours (white, light blue, light green, cream) suit North and East-facing rooms; earthy tones (brown, terracotta, ochre) suit South and South-West rooms.',
        'Cross-ventilation — an opening on at least two sides of a room — is recommended wherever the plan allows it.',
      ],
      hi: [
        'उत्तर और पूर्व में अधिक तथा बड़ी खिड़कियाँ/खुलने प्रातःकालीन प्रकाश को अंदर आने देते हैं और उन "हल्के" क्षेत्रों को सिद्धांतानुसार खुला रखते हैं।',
        'दक्षिण और पश्चिम में कम व छोटे खुलने दोपहर की तेज़ गर्मी को कम करते हैं और उन "भारी" क्षेत्रों को ठोस बनाए रखते हैं।',
        'हल्के, ठंडे रंग (सफ़ेद, हल्का नीला, हल्का हरा, क्रीम) उत्तर और पूर्व मुखी कमरों के लिए उपयुक्त हैं; मिट्टी जैसे रंग (भूरा, टेराकोटा, गेरुआ) दक्षिण और दक्षिण-पश्चिम कमरों के लिए उपयुक्त हैं।',
        'जहाँ भी योजना अनुमति दे, क्रॉस-वेंटिलेशन — किसी कमरे की कम से कम दो दीवारों में खुलना — की सिफारिश की जाती है।',
      ],
      mr: [
        'उत्तर व पूर्वेला जास्त आणि मोठ्या खिडक्या/खुलेपणा सकाळचा प्रकाश आत येऊ देतो आणि ती "हलकी" क्षेत्रे तत्त्वानुसार मोकळी ठेवतो.',
        'दक्षिण व पश्चिमेला कमी व लहान खिडक्या दुपारची तीव्र उष्णता कमी करतात आणि ती "जड" क्षेत्रे भक्कम ठेवतात.',
        'हलके, थंड रंग (पांढरा, फिकट निळा, फिकट हिरवा, क्रीम) उत्तर व पूर्वाभिमुख खोल्यांसाठी योग्य; मातीसदृश रंग (तपकिरी, टेराकोटा, गेरू) दक्षिण व दक्षिण-पश्चिम खोल्यांसाठी योग्य.',
        'आराखडा परवानगी देईल तिथे क्रॉस-व्हेंटिलेशन — खोलीच्या किमान दोन बाजूंना खुलेपणा — असण्याची शिफारस केली जाते.',
      ],
    },
  },
  {
    id: 'floors-roof',
    icon: 'layers',
    title: {
      en: 'Number of Floors & Roof',
      hi: 'मंज़िलों की संख्या और छत',
      mr: 'मजल्यांची संख्या आणि छप्पर',
    },
    points: {
      en: [
        'When adding floors, keep the South and West portions taller or more built-up than the North and East, so the structure stays "heavier" on that side.',
        'An overhead water tank is best placed in the South-West; avoid placing it directly above the pooja room or kitchen.',
        'A flat roof should have a gentle slope for rainwater drainage, ideally directing flow towards North or North-East.',
        'If building for future vertical expansion, plan the staircase and shaft locations now so they stay South/South-West-aligned on every floor.',
      ],
      hi: [
        'मंज़िलें जोड़ते समय दक्षिण और पश्चिम भाग को उत्तर और पूर्व की तुलना में ऊँचा या अधिक निर्मित रखें, ताकि संरचना उस ओर "भारी" बनी रहे।',
        'ओवरहेड पानी की टंकी दक्षिण-पश्चिम में रखना सबसे उपयुक्त है; इसे पूजा कक्ष या रसोई के ठीक ऊपर रखने से बचें।',
        'समतल छत में वर्षा जल निकासी हेतु हल्की ढलान होनी चाहिए, आदर्श रूप से उत्तर या उत्तर-पूर्व की ओर प्रवाहित करते हुए।',
        'यदि भविष्य में ऊर्ध्वाधर विस्तार के लिए निर्माण कर रहे हैं, तो सीढ़ी और शाफ़्ट का स्थान अभी से तय करें ताकि वे हर मंज़िल पर दक्षिण/दक्षिण-पश्चिम में संरेखित रहें।',
      ],
      mr: [
        'मजले वाढवताना, दक्षिण व पश्चिम भाग उत्तर व पूर्वेपेक्षा उंच किंवा अधिक बांधलेला ठेवा, जेणेकरून रचना त्या बाजूला "जड" राहील.',
        'ओव्हरहेड पाण्याची टाकी दक्षिण-पश्चिमेला ठेवणे सर्वात योग्य; ती पूजाघर किंवा स्वयंपाकघराच्या अगदी वर ठेवणे टाळा.',
        'सपाट छतावर पावसाच्या पाण्याचा निचरा होण्यासाठी हलका उतार असावा, शक्यतो उत्तर किंवा उत्तर-पूर्वेकडे पाणी वाहील असा.',
        'भविष्यात उभी वाढ (अधिक मजले) करायची असल्यास, जिना व शाफ्टची जागा आताच ठरवा जेणेकरून ती प्रत्येक मजल्यावर दक्षिण/दक्षिण-पश्चिमेला संरेखित राहील.',
      ],
    },
  },
  {
    id: 'boundary-water',
    icon: 'droplet',
    title: {
      en: 'Boundary Wall, Garden & Water Tank',
      hi: 'सीमा दीवार, बगीचा और पानी की टंकी',
      mr: 'सीमाभिंत, बाग आणि पाण्याची टाकी',
    },
    points: {
      en: [
        'An underground water tank, borewell or sump is best located in the North-East.',
        'The boundary (compound) wall is kept equal height or slightly lower on the North and East sides, and can be taller on the South and West.',
        'Avoid large, heavy trees close to the house on the North or East, as they block light; they suit the South or West side better for shade.',
        'Keep the North-East corner of the plot free of garbage, overhead tanks or heavy storage — it is meant to stay the lightest part of the site.',
      ],
      hi: [
        'भूमिगत पानी की टंकी, बोरवेल या सम्प उत्तर-पूर्व में रखना सबसे उपयुक्त है।',
        'सीमा (कंपाउंड) दीवार उत्तर और पूर्व दिशा में बराबर या थोड़ी कम ऊँचाई की रखी जाती है, और दक्षिण व पश्चिम में ऊँची रखी जा सकती है।',
        'घर के उत्तर या पूर्व में बड़े, भारी पेड़ लगाने से बचें क्योंकि वे प्रकाश को रोकते हैं; छाया के लिए वे दक्षिण या पश्चिम दिशा में बेहतर रहते हैं।',
        'भूखंड के उत्तर-पूर्व कोने को कचरे, ओवरहेड टंकी या भारी भंडारण से मुक्त रखें — यह स्थल का सबसे हल्का हिस्सा बना रहना चाहिए।',
      ],
      mr: [
        'भूमिगत पाण्याची टाकी, बोअरवेल किंवा सम्प उत्तर-पूर्वेला ठेवणे सर्वात योग्य.',
        'सीमाभिंत उत्तर व पूर्व दिशेला समान किंवा किंचित कमी उंचीची ठेवली जाते, आणि दक्षिण व पश्चिमेला उंच ठेवता येते.',
        'घराच्या उत्तर किंवा पूर्वेला मोठी, जड झाडे लावणे टाळा कारण ती प्रकाश अडवतात; सावलीसाठी ती दक्षिण किंवा पश्चिम बाजूला अधिक योग्य असतात.',
        'भूखंडाचा उत्तर-पूर्व कोपरा कचरा, ओव्हरहेड टाकी किंवा जड साठवणुकीपासून मुक्त ठेवा — तो जागेचा सर्वात हलका भाग राहणे अपेक्षित आहे.',
      ],
    },
  },
  {
    id: 'commercial',
    icon: 'building',
    title: {
      en: 'Vastu for Commercial Spaces',
      hi: 'वाणिज्यिक स्थानों हेतु वास्तु',
      mr: 'व्यावसायिक जागेसाठी वास्तु',
    },
    points: {
      en: [
        'For an office or shop, the cash counter or reception works best in the North or North-East, with the cashier facing North or East while seated.',
        'The owner’s or manager’s cabin is best placed in the South-West, for a sense of authority and stability.',
        'Entrances in the North, East or North-West are considered good for footfall and business growth.',
        'Keep heavy machinery, storage or the server/electrical room in the South or South-West; keep the North-East corner open and uncluttered, just like in a home.',
      ],
      hi: [
        'कार्यालय या दुकान के लिए, कैश काउंटर या रिसेप्शन उत्तर या उत्तर-पूर्व में सबसे अच्छा रहता है, और बैठते समय कैशियर का मुख उत्तर या पूर्व की ओर होना चाहिए।',
        'मालिक या प्रबंधक का केबिन अधिकार और स्थिरता की भावना के लिए दक्षिण-पश्चिम में रखना सबसे उपयुक्त है।',
        'उत्तर, पूर्व या उत्तर-पश्चिम में प्रवेश द्वार ग्राहकों की आवाजाही और व्यापार वृद्धि के लिए शुभ माने जाते हैं।',
        'भारी मशीनरी, भंडारण या सर्वर/इलेक्ट्रिकल कक्ष दक्षिण या दक्षिण-पश्चिम में रखें; घर की तरह ही उत्तर-पूर्व कोने को खुला और अव्यवस्था-मुक्त रखें।',
      ],
      mr: [
        'कार्यालय किंवा दुकानासाठी, कॅश काउंटर किंवा स्वागतकक्ष उत्तर किंवा उत्तर-पूर्वेला सर्वोत्तम ठरतो, आणि बसताना कॅशियरचे तोंड उत्तर किंवा पूर्वेकडे असावे.',
        'मालक किंवा व्यवस्थापकाचे केबिन अधिकार व स्थिरतेच्या भावनेसाठी दक्षिण-पश्चिमेला ठेवणे सर्वात योग्य.',
        'उत्तर, पूर्व किंवा उत्तर-पश्चिमेला प्रवेशद्वार ग्राहकांच्या ये-जा आणि व्यवसायवाढीसाठी शुभ मानले जाते.',
        'जड यंत्रसामग्री, साठवण किंवा सर्व्हर/इलेक्ट्रिकल खोली दक्षिण किंवा दक्षिण-पश्चिमेला ठेवा; घराप्रमाणेच उत्तर-पूर्व कोपरा मोकळा व नीटनेटका ठेवा.',
      ],
    },
  },
  {
    id: 'dosh',
    icon: 'sparkle',
    title: {
      en: 'Common Vastu Dosh & Simple Remedies',
      hi: 'सामान्य वास्तु दोष और सरल उपाय',
      mr: 'सामान्य वास्तु दोष आणि सोपे उपाय',
    },
    points: {
      en: [
        'Irregular plot shapes or a missing corner is called a "dosh" (defect) — often corrected on paper with boundary wall adjustments or symbolic remedies rather than demolition.',
        'A heavy structure in the North-East is a commonly cited dosh; lightening that zone (smaller openings elsewhere, lighter material) is a typical remedy.',
        'These are traditional beliefs passed down through generations — always combine them with sound structural engineering, local building codes and the client’s practical needs; Vastu should guide layout preferences, not override safety.',
      ],
      hi: [
        'अनियमित भूखंड आकार या कोने की कमी को "दोष" कहा जाता है — इसे प्रायः तोड़फोड़ के बजाय सीमा दीवार समायोजन या प्रतीकात्मक उपायों से कागज़ पर ठीक किया जाता है।',
        'उत्तर-पूर्व में भारी संरचना एक सामान्य रूप से बताया जाने वाला दोष है; उस क्षेत्र को हल्का करना (अन्यत्र छोटे खुलने, हल्की सामग्री) एक सामान्य उपाय है।',
        'ये पीढ़ियों से चली आ रही पारंपरिक मान्यताएँ हैं — इन्हें हमेशा उचित संरचनात्मक इंजीनियरिंग, स्थानीय भवन नियमों और ग्राहक की व्यावहारिक आवश्यकताओं के साथ जोड़ें; वास्तु को लेआउट की प्राथमिकता तय करने दें, सुरक्षा को प्रभावित न करने दें।',
      ],
      mr: [
        'अनियमित भूखंड आकार किंवा कोपरा गहाळ असणे यास "दोष" म्हणतात — हे सहसा पाडकामाऐवजी सीमाभिंत समायोजन किंवा प्रतीकात्मक उपायांनी कागदावर दुरुस्त केले जाते.',
        'उत्तर-पूर्वेला जड बांधकाम असणे हा सामान्यपणे सांगितला जाणारा दोष आहे; ती जागा हलकी करणे (इतरत्र लहान खिडक्या, हलके साहित्य) हा नेहमीचा उपाय आहे.',
        'या पिढ्यानपिढ्या चालत आलेल्या पारंपरिक समजुती आहेत — त्या नेहमी योग्य स्ट्रक्चरल इंजिनिअरिंग, स्थानिक बांधकाम नियम आणि ग्राहकाच्या व्यावहारिक गरजांसोबत जोडाव्यात; वास्तुने मांडणीची प्राधान्ये ठरवावीत, सुरक्षिततेवर मात करू नये.',
      ],
    },
  },
]
