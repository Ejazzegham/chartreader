import type { Lang } from './i18n';

// Text for the website's "How to Use PoiReader" page (GuideHome.web.tsx).
// One language is added per step. A language that is not in GW yet shows the English text, so the page never breaks.
// Each of the 3 groups keeps the same number of steps as GROUPS in GuideHome.web.tsx: 3, 4, 4.
export type GuideWeb = {
  heroTag: string; heroTitle: string; heroSub: string;
  features: { t: string; s: string }[];            // 4 items
  introTitle: string; introBody: string; introTag: string;
  stepsUnit: string; optionsUnit: string;
  groups: { title: string; sub: string; steps: { title: string; body: string }[] }[];
  supportTitle: string; supportSub: string;
  help: { title: string; body: string }[];         // 3 items: Contact Us, Help Chat, About & Disclaimer
  fineprint: string;
  langTitle: string; langSub: string;
};

const en: GuideWeb = {
  heroTag: 'Guide & Tutorials', heroTitle: 'How to Use PoiReader',
  heroSub: 'Follow this step-by-step guide to learn how to use the platform, find the right tools, and make the most of your trading experience.',
  features: [
    { t: 'Easy to Follow', s: 'Step-by-step guide' }, { t: 'Build Your Skills', s: 'Learn at your own pace' },
    { t: 'Trade Smarter', s: 'Use the right tools' }, { t: 'Get Support', s: "We're here to help" },
  ],
  introTitle: 'Start your journey', introBody: 'Explore the platform step by step and learn how to use the key features, from market analysis to trade planning.', introTag: 'Better Tools. Smarter Trading.',
  stepsUnit: 'Steps', optionsUnit: 'Options',
  groups: [
    { title: 'Getting Started', sub: 'Set up your account, explore the dashboard and get familiar with the platform.', steps: [
      { title: 'Create Your Account', body: 'Sign up with your email and password. Verify your account to get full access to all features.' },
      { title: 'Explore the Dashboard', body: 'Get familiar with the main menu, charts and tools. Customize your layout for a better experience.' },
      { title: 'Set Up Your Preferences', body: 'Configure your trading settings, notifications and theme to match your style.' },
    ] },
    { title: 'Market Analysis Tools', sub: 'Use powerful analysis tools to find high-probability trading opportunities.', steps: [
      { title: 'Charts & Indicators', body: 'Analyze price action with advanced indicators and drawing tools.' },
      { title: 'Market Scanner', body: 'Find the best setups with real-time market scanning and filters.' },
      { title: 'News & Events', body: 'Stay updated with the latest financial news and economic events.' },
      { title: 'Risk & TP Planner', body: 'Calculate position size, risk amount and set your take-profit levels.' },
    ] },
    { title: 'Trading & Execution', sub: 'Turn your analysis into action and manage your trades with confidence.', steps: [
      { title: 'Open a Trade', body: 'Use the chart or market list to open a trade with your preferred settings.' },
      { title: 'Manage Your Trade', body: 'Set stop loss, take profit and manage your position.' },
      { title: 'Monitor Performance', body: 'Track your trades, review results and improve your strategy.' },
      { title: 'Stay Disciplined', body: 'Follow your plan, control emotions and trade with discipline.' },
    ] },
  ],
  supportTitle: 'Support & Help', supportSub: "Need assistance? We're here to help you 24/7.",
  help: [
    { title: 'Contact Us', body: 'Send us an email and we will reply as soon as we can.' },
    { title: 'Help Chat', body: 'Write to us in the app. Replies arrive here and as a notification.' },
    { title: 'About & Disclaimer', body: 'What PoiReader is, who makes it and what it cannot promise.' },
  ],
  fineprint: 'PoiReader is an educational tool. It is not financial advice and it cannot promise profit. Trading is risky. Test on a demo account first and never risk money you cannot afford to lose.',
  langTitle: 'Change language', langSub: 'Choose your language for this page and the whole site.',
};

