// Title and opening introduction of the four market lessons. English stays in intro-*.ts.
// No font is set here: the text inherits the website fonts (Inter for Latin, Jameel Noori Nastaleeq for Urdu).
type Tx = Record<'ur' | 'hi' | 'nl' | 'ar' | 'es', [string, string]>;
export const INTRO_TX: Record<string, Tx> = {
  'introduction-to-forex-trading': {
    ur: ['فاریکس ٹریڈنگ کا تعارف', 'فاریکس (فارن ایکسچینج) وہ مارکیٹ ہے جہاں ایک کرنسی کا دوسری سے تبادلہ ہوتا ہے۔ یہ دنیا کی سب سے بڑی مالیاتی مارکیٹ ہے جہاں روزانہ کھربوں ڈالر کا لین دین ہوتا ہے۔ کوئی بھی ٹریڈ لگانے سے پہلے کرنسی جوڑوں، پِپس اور ٹریڈنگ سیشنز کو سمجھیں۔'],
    hi: ['फ़ॉरेक्स ट्रेडिंग का परिचय', 'फ़ॉरेक्स (विदेशी मुद्रा) वह बाज़ार है जहाँ एक मुद्रा को दूसरी से बदला जाता है। यह दुनिया का सबसे बड़ा वित्तीय बाज़ार है, जहाँ रोज़ खरबों डॉलर का लेन-देन होता है। कोई भी ट्रेड लगाने से पहले करेंसी पेयर, पिप और ट्रेडिंग सेशन को समझें।'],
    nl: ['Introductie tot forex-handel', 'Forex (foreign exchange) is de markt waar de ene valuta voor de andere wordt geruild. Het is de grootste financiële markt ter wereld, met dagelijks biljoenen dollars aan omzet. Leer eerst wat valutaparen, pips en handelssessies zijn voordat je een trade opent.'],
    ar: ['مقدمة في تداول الفوركس', 'الفوركس (سوق الصرف الأجنبي) هو السوق الذي تُستبدل فيه عملة بأخرى. وهو أكبر سوق مالي في العالم، إذ تُتداول فيه تريليونات الدولارات يوميًا. افهم أزواج العملات والنقاط وجلسات التداول قبل أن تفتح أي صفقة.'],
    es: ['Introducción al trading de forex', 'Forex (mercado de divisas) es donde se cambia una moneda por otra. Es el mercado financiero más grande del mundo, con billones de dólares negociados cada día. Antes de abrir una operación, aprende qué son los pares de divisas, los pips y las sesiones.'],
  },
  'introduction-to-crypto-trading': {
    ur: ['کرپٹو ٹریڈنگ کا تعارف', 'بٹ کوائن اور ایتھیریم جیسی کرپٹو کرنسیاں ڈیجیٹل اثاثے ہیں جو کسی مرکزی بینک کے بجائے بلاک چین پر چلتی ہیں۔ یہ مارکیٹ ہر وقت کھلی رہتی ہے اور قیمتیں تیزی سے بدل سکتی ہیں، اسی لیے اس میں خطرہ بھی زیادہ ہے۔ حکمتِ عملی سیکھنے سے پہلے اس کی بنیاد سمجھیں۔'],
    hi: ['क्रिप्टो ट्रेडिंग का परिचय', 'बिटकॉइन और एथेरियम जैसी क्रिप्टोकरेंसी डिजिटल संपत्तियाँ हैं, जो किसी केंद्रीय बैंक के बजाय ब्लॉकचेन पर चलती हैं। यह बाज़ार हर समय खुला रहता है और भाव तेज़ी से बदल सकते हैं, इसलिए जोखिम भी ज़्यादा है। कोई रणनीति सीखने से पहले इसकी बुनियाद समझें।'],
    nl: ['Introductie tot cryptohandel', 'Cryptomunten zoals Bitcoin en Ethereum zijn digitale bezittingen die op blockchains draaien in plaats van door een centrale bank te worden uitgegeven. De markt is altijd open en koersen kunnen hard bewegen, wat haar ook riskant maakt. Begrijp de basis voordat je een strategie leert.'],
    ar: ['مقدمة في تداول العملات الرقمية', 'العملات الرقمية مثل بيتكوين وإيثيريوم أصول رقمية تعمل على سلاسل الكتل ولا يصدرها بنك مركزي. السوق مفتوح على مدار الساعة وقد تتحرك الأسعار بقوة، ولهذا فهو عالي المخاطر. افهم الأساسيات قبل أن تتعلم أي استراتيجية.'],
    es: ['Introducción al trading de criptomonedas', 'Las criptomonedas como Bitcoin y Ethereum son activos digitales que funcionan en cadenas de bloques, sin un banco central que las emita. El mercado nunca cierra y los movimientos pueden ser grandes, por eso es arriesgado. Entiende lo básico antes de aprender una estrategia.'],
  },
  'introduction-to-deriv-synthetic-indices': {
    ur: ['ڈیریو اور سنتھیٹک انڈیسز کا تعارف', 'ڈیریو (Deriv) ایک آن لائن بروکر ہے جو اپنے سنتھیٹک انڈیسز کی وجہ سے زیادہ جانا جاتا ہے۔ ان کے چارٹ عام مارکیٹ جیسے لگتے ہیں، مگر یہ حقیقی کمپنیاں، کرنسیاں یا کوائن نہیں ہوتے۔ وولیٹیلیٹی، بوم اور کریش انڈیسز میں خاص احتیاط ضروری ہے۔ یہ صرف تعلیمی معلومات ہیں۔'],
    hi: ['डेरिव और सिंथेटिक इंडेक्स का परिचय', 'डेरिव (Deriv) एक ऑनलाइन ब्रोकर है, जो अपने सिंथेटिक इंडेक्स के लिए सबसे ज़्यादा जाना जाता है। इनके चार्ट आम बाज़ार जैसे दिखते हैं, पर ये असली कंपनियाँ, मुद्राएँ या कॉइन नहीं हैं। वोलैटिलिटी, बूम और क्रैश इंडेक्स में ख़ास सावधानी चाहिए। यह केवल शिक्षा के लिए है।'],
    nl: ['Introductie tot Deriv en synthetische indices', 'Deriv is een online broker die vooral bekend is om zijn synthetische indices. Ze zien eruit als gewone grafieken, maar het zijn geen echte bedrijven, valuta’s of munten. Volatility-, Boom- en Crash-indices vragen extra voorzichtigheid. Dit is alleen educatie.'],
    ar: ['مقدمة في Deriv والمؤشرات الاصطناعية', 'Deriv وسيط عبر الإنترنت يشتهر بمؤشراته الاصطناعية. تبدو رسومها البيانية عادية، لكنها ليست شركات أو عملات حقيقية. وتتطلب مؤشرات التقلب والطفرة (Boom) والانهيار (Crash) حذرًا إضافيًا. هذا المحتوى للتعليم فقط.'],
    es: ['Introducción a Deriv y los índices sintéticos', 'Deriv es un bróker en línea conocido sobre todo por sus índices sintéticos. Parecen gráficos normales, pero no son empresas, divisas ni monedas reales. Los índices Volatility, Boom y Crash exigen especial cuidado. Este contenido es solo educativo.'],
  },
  'introduction-to-stock-indices': {
    ur: ['اسٹاک انڈیسز کا تعارف', 'اسٹاک انڈیکس بہت سے شیئرز کو ایک ہی نمبر میں دکھاتا ہے۔ کسی ایک کمپنی کو چننے کے بجائے آپ پورے گروپ کی کارکردگی دیکھتے اور اس پر ٹریڈ کر سکتے ہیں، جیسے S&P 500، Nasdaq اور Dow Jones۔ ان کے کھلنے کے اوقات اور گیپس پر خاص توجہ دیں۔'],
    hi: ['स्टॉक इंडेक्स का परिचय', 'स्टॉक इंडेक्स कई शेयरों के समूह को एक संख्या में दिखाता है। किसी एक कंपनी को चुनने के बजाय आप पूरे समूह को देख और ट्रेड कर सकते हैं, जैसे S&P 500, Nasdaq और Dow Jones। इनके खुलने के समय और गैप पर ख़ास ध्यान दें।'],
    nl: ['Introductie tot aandelenindices', 'Een aandelenindex toont een groep aandelen als één getal. In plaats van één bedrijf te kiezen, volg en verhandel je de hele groep, zoals de S&P 500, Nasdaq en Dow Jones. Let goed op hun openingstijden en koersgaten.'],
    ar: ['مقدمة في مؤشرات الأسهم', 'يعرض مؤشر الأسهم مجموعة من الأسهم في رقم واحد. فبدلًا من اختيار شركة واحدة، تتابع المجموعة كلها ويمكنك تداولها، مثل S&P 500 وناسداك وداو جونز. انتبه جيدًا لساعات افتتاحها وللفجوات السعرية.'],
    es: ['Introducción a los índices bursátiles', 'Un índice bursátil resume un grupo de acciones en un solo número. En lugar de elegir una empresa, sigues y puedes operar todo el grupo, como el S&P 500, el Nasdaq y el Dow Jones. Presta atención a sus horarios de apertura y a los huecos de precio.'],
  },
};
