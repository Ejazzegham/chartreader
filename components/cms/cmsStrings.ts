// Words of the Learn and Articles pages (menu, hero, search, buttons, footer) in the six languages of the website.
// The key is the English text exactly as it is written in the page, so the server HTML (what Google reads) stays English
// and the browser swaps the words once the visitor's language is known (see lang.tsx). A missing word simply stays English.
// {n} is a number that the page fills in. The lessons and articles themselves are written in the admin panel and stay as written.
export type CmsLang = 'en' | 'ur' | 'hi' | 'nl' | 'ar' | 'es';

export const CMS_LANGS: { code: CmsLang; name: string }[] = [
  { code: 'en', name: 'English' }, { code: 'ur', name: 'اردو' }, { code: 'hi', name: 'हिन्दी' },
  { code: 'nl', name: 'Nederlands' }, { code: 'ar', name: 'العربية' }, { code: 'es', name: 'Español' },
];
export const CMS_RTL: CmsLang[] = ['ur', 'ar'];

// [English, Urdu, Hindi, Dutch, Arabic, Spanish]
const ROWS: [string, string, string, string, string, string][] = [
  // language panel
  ['Change language', 'زبان تبدیل کریں', 'भाषा बदलें', 'Taal wijzigen', 'تغيير اللغة', 'Cambiar idioma'],
  ['Choose your language for this page and the whole site.', 'اس صفحے اور پوری سائٹ کے لیے اپنی زبان چنیں۔', 'इस पेज और पूरी साइट के लिए अपनी भाषा चुनें।', 'Kies je taal voor deze pagina en de hele site.', 'اختر لغتك لهذه الصفحة وللموقع كله.', 'Elige tu idioma para esta página y para todo el sitio.'],
  // menu
  ['Home', 'ہوم', 'होम', 'Home', 'الرئيسية', 'Inicio'],
  ['Analysis', 'تجزیہ', 'विश्लेषण', 'Analyse', 'التحليل', 'Análisis'],
  ['TradingView', 'ٹریڈنگ ویو', 'ट्रेडिंग व्यू', 'TradingView', 'تريدينغ فيو', 'TradingView'],
  ['News', 'خبریں', 'समाचार', 'Nieuws', 'الأخبار', 'Noticias'],
  ['Market Hours', 'مارکیٹ کے اوقات', 'बाज़ार का समय', 'Marktuuren', 'ساعات السوق', 'Horario del mercado'],
  ['Community', 'کمیونٹی', 'कम्युनिटी', 'Community', 'المجتمع', 'Comunidad'],
  ['Paper Trade', 'پیپر ٹریڈ', 'पेपर ट्रेड', 'Papieren handel', 'تداول تجريبي', 'Paper Trade'],
  ['How to Use', 'استعمال کا طریقہ', 'उपयोग कैसे करें', 'Hoe te gebruiken', 'طريقة الاستخدام', 'Cómo usar'],
  ['Learn', 'سیکھیں', 'सीखें', 'Leren', 'تعلّم', 'Aprender'],
  ['Articles', 'مضامین', 'लेख', 'Artikelen', 'المقالات', 'Artículos'],
  ['Tools', 'ٹولز', 'टूल्स', 'Tools', 'الأدوات', 'Herramientas'],
  ['Open app', 'ایپ کھولیں', 'ऐप खोलें', 'App openen', 'افتح التطبيق', 'Abrir app'],
  ['Risk & TP Planner', 'رسک اور ٹی پی پلانر', 'रिस्क और टीपी प्लानर', 'Risico- en TP-planner', 'مخطط المخاطر وجني الربح', 'Planificador de riesgo y TP'],
  ['Trade Checklist', 'ٹریڈ چیک لسٹ', 'ट्रेड चेकलिस्ट', 'Handelschecklist', 'قائمة فحص الصفقة', 'Lista de verificación'],
  ['History', 'ہسٹری', 'इतिहास', 'Geschiedenis', 'السجل', 'Historial'],
  ['Prop Firms', 'پراپ فرمز', 'प्रॉप फ़र्म्स', 'Propfirma’s', 'شركات التمويل', 'Prop Firms'],
  ['Forex Brokers', 'فاریکس بروکرز', 'फॉरेक्स ब्रोकर', 'Forexbrokers', 'وسطاء الفوركس', 'Brokers de Forex'],
  ['Crypto Exchanges', 'کرپٹو ایکسچینجز', 'क्रिप्टो एक्सचेंज', 'Cryptobeurzen', 'منصات العملات الرقمية', 'Exchanges de cripto'],
  ['About', 'ہمارے بارے میں', 'हमारे बारे में', 'Over ons', 'من نحن', 'Acerca de'],
  ['Settings', 'سیٹنگز', 'सेटिंग्स', 'Instellingen', 'الإعدادات', 'Ajustes'],
  // articles hero
  ['Market insights and trading ideas to study', 'مارکیٹ کی بصیرت اور مطالعے کے لیے ٹریڈنگ آئیڈیاز', 'अध्ययन के लिए बाज़ार की समझ और ट्रेडिंग आइडिया', 'Marktinzichten en handelsideeën om te bestuderen', 'رؤى للسوق وأفكار تداول للدراسة', 'Ideas de mercado y de trading para estudiar'],
  ['Articles on the markets, trading routines, risk and how to get more from your charts. Educational only: there are no signals and no promises here.',
    'مارکیٹس، ٹریڈنگ روٹین، رسک اور اپنے چارٹس سے زیادہ فائدہ اٹھانے پر مضامین۔ صرف تعلیمی مقصد کے لیے: یہاں کوئی سگنل یا وعدے نہیں ہیں۔',
    'बाज़ारों, ट्रेडिंग रूटीन, रिस्क और अपने चार्ट से ज़्यादा फ़ायदा उठाने पर लेख। केवल शैक्षिक उद्देश्य के लिए: यहाँ कोई सिग्नल या वादे नहीं हैं।',
    'Artikelen over de markten, handelsroutines, risico en hoe je meer uit je grafieken haalt. Alleen educatief: hier vind je geen signalen en geen beloftes.',
    'مقالات عن الأسواق وروتين التداول والمخاطر وكيفية الاستفادة أكثر من الرسوم البيانية. لأغراض تعليمية فقط: لا توجد هنا إشارات ولا وعود.',
    'Artículos sobre los mercados, rutinas de trading, riesgo y cómo sacar más partido a tus gráficos. Solo con fines educativos: aquí no hay señales ni promesas.'],
  ['{n} article', '{n} مضمون', '{n} लेख', '{n} artikel', '{n} مقال', '{n} artículo'],
  ['{n} articles', '{n} مضامین', '{n} लेख', '{n} artikelen', '{n} مقالات', '{n} artículos'],
  ['New articles', 'نئے مضامین', 'नए लेख', 'Nieuwe artikelen', 'مقالات جديدة', 'Artículos nuevos'],
  ['Written by the PoiReader team', 'PoiReader ٹیم کے لکھے ہوئے', 'PoiReader टीम द्वारा लिखित', 'Geschreven door het PoiReader-team', 'كتبها فريق PoiReader', 'Escritos por el equipo de PoiReader'],
  ['Added regularly', 'باقاعدگی سے شامل ہوتے ہیں', 'नियमित रूप से जोड़े जाते हैं', 'Regelmatig toegevoegd', 'تُضاف بانتظام', 'Se añaden con regularidad'],
  ['Forex, gold, crypto, Deriv', 'فاریکس، سونا، کرپٹو، Deriv', 'फॉरेक्स, सोना, क्रिप्टो, Deriv', 'Forex, goud, crypto, Deriv', 'الفوركس والذهب والعملات الرقمية وDeriv', 'Forex, oro, cripto, Deriv'],
  ['Markets and routines', 'مارکیٹس اور روٹینز', 'बाज़ार और रूटीन', 'Markten en routines', 'الأسواق والروتين', 'Mercados y rutinas'],
  ['Free to read', 'پڑھنا مفت', 'पढ़ना मुफ़्त', 'Gratis te lezen', 'القراءة مجانية', 'Lectura gratuita'],
  ['No account needed', 'اکاؤنٹ کی ضرورت نہیں', 'अकाउंट की ज़रूरत नहीं', 'Geen account nodig', 'لا حاجة لحساب', 'Sin necesidad de cuenta'],
  // learn hero
  ['Learning centre', 'لرننگ سینٹر', 'लर्निंग सेंटर', 'Leercentrum', 'مركز التعلّم', 'Centro de aprendizaje'],
  ['Learn to read the market, step by step', 'مارکیٹ کو پڑھنا سیکھیں، قدم بہ قدم', 'बाज़ार को पढ़ना सीखें, कदम दर कदम', 'Leer de markt lezen, stap voor stap', 'تعلّم قراءة السوق خطوة بخطوة', 'Aprende a leer el mercado, paso a paso'],
  ['Plain-English lessons with chart pictures for every method in PoiReader. New to trading? Start with the market introductions and the Money Management course, then pick the method you want to study.',
    'PoiReader کے ہر طریقے کے لیے چارٹ تصاویر کے ساتھ آسان زبان میں اسباق۔ ٹریڈنگ میں نئے ہیں؟ مارکیٹ کے تعارف اور منی مینجمنٹ کورس سے شروع کریں، پھر وہ طریقہ چنیں جو آپ سیکھنا چاہتے ہیں۔',
    'PoiReader के हर तरीक़े के लिए चार्ट तस्वीरों के साथ आसान भाषा में पाठ। ट्रेडिंग में नए हैं? बाज़ार के परिचय और मनी मैनेजमेंट कोर्स से शुरू करें, फिर वह तरीक़ा चुनें जिसे आप सीखना चाहते हैं।',
    'Lessen in gewone taal met grafiekafbeeldingen voor elke methode in PoiReader. Nieuw met handelen? Begin met de marktintroducties en de cursus geldbeheer en kies dan de methode die je wilt leren.',
    'دروس بلغة بسيطة مع صور للرسوم البيانية لكل طريقة في PoiReader. جديد في التداول؟ ابدأ بمقدمات الأسواق ودورة إدارة رأس المال، ثم اختر الطريقة التي تريد دراستها.',
    'Lecciones en lenguaje sencillo con imágenes de gráficos para cada método de PoiReader. ¿Eres nuevo en el trading? Empieza con las introducciones a los mercados y el curso de gestión del dinero, y luego elige el método que quieras estudiar.'],
  ['{n} lesson', '{n} سبق', '{n} पाठ', '{n} les', '{n} درس', '{n} lección'],
  ['{n} lessons', '{n} اسباق', '{n} पाठ', '{n} lessen', '{n} دروس', '{n} lecciones'],
  ['Step-by-step guides', 'قدم بہ قدم رہنما', 'कदम-दर-कदम गाइड', 'Stap-voor-stap-gidsen', 'أدلة خطوة بخطوة', 'Guías paso a paso'],
  ['{n} topics', '{n} موضوعات', '{n} विषय', '{n} onderwerpen', '{n} مواضيع', '{n} temas'],
  ['ICT, SMC, Price Action, money management and more', 'ICT، SMC، پرائس ایکشن، منی مینجمنٹ اور مزید', 'ICT, SMC, प्राइस एक्शन, मनी मैनेजमेंट और बहुत कुछ', 'ICT, SMC, price action, geldbeheer en meer', 'ICT وSMC وبرايس أكشن وإدارة رأس المال والمزيد', 'ICT, SMC, price action, gestión del dinero y más'],
  // cards, search, filters
  ['Featured', 'نمایاں', 'विशेष', 'Uitgelicht', 'مميّز', 'Destacado'],
  ['{n} min read', '{n} منٹ کا مطالعہ', '{n} मिनट पढ़ें', '{n} min lezen', 'قراءة {n} دقيقة', '{n} min de lectura'],
  ['Read article', 'مضمون پڑھیں', 'लेख पढ़ें', 'Artikel lezen', 'اقرأ المقال', 'Leer artículo'],
  ['Read', 'پڑھیں', 'पढ़ें', 'Lezen', 'اقرأ', 'Leer'],
  ['Search articles…', 'مضامین تلاش کریں…', 'लेख खोजें…', 'Zoek artikelen…', 'ابحث في المقالات…', 'Buscar artículos…'],
  ['Advertisement', 'اشتہار', 'विज्ञापन', 'Advertentie', 'إعلان', 'Publicidad'],
  ['Search lessons…', 'اسباق تلاش کریں…', 'पाठ खोजें…', 'Zoek lessen…', 'ابحث في الدروس…', 'Buscar lecciones…'],
  ['Level', 'سطح', 'स्तर', 'Niveau', 'المستوى', 'Nivel'],
  ['Any level', 'کوئی بھی سطح', 'कोई भी स्तर', 'Elk niveau', 'أي مستوى', 'Cualquier nivel'],
  ['Category', 'زمرہ', 'श्रेणी', 'Categorie', 'الفئة', 'Categoría'],
  ['All', 'سب', 'सभी', 'Alles', 'الكل', 'Todo'],
  ['Beginner', 'ابتدائی', 'शुरुआती', 'Beginner', 'مبتدئ', 'Principiante'],
  ['Intermediate', 'درمیانہ', 'मध्यम', 'Gevorderd', 'متوسط', 'Intermedio'],
  ['Advanced', 'ایڈوانس', 'एडवांस्ड', 'Expert', 'متقدم', 'Avanzado'],
  ['Nothing matches your search. Try another word or clear the filters.', 'آپ کی تلاش سے کچھ نہیں ملا۔ کوئی اور لفظ آزمائیں یا فلٹرز صاف کریں۔', 'आपकी खोज से कुछ नहीं मिला। कोई दूसरा शब्द आज़माएँ या फ़िल्टर हटाएँ।', 'Niets komt overeen met je zoekopdracht. Probeer een ander woord of wis de filters.', 'لا شيء يطابق بحثك. جرّب كلمة أخرى أو امسح المرشحات.', 'Nada coincide con tu búsqueda. Prueba otra palabra o borra los filtros.'],
  // reading page
  ['Key takeaways', 'اہم نکات', 'मुख्य बातें', 'Belangrijkste punten', 'أهم النقاط', 'Puntos clave'],
  ['On this page', 'اس صفحے پر', 'इस पेज पर', 'Op deze pagina', 'في هذه الصفحة', 'En esta página'],
  ['Practise it on a live chart', 'لائیو چارٹ پر اس کی مشق کریں', 'लाइव चार्ट पर इसका अभ्यास करें', 'Oefen het op een live grafiek', 'تدرّب عليه على رسم بياني مباشر', 'Practícalo en un gráfico en vivo'],
  ['Run the analysis on forex, crypto or Deriv, and rehearse on a demo account first.', 'فاریکس، کرپٹو یا Deriv پر تجزیہ چلائیں، اور پہلے ڈیمو اکاؤنٹ پر مشق کریں۔', 'फॉरेक्स, क्रिप्टो या Deriv पर विश्लेषण चलाएँ, और पहले डेमो अकाउंट पर अभ्यास करें।', 'Voer de analyse uit op forex, crypto of Deriv en oefen eerst op een demoaccount.', 'شغّل التحليل على الفوركس أو العملات الرقمية أو Deriv، وتدرّب أولاً على حساب تجريبي.', 'Ejecuta el análisis en forex, cripto o Deriv y practica primero en una cuenta demo.'],
  ['Open PoiReader', 'PoiReader کھولیں', 'PoiReader खोलें', 'PoiReader openen', 'افتح PoiReader', 'Abrir PoiReader'],
  ['← Previous lesson', '← پچھلا سبق', '← पिछला पाठ', '← Vorige les', '← الدرس السابق', '← Lección anterior'],
  ['Next lesson →', 'اگلا سبق →', 'अगला पाठ →', 'Volgende les →', 'الدرس التالي →', 'Siguiente lección →'],
  ['Keep learning', 'سیکھتے رہیں', 'सीखते रहें', 'Blijf leren', 'واصل التعلّم', 'Sigue aprendiendo'],
  ['More to read', 'مزید پڑھیں', 'और पढ़ें', 'Meer om te lezen', 'المزيد للقراءة', 'Más para leer'],
  ['Updated', 'اپ ڈیٹ', 'अपडेट', 'Bijgewerkt', 'تم التحديث', 'Actualizado'],
  // footer
  ['Professional trading analysis tools, real-time market data and powerful insights to help you make better trading decisions.',
    'پیشہ ورانہ ٹریڈنگ تجزیاتی ٹولز، ریئل ٹائم مارکیٹ ڈیٹا اور مفید بصیرت تاکہ آپ بہتر ٹریڈنگ فیصلے کر سکیں۔',
    'पेशेवर ट्रेडिंग विश्लेषण टूल, रियल-टाइम बाज़ार डेटा और उपयोगी जानकारी, ताकि आप बेहतर ट्रेडिंग फ़ैसले ले सकें।',
    'Professionele handelsanalysetools, realtime marktdata en waardevolle inzichten om betere handelsbeslissingen te nemen.',
    'أدوات تحليل تداول احترافية وبيانات سوق لحظية ورؤى قوية لمساعدتك على اتخاذ قرارات تداول أفضل.',
    'Herramientas profesionales de análisis, datos de mercado en tiempo real y análisis útiles para ayudarte a tomar mejores decisiones.'],
  ['Quick Links', 'فوری لنکس', 'क्विक लिंक', 'Snelle links', 'روابط سريعة', 'Enlaces rápidos'],
  ['Markets', 'مارکیٹس', 'बाज़ार', 'Markten', 'الأسواق', 'Mercados'],
  ['Support', 'سپورٹ', 'सहायता', 'Ondersteuning', 'الدعم', 'Soporte'],
  ['Forex', 'فاریکس', 'फॉरेक्स', 'Forex', 'الفوركس', 'Forex'],
  ['Crypto', 'کرپٹو', 'क्रिप्टो', 'Crypto', 'العملات الرقمية', 'Cripto'],
  ['Metals', 'دھاتیں', 'धातुएँ', 'Metalen', 'المعادن', 'Metales'],
  ['Candles', 'کینڈلز', 'कैंडल', 'Candles', 'الشموع', 'Velas'],
  ['Top-Down', 'ٹاپ ڈاؤن', 'टॉप-डाउन', 'Top-down', 'من الأعلى للأسفل', 'Top-down'],
  ['Help Center', 'ہیلپ سینٹر', 'हेल्प सेंटर', 'Helpcentrum', 'مركز المساعدة', 'Centro de ayuda'],
  ['Contact Us', 'ہم سے رابطہ کریں', 'हमसे संपर्क करें', 'Contact', 'اتصل بنا', 'Contáctanos'],
  ['Terms of Service', 'سروس کی شرائط', 'सेवा की शर्तें', 'Servicevoorwaarden', 'شروط الخدمة', 'Términos del servicio'],
  ['Privacy Policy', 'پرائیویسی پالیسی', 'गोपनीयता नीति', 'Privacybeleid', 'سياسة الخصوصية', 'Política de privacidad'],
  ['Disclaimer', 'دستبرداری', 'अस्वीकरण', 'Disclaimer', 'إخلاء المسؤولية', 'Aviso legal'],
  ['Stay Updated', 'اپ ڈیٹ رہیں', 'अपडेट रहें', 'Blijf op de hoogte', 'ابقَ على اطلاع', 'Mantente al día'],
  ['Get the latest market insights and updates.', 'تازہ ترین مارکیٹ بصیرت اور اپ ڈیٹس حاصل کریں۔', 'ताज़ा बाज़ार जानकारी और अपडेट पाएँ।', 'Ontvang de nieuwste marktinzichten en updates.', 'احصل على أحدث رؤى السوق والتحديثات.', 'Recibe las últimas novedades e ideas del mercado.'],
  ['Open Market News', 'مارکیٹ نیوز کھولیں', 'मार्केट न्यूज़ खोलें', 'Marktnieuws openen', 'افتح أخبار السوق', 'Abrir noticias del mercado'],
  ['All rights reserved. Educational tool, not financial advice.', 'جملہ حقوق محفوظ ہیں۔ تعلیمی ٹول، مالی مشورہ نہیں۔', 'सर्वाधिकार सुरक्षित। शैक्षिक टूल, वित्तीय सलाह नहीं।', 'Alle rechten voorbehouden. Educatieve tool, geen financieel advies.', 'جميع الحقوق محفوظة. أداة تعليمية وليست نصيحة مالية.', 'Todos los derechos reservados. Herramienta educativa, no asesoramiento financiero.'],
  ['Trade Smarter', 'زیادہ سمجھداری سے ٹریڈ کریں', 'समझदारी से ट्रेड करें', 'Handel slimmer', 'تداول بذكاء', 'Opera con inteligencia'],
  ['Learn Faster', 'تیزی سے سیکھیں', 'तेज़ी से सीखें', 'Leer sneller', 'تعلّم أسرع', 'Aprende más rápido'],
  ['Grow Together', 'مل کر آگے بڑھیں', 'साथ मिलकर आगे बढ़ें', 'Groei samen', 'انمُ معًا', 'Crece en comunidad'],
];

const ORDER: CmsLang[] = ['ur', 'hi', 'nl', 'ar', 'es'];
export const CMS_STR: Record<CmsLang, Record<string, string>> = { en: {}, ur: {}, hi: {}, nl: {}, ar: {}, es: {} };
for (const r of ROWS) ORDER.forEach((l, i) => { CMS_STR[l][r[0]] = r[i + 1]; });

export function tr(lang: CmsLang, text: string, n?: number): string {
  const s = CMS_STR[lang]?.[text] ?? text;
  return n === undefined ? s : s.replace('{n}', String(n));
}