const ur: GuideWeb = {
  heroTag: 'گائیڈ اور ٹیوٹوریلز', heroTitle: 'PoiReader کیسے استعمال کریں',
  heroSub: 'پلیٹ فارم استعمال کرنے، صحیح ٹولز تلاش کرنے اور اپنے ٹریڈنگ کے تجربے سے پورا فائدہ اٹھانے کے لیے اس قدم بہ قدم گائیڈ پر عمل کریں۔',
  features: [
    { t: 'آسانی سے سمجھیں', s: 'قدم بہ قدم رہنمائی' }, { t: 'اپنی مہارت بڑھائیں', s: 'اپنی رفتار سے سیکھیں' },
    { t: 'سمجھداری سے ٹریڈ کریں', s: 'درست ٹولز استعمال کریں' }, { t: 'مدد حاصل کریں', s: 'ہم آپ کی مدد کے لیے حاضر ہیں' },
  ],
  introTitle: 'اپنا سفر شروع کریں', introBody: 'پلیٹ فارم کو قدم بہ قدم جانیں اور مارکیٹ اینالیسس سے لے کر ٹریڈ پلاننگ تک تمام اہم فیچرز استعمال کرنا سیکھیں۔', introTag: 'بہتر ٹولز۔ سمجھدار ٹریڈنگ۔',
  stepsUnit: 'قدم', optionsUnit: 'اختیارات',
  groups: [
    { title: 'آغاز کریں', sub: 'اپنا اکاؤنٹ بنائیں، ڈیش بورڈ دیکھیں اور پلیٹ فارم سے واقفیت حاصل کریں۔', steps: [
      { title: 'اپنا اکاؤنٹ بنائیں', body: 'اپنی ای میل اور پاس ورڈ سے سائن اپ کریں۔ تمام فیچرز تک مکمل رسائی کے لیے اپنا اکاؤنٹ ویریفائی کریں۔' },
      { title: 'ڈیش بورڈ دیکھیں', body: 'مین مینو، چارٹس اور ٹولز سے واقف ہوں۔ بہتر تجربے کے لیے اپنا لے آؤٹ اپنی پسند کے مطابق بنائیں۔' },
      { title: 'اپنی ترجیحات سیٹ کریں', body: 'اپنے انداز کے مطابق ٹریڈنگ سیٹنگز، نوٹیفکیشنز اور تھیم ترتیب دیں۔' },
    ] },
    { title: 'مارکیٹ اینالیسس ٹولز', sub: 'طاقتور اینالیسس ٹولز کے ذریعے زیادہ امکان والے ٹریڈنگ مواقع تلاش کریں۔', steps: [
      { title: 'چارٹس اور انڈیکیٹرز', body: 'ایڈوانسڈ انڈیکیٹرز اور ڈرائنگ ٹولز سے پرائس ایکشن کا تجزیہ کریں۔' },
      { title: 'مارکیٹ اسکینر', body: 'ریئل ٹائم مارکیٹ اسکیننگ اور فلٹرز کے ساتھ بہترین سیٹ اپس تلاش کریں۔' },
      { title: 'خبریں اور ایونٹس', body: 'تازہ ترین مالیاتی خبروں اور معاشی ایونٹس سے باخبر رہیں۔' },
      { title: 'رسک اور TP پلانر', body: 'پوزیشن سائز اور رسک کی رقم کا حساب لگائیں اور اپنے ٹیک پرافٹ لیولز مقرر کریں۔' },
    ] },
    { title: 'ٹریڈنگ اور عمل درآمد', sub: 'اپنے تجزیے کو عمل میں بدلیں اور اعتماد کے ساتھ اپنی ٹریڈز سنبھالیں۔', steps: [
      { title: 'ٹریڈ کھولیں', body: 'چارٹ یا مارکیٹ لسٹ سے اپنی پسندیدہ سیٹنگز کے ساتھ ٹریڈ کھولیں۔' },
      { title: 'اپنی ٹریڈ سنبھالیں', body: 'اسٹاپ لاس اور ٹیک پرافٹ لگائیں اور اپنی پوزیشن کو سنبھالیں۔' },
      { title: 'کارکردگی پر نظر رکھیں', body: 'اپنی ٹریڈز کو ٹریک کریں، نتائج کا جائزہ لیں اور اپنی حکمتِ عملی بہتر بنائیں۔' },
      { title: 'نظم و ضبط برقرار رکھیں', body: 'اپنے پلان پر عمل کریں، جذبات پر قابو رکھیں اور نظم و ضبط کے ساتھ ٹریڈ کریں۔' },
    ] },
  ],
  supportTitle: 'سپورٹ اور مدد', supportSub: 'مدد چاہیے؟ ہم ہر وقت آپ کی مدد کے لیے حاضر ہیں۔',
  help: [
    { title: 'ہم سے رابطہ کریں', body: 'ہمیں ای میل بھیجیں، ہم جلد از جلد جواب دیں گے۔' },
    { title: 'ہیلپ چیٹ', body: 'ایپ میں ہمیں لکھیں۔ جوابات یہاں اور نوٹیفکیشن کی صورت میں آئیں گے۔' },
    { title: 'ہمارے بارے میں اور دستبرداری', body: 'PoiReader کیا ہے، اسے کون بناتا ہے اور یہ کن باتوں کی ضمانت نہیں دے سکتا۔' },
  ],
  fineprint: 'PoiReader ایک تعلیمی ٹول ہے۔ یہ مالی مشورہ نہیں ہے اور منافع کی ضمانت نہیں دیتا۔ ٹریڈنگ میں خطرہ ہوتا ہے۔ پہلے ڈیمو اکاؤنٹ پر آزمائیں اور کبھی ایسی رقم داؤ پر نہ لگائیں جس کا نقصان آپ برداشت نہ کر سکیں۔',
  langTitle: 'زبان تبدیل کریں', langSub: 'اس صفحے اور پوری سائٹ کے لیے اپنی زبان چنیں۔',
};

