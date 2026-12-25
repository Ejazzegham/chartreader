// Words of the Learn and Articles pages (menu, hero, search, buttons, footer) in the six languages of the website.
// The key is the English text exactly as it is written in the page, so the server HTML (what Google reads) stays English
// and the browser swaps the words once the visitor's language is known (see lang.tsx). A missing word simply stays English.
// {n} is a number that the page fills in. The lessons and articles themselves are written in the admin panel and stay as written.
export type CmsLang = 'en' | 'ur';

export const CMS_LANGS: { code: CmsLang; name: string }[] = [
  { code: 'en', name: 'English' }, { code: 'ur', name: 'اردو' },
];
export const CMS_RTL: CmsLang[] = ['ur'];

// [English, Urdu, Hindi, Dutch, Arabic, Spanish]
const ROWS: [string, string][] = [
  // language panel
  ['Change language', 'زبان تبدیل کریں'],
  ['Choose your language for this page and the whole site.', 'اس صفحے اور پوری سائٹ کے لیے اپنی زبان چنیں۔'],
  // menu
  ['Home', 'ہوم'],
  ['TradingView', 'ٹریڈنگ ویو'],
  ['News', 'خبریں'],
  ['Analysis', 'تجزیہ'],
  ['Market Hours', 'مارکیٹ کے اوقات'],
  ['Community', 'کمیونٹی'],
  ['Paper Trade', 'پیپر ٹریڈ'],
  ['Learn', 'سیکھیں'],
  ['Articles', 'مضامین'],
  ['Tools', 'ٹولز'],
  ['Open app', 'ایپ کھولیں'],
  ['Risk & TP Planner', 'رسک اور ٹی پی پلانر'],
  ['Trade Checklist', 'ٹریڈ چیک لسٹ'],
  ['History', 'ہسٹری'],
  ['Prop Firms', 'پراپ فرمز'],
  ['Forex Brokers', 'فاریکس بروکرز'],
  ['Crypto Exchanges', 'کرپٹو ایکسچینجز'],
  ['About', 'ہمارے بارے میں'],
  ['Settings', 'سیٹنگز'],
  // articles hero
  ['Market insights and trading ideas to study', 'مارکیٹ کی بصیرت اور مطالعے کے لیے ٹریڈنگ آئیڈیاز'],
  ['Articles on the markets, trading routines, risk and how to get more from your charts. Educational only: there are no signals and no promises here.', 'مارکیٹس، ٹریڈنگ روٹین، رسک اور اپنے چارٹس سے زیادہ فائدہ اٹھانے پر مضامین۔ صرف تعلیمی مقصد کے لیے: یہاں کوئی سگنل یا وعدے نہیں ہیں۔'],
  ['{n} article', '{n} مضمون'],
  ['{n} articles', '{n} مضامین'],
  ['New articles', 'نئے مضامین'],
  ['Written by the PoiReader team', 'PoiReader ٹیم کے لکھے ہوئے'],
  ['Added regularly', 'باقاعدگی سے شامل ہوتے ہیں'],
  ['Forex, gold, crypto, Deriv', 'فاریکس، سونا، کرپٹو، Deriv'],
  ['Markets and routines', 'مارکیٹس اور روٹینز'],
  ['Free to read', 'پڑھنا مفت'],
  ['No account needed', 'اکاؤنٹ کی ضرورت نہیں'],
  // learn hero
  ['Learning centre', 'لرننگ سینٹر'],
  ['Learn to read the market, step by step', 'مارکیٹ کو پڑھنا سیکھیں، قدم بہ قدم'],
  ['Plain-English lessons with chart pictures for every method in PoiReader. New to trading? Start with the market introductions and the Money Management course, then pick the method you want to study.', 'PoiReader کے ہر طریقے کے لیے چارٹ تصاویر کے ساتھ آسان زبان میں اسباق۔ ٹریڈنگ میں نئے ہیں؟ مارکیٹ کے تعارف اور منی مینجمنٹ کورس سے شروع کریں، پھر وہ طریقہ چنیں جو آپ سیکھنا چاہتے ہیں۔'],
  ['{n} lesson', '{n} سبق'],
  ['{n} lessons', '{n} اسباق'],
  ['Step-by-step guides', 'قدم بہ قدم رہنما'],
  ['{n} topics', '{n} موضوعات'],
  ['ICT, SMC, Price Action, money management and more', 'ICT، SMC، پرائس ایکشن، منی مینجمنٹ اور مزید'],
  // cards, search, filters
  ['Featured', 'نمایاں'],
  ['{n} min read', '{n} منٹ کا مطالعہ'],
  ['Read article', 'مضمون پڑھیں'],
  ['Read', 'پڑھیں'],
  ['Search articles…', 'مضامین تلاش کریں…'],
  ['Advertisement', 'اشتہار'],
  ['Search lessons…', 'اسباق تلاش کریں…'],
  ['Level', 'سطح'],
  ['Any level', 'کوئی بھی سطح'],
  ['Category', 'زمرہ'],
  ['All', 'سب'],
  ['Beginner', 'ابتدائی'],
  ['Intermediate', 'درمیانہ'],
  ['Advanced', 'ایڈوانس'],
  ['Nothing matches your search. Try another word or clear the filters.', 'آپ کی تلاش سے کچھ نہیں ملا۔ کوئی اور لفظ آزمائیں یا فلٹرز صاف کریں۔'],
  // reading page
  ['Key takeaways', 'اہم نکات'],
  ['On this page', 'اس صفحے پر'],
  ['Practise it on a live chart', 'لائیو چارٹ پر اس کی مشق کریں'],
  ['Run the analysis on forex, crypto or Deriv, and rehearse on a demo account first.', 'فاریکس، کرپٹو یا Deriv پر تجزیہ چلائیں، اور پہلے ڈیمو اکاؤنٹ پر مشق کریں۔'],
  ['Open PoiReader', 'PoiReader کھولیں'],
  ['← Previous lesson', '← پچھلا سبق'],
  ['Next lesson →', 'اگلا سبق →'],
  ['Keep learning', 'سیکھتے رہیں'],
  ['More to read', 'مزید پڑھیں'],
  ['Updated', 'اپ ڈیٹ'],
  // footer
  ['Professional trading analysis tools, real-time market data and powerful insights to help you make better trading decisions.', 'پیشہ ورانہ ٹریڈنگ تجزیاتی ٹولز، ریئل ٹائم مارکیٹ ڈیٹا اور مفید بصیرت تاکہ آپ بہتر ٹریڈنگ فیصلے کر سکیں۔'],
  ['Quick Links', 'فوری لنکس'],
  ['Markets', 'مارکیٹس'],
  ['Support', 'سپورٹ'],
  ['Forex', 'فاریکس'],
  ['Crypto', 'کرپٹو'],
  ['Metals', 'دھاتیں'],
  ['Candles', 'کینڈلز'],
  ['Top-Down', 'ٹاپ ڈاؤن'],
  ['Help Center', 'ہیلپ سینٹر'],
  ['Contact Us', 'ہم سے رابطہ کریں'],
  ['Terms of Service', 'سروس کی شرائط'],
  ['Privacy Policy', 'پرائیویسی پالیسی'],
  ['Disclaimer', 'دستبرداری'],
  ['Stay Updated', 'اپ ڈیٹ رہیں'],
  ['Get the latest market insights and updates.', 'تازہ ترین مارکیٹ بصیرت اور اپ ڈیٹس حاصل کریں۔'],
  ['Open Market News', 'مارکیٹ نیوز کھولیں'],
  ['All rights reserved. Educational tool, not financial advice.', 'جملہ حقوق محفوظ ہیں۔ تعلیمی ٹول، مالی مشورہ نہیں۔'],
  ['Trade Smarter', 'زیادہ سمجھداری سے ٹریڈ کریں'],
  ['Learn Faster', 'تیزی سے سیکھیں'],
  ['Grow Together', 'مل کر آگے بڑھیں'],
];

const ORDER: CmsLang[] = ['ur'];
export const CMS_STR: Record<CmsLang, Record<string, string>> = { en: {}, ur: {}, };
for (const r of ROWS) ORDER.forEach((l, i) => { CMS_STR[l][r[0]] = r[i + 1]; });

export function tr(lang: CmsLang, text: string, n?: number): string {
  const s = CMS_STR[lang]?.[text] ?? text;
  return n === undefined ? s : s.replace('{n}', String(n));
}
