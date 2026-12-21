// Title and opening introduction of the four market lessons. English stays in intro-*.ts.
// No font is set here: the text inherits the website fonts (Inter for Latin, Jameel Noori Nastaleeq for Urdu).
type Tx = Record<'ur' | 'hi' | 'nl' | 'ar' | 'es', [string, string]>;
export const INTRO_TX: Record<string, Tx> = {
  'introduction-to-forex-trading': {
    ur: ['فاریکس ٹریڈنگ کا تعارف: کرنسی جوڑے، پِپس اور سیشنز', 'فاریکس مارکیٹ کے لیے ابتدائی رہنما: کرنسی جوڑوں کی قیمت کیسے لکھی جاتی ہے، پِپ کیا ہے، مارکیٹ کب کھلتی ہے، قیمتوں کو کیا چیز حرکت دیتی ہے اور محفوظ آغاز کیسے کریں۔'],
    hi: ['फ़ॉरेक्स ट्रेडिंग का परिचय: करेंसी पेयर, पिप और सेशन', 'फ़ॉरेक्स बाज़ार की शुरुआती गाइड: करेंसी पेयर का भाव कैसे लिखा जाता है, पिप क्या है, बाज़ार कब खुलता है, भाव किससे चलते हैं और सुरक्षित शुरुआत कैसे करें।'],
    nl: ['Introductie tot forex-handel: valutaparen, pips en sessies', 'Een beginnersgids voor de forexmarkt: hoe valutaparen worden genoteerd, wat een pip is, wanneer de markt open is, wat koersen beweegt en hoe je veilig begint.'],
    ar: ['مقدمة في تداول الفوركس: أزواج العملات والنقاط والجلسات', 'دليل المبتدئين إلى سوق الفوركس: كيف تُسعَّر أزواج العملات، وما هي النقطة، ومتى يفتح السوق، وما الذي يحرك الأسعار، وكيف تبدأ بأمان.'],
    es: ['Introducción al trading de forex: pares de divisas, pips y sesiones', 'Guía para principiantes del mercado forex: cómo se cotizan los pares, qué es un pip, cuándo abre el mercado, qué mueve los precios y cómo empezar con seguridad.'],
  },
  'introduction-to-crypto-trading': {
    ur: ['کرپٹو ٹریڈنگ کا تعارف: کوائنز، ایکسچینجز اور رسک', 'کرپٹو ٹریڈنگ کے لیے ابتدائی رہنما: کوائن اور اسٹیبل کوائن کیا ہیں، اسپاٹ اور فیوچرز ٹریڈنگ میں کیا فرق ہے، مارکیٹ کبھی بند کیوں نہیں ہوتی اور ایکسچینجز پر محفوظ کیسے رہیں۔'],
    hi: ['क्रिप्टो ट्रेडिंग का परिचय: कॉइन, एक्सचेंज और जोखिम', 'क्रिप्टो ट्रेडिंग की शुरुआती गाइड: कॉइन और स्टेबलकॉइन क्या हैं, स्पॉट और फ़्यूचर्स ट्रेडिंग में क्या अंतर है, बाज़ार कभी बंद क्यों नहीं होता और एक्सचेंज पर सुरक्षित कैसे रहें।'],
    nl: ['Introductie tot cryptohandel: munten, exchanges en risico', 'Een beginnersgids voor cryptohandel: wat munten en stablecoins zijn, hoe spot en futures verschillen, waarom de markt nooit sluit en hoe je veilig blijft op exchanges.'],
    ar: ['مقدمة في تداول العملات الرقمية: العملات والمنصات والمخاطر', 'دليل المبتدئين لتداول العملات الرقمية: ما هي العملات والعملات المستقرة، وكيف يختلف التداول الفوري عن العقود الآجلة، ولماذا لا يغلق السوق أبدًا، وكيف تحمي نفسك في المنصات.'],
    es: ['Introducción al trading de criptomonedas: monedas, exchanges y riesgo', 'Guía para principiantes del trading de criptomonedas: qué son las monedas y las stablecoins, en qué se diferencian spot y futuros, por qué el mercado nunca cierra y cómo estar seguro en los exchanges.'],
  },
  'introduction-to-deriv-synthetic-indices': {
    ur: ['ڈیریو اور سنتھیٹک انڈیسز کا تعارف: وولیٹیلیٹی، بوم اور کریش', 'ڈیریو اور اس کے سنتھیٹک انڈیسز کے لیے ابتدائی رہنما: یہ کیا ہیں، وولیٹیلیٹی، بوم اور کریش انڈیسز کیسے چلتے ہیں، خطرات کیا ہیں اور ڈیمو اکاؤنٹ پر مشق کیسے کریں۔'],
    hi: ['डेरिव और सिंथेटिक इंडेक्स का परिचय: वोलैटिलिटी, बूम और क्रैश', 'डेरिव और उसके सिंथेटिक इंडेक्स की शुरुआती गाइड: ये क्या हैं, वोलैटिलिटी, बूम और क्रैश इंडेक्स कैसे चलते हैं, जोखिम क्या हैं और डेमो अकाउंट पर अभ्यास कैसे करें।'],
    nl: ['Introductie tot Deriv en synthetische indices: Volatility, Boom en Crash', 'Een beginnersgids voor Deriv en zijn synthetische indices: wat ze zijn, hoe Volatility-, Boom- en Crash-indices zich gedragen, wat de risico’s zijn en hoe je op een demoaccount oefent.'],
    ar: ['مقدمة في Deriv والمؤشرات الاصطناعية: التقلب والطفرة والانهيار', 'دليل المبتدئين إلى Deriv ومؤشراته الاصطناعية: ما هي، وكيف تتصرف مؤشرات Volatility وBoom وCrash، وما مخاطرها، وكيف تتدرب على حساب تجريبي.'],
    es: ['Introducción a Deriv y los índices sintéticos: Volatility, Boom y Crash', 'Guía para principiantes de Deriv y sus índices sintéticos: qué son, cómo se comportan los índices Volatility, Boom y Crash, qué riesgos tienen y cómo practicar en una cuenta demo.'],
  },
  'introduction-to-stock-indices': {
    ur: ['اسٹاک انڈیسز کا تعارف: S&P 500، Nasdaq، Dow Jones اور مزید', 'اسٹاک انڈیسز کے لیے ابتدائی رہنما: انڈیکس کیا ہے، S&P 500 اور Nasdaq 100 جیسی مشہور مثالیں، انڈیکس CFD کیسے ٹریڈ ہوتے ہیں، ٹریڈنگ کے اوقات، گیپس اور انہیں حرکت دینے والی چیزیں۔'],
    hi: ['स्टॉक इंडेक्स का परिचय: S&P 500, Nasdaq, Dow Jones और अन्य', 'स्टॉक इंडेक्स की शुरुआती गाइड: इंडेक्स क्या है, S&P 500 और Nasdaq 100 जैसे मशहूर उदाहरण, इंडेक्स CFD कैसे ट्रेड होते हैं, ट्रेडिंग का समय, गैप और उन्हें चलाने वाली बातें।'],
    nl: ['Introductie tot aandelenindices: S&P 500, Nasdaq, Dow Jones en meer', 'Een beginnersgids voor aandelenindices: wat een index is, bekende voorbeelden zoals de S&P 500 en Nasdaq 100, hoe index-CFD’s worden verhandeld, handelstijden, koersgaten en wat ze beweegt.'],
    ar: ['مقدمة في مؤشرات الأسهم: S&P 500 وناسداك وداو جونز وغيرها', 'دليل المبتدئين إلى مؤشرات الأسهم: ما هو المؤشر، وأمثلة مشهورة مثل S&P 500 وNasdaq 100، وكيف تُتداول عقود فروقات المؤشرات، وساعات التداول والفجوات وما الذي يحركها.'],
    es: ['Introducción a los índices bursátiles: S&P 500, Nasdaq, Dow Jones y más', 'Guía para principiantes de los índices bursátiles: qué es un índice, ejemplos como el S&P 500 y el Nasdaq 100, cómo se operan los CFD de índices, horarios, huecos y qué los mueve.'],
  },
};