const hi: GuideWeb = {
  heroTag: 'गाइड और ट्यूटोरियल', heroTitle: 'PoiReader का उपयोग कैसे करें',
  heroSub: 'प्लेटफ़ॉर्म का उपयोग करना, सही टूल खोजना और अपने ट्रेडिंग अनुभव का पूरा लाभ उठाना सीखने के लिए इस चरण-दर-चरण गाइड का पालन करें।',
  features: [
    { t: 'आसानी से समझें', s: 'चरण-दर-चरण मार्गदर्शन' }, { t: 'अपने कौशल बढ़ाएँ', s: 'अपनी गति से सीखें' },
    { t: 'समझदारी से ट्रेड करें', s: 'सही टूल का उपयोग करें' }, { t: 'सहायता पाएँ', s: 'हम आपकी मदद के लिए यहाँ हैं' },
  ],
  introTitle: 'अपनी यात्रा शुरू करें', introBody: 'प्लेटफ़ॉर्म को चरण-दर-चरण जानें और मार्केट एनालिसिस से लेकर ट्रेड प्लानिंग तक सभी प्रमुख फ़ीचर इस्तेमाल करना सीखें।', introTag: 'बेहतर टूल। समझदार ट्रेडिंग।',
  stepsUnit: 'चरण', optionsUnit: 'विकल्प',
  groups: [
    { title: 'शुरुआत करें', sub: 'अपना अकाउंट बनाएँ, डैशबोर्ड देखें और प्लेटफ़ॉर्म से परिचित हों।', steps: [
      { title: 'अपना अकाउंट बनाएँ', body: 'अपने ईमेल और पासवर्ड से साइन अप करें। सभी फ़ीचर तक पूरी पहुँच के लिए अपना अकाउंट वेरिफ़ाई करें।' },
      { title: 'डैशबोर्ड देखें', body: 'मुख्य मेन्यू, चार्ट और टूल से परिचित हों। बेहतर अनुभव के लिए अपना लेआउट अपनी पसंद के अनुसार बनाएँ।' },
      { title: 'अपनी प्राथमिकताएँ सेट करें', body: 'अपने अंदाज़ के अनुसार ट्रेडिंग सेटिंग्स, नोटिफ़िकेशन और थीम सेट करें।' },
    ] },
    { title: 'मार्केट एनालिसिस टूल', sub: 'शक्तिशाली एनालिसिस टूल की मदद से अधिक संभावना वाले ट्रेडिंग अवसर खोजें।', steps: [
      { title: 'चार्ट और इंडिकेटर', body: 'एडवांस्ड इंडिकेटर और ड्रॉइंग टूल से प्राइस एक्शन का विश्लेषण करें।' },
      { title: 'मार्केट स्कैनर', body: 'रीयल-टाइम मार्केट स्कैनिंग और फ़िल्टर के साथ सबसे अच्छे सेटअप खोजें।' },
      { title: 'समाचार और इवेंट', body: 'ताज़ा वित्तीय समाचारों और आर्थिक इवेंट से अपडेट रहें।' },
      { title: 'रिस्क और TP प्लानर', body: 'पोज़िशन साइज़ और जोखिम की राशि की गणना करें और अपने टेक प्रॉफ़िट लेवल तय करें।' },
    ] },
    { title: 'ट्रेडिंग और क्रियान्वयन', sub: 'अपने विश्लेषण को कार्रवाई में बदलें और भरोसे के साथ अपने ट्रेड संभालें।', steps: [
      { title: 'ट्रेड खोलें', body: 'चार्ट या मार्केट सूची से अपनी पसंदीदा सेटिंग्स के साथ ट्रेड खोलें।' },
      { title: 'अपना ट्रेड संभालें', body: 'स्टॉप लॉस और टेक प्रॉफ़िट लगाएँ और अपनी पोज़िशन को संभालें।' },
      { title: 'प्रदर्शन पर नज़र रखें', body: 'अपने ट्रेड को ट्रैक करें, नतीजों की समीक्षा करें और अपनी रणनीति बेहतर बनाएँ।' },
      { title: 'अनुशासित रहें', body: 'अपनी योजना का पालन करें, भावनाओं पर काबू रखें और अनुशासन के साथ ट्रेड करें।' },
    ] },
  ],
  supportTitle: 'सहायता और समर्थन', supportSub: 'मदद चाहिए? हम हमेशा आपकी सहायता के लिए यहाँ हैं।',
  help: [
    { title: 'हमसे संपर्क करें', body: 'हमें ईमेल भेजें, हम जल्द से जल्द जवाब देंगे।' },
    { title: 'हेल्प चैट', body: 'ऐप में हमें लिखें। जवाब यहाँ और नोटिफ़िकेशन के रूप में आएँगे।' },
    { title: 'हमारे बारे में और अस्वीकरण', body: 'PoiReader क्या है, इसे कौन बनाता है और यह किन बातों की गारंटी नहीं दे सकता।' },
  ],
  fineprint: 'PoiReader एक शैक्षिक टूल है। यह वित्तीय सलाह नहीं है और मुनाफ़े की गारंटी नहीं देता। ट्रेडिंग में जोखिम होता है। पहले डेमो अकाउंट पर आज़माएँ और कभी ऐसी रकम दाँव पर न लगाएँ जिसका नुकसान आप सह न सकें।',
  langTitle: 'भाषा बदलें', langSub: 'इस पेज और पूरी साइट के लिए अपनी भाषा चुनें।',
};

