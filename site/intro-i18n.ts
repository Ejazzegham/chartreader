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
    ur: ['کرپٹو ٹریڈنگ کا تعارف: کوائنز، ایکسچینجز اور رسک', 'بٹ کوائن اور ایتھیریم جیسی کرپٹو کرنسیاں ڈیجیٹل اثاثے ہیں جو کسی مرکزی بینک کے بجائے بلاک چین پر چلتی ہیں۔ یہ مارکیٹ ہر وقت کھلی رہتی ہے اور قیمتیں تیزی سے بدل سکتی ہیں، اسی لیے اس میں خطرہ بھی زیادہ ہے۔ حکمتِ عملی سیکھنے سے پہلے اس کی بنیاد سمجھیں۔'],
    hi: ['क्रिप्टो ट्रेडिंग का परिचय: कॉइन, एक्सचेंज और जोखिम', 'बिटकॉइन और एथेरियम जैसी क्रिप्टोकरेंसी डिजिटल संपत्तियाँ हैं, जो किसी केंद्रीय बैंक के बजाय ब्लॉकचेन पर चलती हैं। यह बाज़ार हर समय खुला रहता है और भाव तेज़ी से बदल सकते हैं, इसलिए जोखिम भी ज़्यादा है। कोई रणनीति सीखने से पहले इसकी बुनियाद समझें।'],
    nl: ['Introductie tot cryptohandel: munten, exchanges en risico', 'Cryptomunten zoals Bitcoin en Ethereum zijn digitale bezittingen die op blockchains draaien in plaats van door een centrale bank te worden uitgegeven. De markt is altijd open en koersen kunnen hard bewegen, wat haar ook riskant maakt. Begrijp de basis voordat je een strategie leert.'],
    ar: ['مقدمة في تداول العملات الرقمية: العملات والمنصات والمخاطر', 'العملات الرقمية مثل بيتكوين وإيثيريوم أصول رقمية تعمل على سلاسل الكتل ولا يصدرها بنك مركزي. السوق مفتوح على مدار الساعة وقد تتحرك الأسعار بقوة، ولهذا فهو عالي المخاطر. افهم الأساسيات قبل أن تتعلم أي استراتيجية.'],
    es: ['Introducción al trading de criptomonedas: monedas, exchanges y riesgo', 'Las criptomonedas como Bitcoin y Ethereum son activos digitales que funcionan en cadenas de bloques, sin un banco central que las emita. El mercado nunca cierra y los movimientos pueden ser grandes, por eso es arriesgado. Entiende lo básico antes de aprender una estrategia.'],
  },
  'introduction-to-deriv-synthetic-indices': {
    ur: ['ڈیریو اور سنتھیٹک انڈیسز کا تعارف: وولیٹیلیٹی، بوم اور کریش', 'ڈیریو (Deriv) ایک آن لائن بروکر ہے جو اپنے سنتھیٹک انڈیسز کی وجہ سے زیادہ جانا جاتا ہے۔ ان کے چارٹ عام مارکیٹ جیسے لگتے ہیں، مگر یہ حقیقی کمپنیاں، کرنسیاں یا کوائن نہیں ہوتے۔ وولیٹیلیٹی، بوم اور کریش انڈیسز میں خاص احتیاط ضروری ہے۔ یہ صرف تعلیمی معلومات ہیں۔'],
    hi: ['डेरिव और सिंथेटिक इंडेक्स का परिचय: वोलैटिलिटी, बूम और क्रैश', 'डेरिव (Deriv) एक ऑनलाइन ब्रोकर है, जो अपने सिंथेटिक इंडेक्स के लिए सबसे ज़्यादा जाना जाता है। इनके चार्ट आम बाज़ार जैसे दिखते हैं, पर ये असली कंपनियाँ, मुद्राएँ या कॉइन नहीं हैं। वोलैटिलिटी, बूम और क्रैश इंडेक्स में ख़ास सावधानी चाहिए। यह केवल शिक्षा के लिए है।'],
    nl: ['Introductie tot Deriv en synthetische indices: Volatility, Boom en Crash', 'Deriv is een online broker die vooral bekend is om zijn synthetische indices. Ze zien eruit als gewone grafieken, maar het zijn geen echte bedrijven, valuta’s of munten. Volatility-, Boom- en Crash-indices vragen extra voorzichtigheid. Dit is alleen educatie.'],
    ar: ['مقدمة في Deriv والمؤشرات الاصطناعية: التقلب والطفرة والانهيار', 'Deriv وسيط عبر الإنترنت يشتهر بمؤشراته الاصطناعية. تبدو رسومها البيانية عادية، لكنها ليست شركات أو عملات حقيقية. وتتطلب مؤشرات التقلب والطفرة (Boom) والانهيار (Crash) حذرًا إضافيًا. هذا المحتوى للتعليم فقط.'],
    es: ['Introducción a Deriv y los índices sintéticos: Volatility, Boom y Crash', 'Deriv es un bróker en línea conocido sobre todo por sus índices sintéticos. Parecen gráficos normales, pero no son empresas, divisas ni monedas reales. Los índices Volatility, Boom y Crash exigen especial cuidado. Este contenido es solo educativo.'],
  },
  'introduction-to-stock-indices': {
    ur: ['اسٹاک انڈیسز کا تعارف: S&P 500، Nasdaq، Dow Jones اور مزید', 'اسٹاک انڈیکس بہت سے شیئرز کو ایک ہی نمبر میں دکھاتا ہے۔ کسی ایک کمپنی کو چننے کے بجائے آپ پورے گروپ کی کارکردگی دیکھتے اور اس پر ٹریڈ کر سکتے ہیں، جیسے S&P 500، Nasdaq اور Dow Jones۔ ان کے کھلنے کے اوقات اور گیپس پر خاص توجہ دیں۔'],
    hi: ['स्टॉक इंडेक्स का परिचय: S&P 500, Nasdaq, Dow Jones और अन्य', 'स्टॉक इंडेक्स कई शेयरों के समूह को एक संख्या में दिखाता है। किसी एक कंपनी को चुनने के बजाय आप पूरे समूह को देख और ट्रेड कर सकते हैं, जैसे S&P 500, Nasdaq और Dow Jones। इनके खुलने के समय और गैप पर ख़ास ध्यान दें।'],
    nl: ['Introductie tot aandelenindices: S&P 500, Nasdaq, Dow Jones en meer', 'Een aandelenindex toont een groep aandelen als één getal. In plaats van één bedrijf te kiezen, volg en verhandel je de hele groep, zoals de S&P 500, Nasdaq en Dow Jones. Let goed op hun openingstijden en koersgaten.'],
    ar: ['مقدمة في مؤشرات الأسهم: S&P 500 وناسداك وداو جونز وغيرها', 'يعرض مؤشر الأسهم مجموعة من الأسهم في رقم واحد. فبدلًا من اختيار شركة واحدة، تتابع المجموعة كلها ويمكنك تداولها، مثل S&P 500 وناسداك وداو جونز. انتبه جيدًا لساعات افتتاحها وللفجوات السعرية.'],
    es: ['Introducción a los índices bursátiles: S&P 500, Nasdaq, Dow Jones y más', 'Un índice bursátil resume un grupo de acciones en un solo número. En lugar de elegir una empresa, sigues y puedes operar todo el grupo, como el S&P 500, el Nasdaq y el Dow Jones. Presta atención a sus horarios de apertura y a los huecos de precio.'],
  },
};