const nl: GuideWeb = {
  heroTag: 'Gids & handleidingen', heroTitle: 'Hoe gebruik je PoiReader',
  heroSub: 'Volg deze stapsgewijze gids om te leren hoe je het platform gebruikt, de juiste tools vindt en het meeste uit je tradingervaring haalt.',
  features: [
    { t: 'Makkelijk te volgen', s: 'Stapsgewijze gids' }, { t: 'Bouw je vaardigheden op', s: 'Leer in je eigen tempo' },
    { t: 'Trade slimmer', s: 'Gebruik de juiste tools' }, { t: 'Krijg hulp', s: 'Wij helpen je graag' },
  ],
  introTitle: 'Begin je reis', introBody: 'Ontdek het platform stap voor stap en leer de belangrijkste functies gebruiken, van marktanalyse tot tradeplanning.', introTag: 'Betere tools. Slimmer traden.',
  stepsUnit: 'stappen', optionsUnit: 'opties',
  groups: [
    { title: 'Aan de slag', sub: 'Maak je account aan, verken het dashboard en raak vertrouwd met het platform.', steps: [
      { title: 'Maak je account aan', body: 'Meld je aan met je e-mailadres en wachtwoord. Verifieer je account om volledige toegang tot alle functies te krijgen.' },
      { title: 'Verken het dashboard', body: 'Raak vertrouwd met het hoofdmenu, de grafieken en de tools. Pas je indeling aan voor een prettigere ervaring.' },
      { title: 'Stel je voorkeuren in', body: 'Stel je tradinginstellingen, meldingen en thema in zodat ze bij jouw stijl passen.' },
    ] },
    { title: 'Marktanalysetools', sub: 'Gebruik krachtige analysetools om tradingkansen met een hoge slagingskans te vinden.', steps: [
      { title: 'Grafieken & indicatoren', body: 'Analyseer de prijsbeweging met geavanceerde indicatoren en tekentools.' },
      { title: 'Marktscanner', body: 'Vind de beste setups met realtime marktscans en filters.' },
      { title: 'Nieuws & gebeurtenissen', body: 'Blijf op de hoogte van het laatste financiële nieuws en economische gebeurtenissen.' },
      { title: 'Risico- & TP-planner', body: 'Bereken de positiegrootte en het risicobedrag en stel je take-profitniveaus in.' },
    ] },
    { title: 'Traden & uitvoeren', sub: 'Zet je analyse om in actie en beheer je trades met vertrouwen.', steps: [
      { title: 'Open een trade', body: 'Open een trade vanuit de grafiek of de marktlijst met je favoriete instellingen.' },
      { title: 'Beheer je trade', body: 'Stel stop loss en take profit in en beheer je positie.' },
      { title: 'Volg je prestaties', body: 'Houd je trades bij, bekijk de resultaten en verbeter je strategie.' },
      { title: 'Blijf gedisciplineerd', body: 'Volg je plan, houd je emoties in bedwang en trade met discipline.' },
    ] },
  ],
  supportTitle: 'Ondersteuning & hulp', supportSub: 'Hulp nodig? Wij staan altijd voor je klaar.',
  help: [
    { title: 'Neem contact op', body: 'Stuur ons een e-mail en we antwoorden zo snel mogelijk.' },
    { title: 'Hulpchat', body: 'Schrijf ons in de app. Antwoorden komen hier binnen en als melding.' },
    { title: 'Over ons & disclaimer', body: 'Wat PoiReader is, wie het maakt en wat het niet kan beloven.' },
  ],
  fineprint: 'PoiReader is een educatief hulpmiddel. Het is geen financieel advies en kan geen winst beloven. Traden brengt risico met zich mee. Test eerst op een demoaccount en zet nooit geld in dat je je niet kunt veroorloven te verliezen.',
  langTitle: 'Taal wijzigen', langSub: 'Kies je taal voor deze pagina en de hele site.',
};

const ar: GuideWeb = {
  heroTag: 'الدليل والدروس', heroTitle: 'كيفية استخدام PoiReader',
  heroSub: 'اتبع هذا الدليل خطوة بخطوة لتتعلم كيف تستخدم المنصة، وتجد الأدوات المناسبة، وتستفيد إلى أقصى حد من تجربتك في التداول.',
  features: [
    { t: 'سهل المتابعة', s: 'دليل خطوة بخطوة' }, { t: 'طوّر مهاراتك', s: 'تعلّم بالسرعة التي تناسبك' },
    { t: 'تداول بذكاء', s: 'استخدم الأدوات المناسبة' }, { t: 'احصل على الدعم', s: 'نحن هنا لمساعدتك' },
  ],
  introTitle: 'ابدأ رحلتك', introBody: 'استكشف المنصة خطوة بخطوة وتعلّم كيف تستخدم الميزات الأساسية، من تحليل السوق إلى تخطيط الصفقة.', introTag: 'أدوات أفضل. تداول أذكى.',
  stepsUnit: 'خطوات', optionsUnit: 'خيارات',
  groups: [
    { title: 'البداية', sub: 'أنشئ حسابك، واستكشف لوحة التحكم، وتعرّف على المنصة.', steps: [
      { title: 'أنشئ حسابك', body: 'سجّل ببريدك الإلكتروني وكلمة المرور. فعّل حسابك لتحصل على وصول كامل إلى جميع الميزات.' },
      { title: 'استكشف لوحة التحكم', body: 'تعرّف على القائمة الرئيسية والرسوم البيانية والأدوات. خصّص التخطيط لتجربة أفضل.' },
      { title: 'اضبط تفضيلاتك', body: 'اضبط إعدادات التداول والإشعارات والمظهر بما يناسب أسلوبك.' },
    ] },
    { title: 'أدوات تحليل السوق', sub: 'استخدم أدوات تحليل قوية للعثور على فرص تداول عالية الاحتمال.', steps: [
      { title: 'الرسوم البيانية والمؤشرات', body: 'حلّل حركة السعر باستخدام مؤشرات متقدمة وأدوات رسم.' },
      { title: 'ماسح السوق', body: 'اعثر على أفضل الفرص عبر مسح السوق المباشر والمرشحات.' },
      { title: 'الأخبار والأحداث', body: 'ابقَ على اطلاع بآخر الأخبار المالية والأحداث الاقتصادية.' },
      { title: 'مخطط المخاطرة وجني الأرباح', body: 'احسب حجم المركز ومبلغ المخاطرة وحدّد مستويات جني الأرباح.' },
    ] },
    { title: 'التداول والتنفيذ', sub: 'حوّل تحليلك إلى فعل وأدر صفقاتك بثقة.', steps: [
      { title: 'افتح صفقة', body: 'استخدم الرسم البياني أو قائمة الأسواق لفتح صفقة بالإعدادات التي تفضلها.' },
      { title: 'أدر صفقتك', body: 'حدّد وقف الخسارة وجني الأرباح وأدر مركزك.' },
      { title: 'تابع الأداء', body: 'تتبّع صفقاتك وراجع النتائج وحسّن استراتيجيتك.' },
      { title: 'حافظ على الانضباط', body: 'التزم بخطتك وتحكّم في مشاعرك وتداول بانضباط.' },
    ] },
  ],
  supportTitle: 'الدعم والمساعدة', supportSub: 'هل تحتاج إلى مساعدة؟ نحن هنا لمساعدتك على مدار الساعة.',
  help: [
    { title: 'تواصل معنا', body: 'أرسل لنا بريداً إلكترونياً وسنرد عليك في أقرب وقت ممكن.' },
    { title: 'دردشة المساعدة', body: 'اكتب لنا داخل التطبيق. تصلك الردود هنا وكإشعار.' },
    { title: 'من نحن وإخلاء المسؤولية', body: 'ما هو PoiReader ومن يصنعه وما الذي لا يستطيع وعده به.' },
  ],
  fineprint: 'PoiReader أداة تعليمية. وهي ليست نصيحة مالية ولا يمكنها أن تعد بالربح. التداول ينطوي على مخاطر. جرّب أولاً على حساب تجريبي ولا تخاطر أبداً بمال لا تستطيع تحمّل خسارته.',
  langTitle: 'تغيير اللغة', langSub: 'اختر لغتك لهذه الصفحة وللموقع كله.',
};

const es: GuideWeb = {
  heroTag: 'Guía y tutoriales', heroTitle: 'Cómo usar PoiReader',
  heroSub: 'Sigue esta guía paso a paso para aprender a usar la plataforma, encontrar las herramientas adecuadas y sacar el máximo partido a tu experiencia de trading.',
  features: [
    { t: 'Fácil de seguir', s: 'Guía paso a paso' }, { t: 'Desarrolla tus habilidades', s: 'Aprende a tu propio ritmo' },
    { t: 'Opera con más criterio', s: 'Usa las herramientas adecuadas' }, { t: 'Recibe ayuda', s: 'Estamos aquí para ayudarte' },
  ],
  introTitle: 'Empieza tu camino', introBody: 'Explora la plataforma paso a paso y aprende a usar las funciones clave, desde el análisis de mercado hasta la planificación de operaciones.', introTag: 'Mejores herramientas. Trading más inteligente.',
  stepsUnit: 'Pasos', optionsUnit: 'Opciones',
  groups: [
    { title: 'Primeros pasos', sub: 'Configura tu cuenta, explora el panel y familiarízate con la plataforma.', steps: [
      { title: 'Crea tu cuenta', body: 'Regístrate con tu correo y tu contraseña. Verifica tu cuenta para tener acceso completo a todas las funciones.' },
      { title: 'Explora el panel', body: 'Familiarízate con el menú principal, los gráficos y las herramientas. Personaliza tu diseño para una mejor experiencia.' },
      { title: 'Configura tus preferencias', body: 'Ajusta tus opciones de trading, las notificaciones y el tema a tu estilo.' },
    ] },
    { title: 'Herramientas de análisis de mercado', sub: 'Usa potentes herramientas de análisis para encontrar oportunidades de trading de alta probabilidad.', steps: [
      { title: 'Gráficos e indicadores', body: 'Analiza la acción del precio con indicadores avanzados y herramientas de dibujo.' },
      { title: 'Escáner de mercado', body: 'Encuentra las mejores configuraciones con el escaneo del mercado en tiempo real y los filtros.' },
      { title: 'Noticias y eventos', body: 'Mantente al día con las últimas noticias financieras y los eventos económicos.' },
      { title: 'Planificador de riesgo y TP', body: 'Calcula el tamaño de la posición y el importe en riesgo, y fija tus niveles de take profit.' },
    ] },
    { title: 'Operativa y ejecución', sub: 'Convierte tu análisis en acción y gestiona tus operaciones con confianza.', steps: [
      { title: 'Abre una operación', body: 'Usa el gráfico o la lista de mercados para abrir una operación con tus ajustes preferidos.' },
      { title: 'Gestiona tu operación', body: 'Fija el stop loss y el take profit y gestiona tu posición.' },
      { title: 'Supervisa el rendimiento', body: 'Sigue tus operaciones, revisa los resultados y mejora tu estrategia.' },
      { title: 'Mantén la disciplina', body: 'Sigue tu plan, controla tus emociones y opera con disciplina.' },
    ] },
  ],
  supportTitle: 'Soporte y ayuda', supportSub: '¿Necesitas ayuda? Estamos aquí para ayudarte las 24 horas.',
  help: [
    { title: 'Contáctanos', body: 'Envíanos un correo y te responderemos lo antes posible.' },
    { title: 'Chat de ayuda', body: 'Escríbenos en la app. Las respuestas llegan aquí y como notificación.' },
    { title: 'Quiénes somos y aviso legal', body: 'Qué es PoiReader, quién lo crea y qué no puede prometer.' },
  ],
  fineprint: 'PoiReader es una herramienta educativa. No es asesoramiento financiero y no puede prometer beneficios. Operar conlleva riesgo. Prueba primero con una cuenta demo y nunca arriesgues dinero que no puedas permitirte perder.',
  langTitle: 'Cambiar idioma', langSub: 'Elige tu idioma para esta página y para todo el sitio.',
};

// All six languages are in. Any other language falls back to English.
export const GW: Partial<Record<Lang, GuideWeb>> & { en: GuideWeb } = { en, ur, hi, nl, ar, es };
export const guideStr = (lang: Lang): GuideWeb => GW[lang] ?? GW.en;
