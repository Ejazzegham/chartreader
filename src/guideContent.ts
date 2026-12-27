import type { Lang } from './i18n';

// Text for the About and How-to-use pages, in every language the app supports.
// Grade ranges match the code: A+ 85-100, A 70-84, B 50-69, C 0-49 (src/crt.ts, src/refine.ts, src/topdown.ts).
export const CONTACT_EMAIL = 'bahutechnology@gmail.com';

export type Block = { icon: string; title: string; text: string };
export type Content = {
  about: { tagline: string; paragraphs: string[]; featuresTitle: string; features: Block[]; contactTitle: string; contactText: string; emailBtn: string; madeBy: string; discTitle: string; disc: string };

};

const en: Content = {
  about: {
    tagline: 'Read the chart faster. Plan the trade. Manage the risk.',
    paragraphs: [
      'PoiReader helps you study the markets. Open a live market (forex with gold, silver and DXY, crypto, indices or Deriv) and the app marks the trend, the key zones, your entry, the stop loss and three take profit levels.',
    ],
    featuresTitle: 'What you get',
    features: [
      { icon: 'pulse', title: 'Live markets', text: 'Forex (with gold, silver and DXY), crypto, indices and Deriv with live candles and a watchlist.' },
      { icon: 'shield-checkmark', title: 'Risk and discipline', text: 'Position size, 3-step take profit ladder, journal and checklist.' },
      { icon: 'language', title: 'Your language', text: 'English, Urdu, Hindi, Dutch, Arabic and Spanish.' },
    ],
    contactTitle: 'Contact us',
    contactText: 'Questions, ideas or a problem? Send us an email and we will reply as soon as we can.',
    emailBtn: 'Email us',
    madeBy: 'Made by Bahu Technology',
    discTitle: 'Please note',
    disc: 'PoiReader is an educational tool. It is not financial advice and it cannot promise profit. Trading is risky. Test on a demo account first and never risk money you cannot afford to lose.',
  },
};

const ur: Content = {
  about: {
    tagline: 'چارٹ تیزی سے پڑھیں۔ ٹریڈ کی منصوبہ بندی کریں۔ رسک سنبھالیں۔',
    paragraphs: [
      'چارٹ ریڈر مارکیٹس کو سمجھنے میں آپ کی مدد کرتا ہے۔ کوئی لائیو مارکیٹ (فاریکس، دھاتیں، کرپٹو، انڈیکسز یا Deriv) کھولیں تو ایپ ٹرینڈ، اہم زونز، آپ کی انٹری، اسٹاپ لاس اور تین ٹیک پرافٹ لیولز دکھاتی ہے۔',
    ],
    featuresTitle: 'آپ کو کیا ملتا ہے',
    features: [
      { icon: 'pulse', title: 'لائیو مارکیٹس', text: 'فاریکس، دھاتیں، کرپٹو، انڈیکسز اور Deriv، لائیو کینڈلز اور واچ لسٹ کے ساتھ۔' },
      { icon: 'shield-checkmark', title: 'رسک اور ڈسپلن', text: 'پوزیشن سائز، 3 مرحلوں والی ٹیک پرافٹ سیڑھی، جرنل اور چیک لسٹ۔' },
      { icon: 'language', title: 'آپ کی زبان', text: 'انگریزی، اردو، ہندی، ڈچ، عربی اور ہسپانوی۔' },
    ],
    contactTitle: 'ہم سے رابطہ کریں',
    contactText: 'کوئی سوال، مشورہ یا مسئلہ ہو تو ہمیں ای میل کریں، ہم جلد از جلد جواب دیں گے۔',
    emailBtn: 'ہمیں ای میل کریں',
    madeBy: 'بہو ٹیکنالوجی کی پیشکش',
    discTitle: 'براہِ کرم دھیان دیں',
    disc: 'چارٹ ریڈر ایک تعلیمی ٹول ہے۔ یہ مالی مشورہ نہیں ہے اور منافع کی ضمانت نہیں دیتا۔ ٹریڈنگ میں خطرہ ہے۔ پہلے ڈیمو اکاؤنٹ پر آزمائیں اور ایسی رقم کبھی داؤ پر نہ لگائیں جس کا نقصان آپ برداشت نہ کر سکیں۔',
  },
};





export const CONTENT: Record<Lang, Content> = { en, ur, };

// Names of the two new pages (nav and screen titles), in every language.
// Trade history window and its buttons, in every language.
export const HIST_STR: Record<Lang, Record<string, string>> = {
  en: { tabProAnalysis: 'Analysis', navDescProAnalysis: 'All timeframes, zones and an unproven trade signal', tabAccount: 'Paper Account', navDescAccount: 'Balance, risk rules and results of your paper-money account', tabTradingView: 'TradingView', navDescTradingView: 'Pro charts with drawing tools and indicators', tabTradeHistory: 'Trade history', navDescTradeHistory: 'Every closed trade with totals, filters and export', closedTradesWord: 'closed trades', thClose: 'Close', thExport: 'Export', thEmpty: 'No closed trades yet', thEmptyText: 'When a trade closes it appears here with its result. You can also add a trade by hand in the Journal.', thOpenJournal: 'Open Journal', thNet: 'Net result', thWin: 'Win rate', thTrades: 'Trades', thBest: 'Best trade', thWorst: 'Worst trade', thAvgR: 'Average R', thPF: 'Profit factor', thSearch: 'Search a market', thAll: 'All', thToday: 'Today', th7: '7 days', th30: '30 days', thWins: 'Wins', thLosses: 'Losses', thNoMatch: 'No trades match these filters.', thWhyTp: 'Target', thWhySl: 'Stopped', thWhyBe: 'Break-even', thWhyManual: 'Closed by hand', thWhyEntry: 'Manual entry', thGrade: 'Grade', thTimeframe: 'Timeframe', thHeld: 'Held for', thTpHit: 'Take profits hit', thReview: 'Review tag', thDelete: 'Delete this trade', thDeleteQ: 'Delete this trade?', thDeleteText: 'It is removed from your history and your statistics.', thViewAll: 'View trade history' },
  ur: { tabProAnalysis: 'تجزیہ', navDescProAnalysis: 'تمام ٹائم فریم، زونز اور آزمائشی سگنل', tabTradingView: 'TradingView', navDescTradingView: 'ڈرائنگ ٹولز اور انڈیکیٹرز کے ساتھ پرو چارٹس', tabTradeHistory: 'ٹریڈ ہسٹری', navDescTradeHistory: 'ہر بند ٹریڈ، ٹوٹلز، فلٹرز اور ایکسپورٹ کے ساتھ', closedTradesWord: 'بند ٹریڈز', thClose: 'بند کریں', thExport: 'ایکسپورٹ', thEmpty: 'ابھی کوئی بند ٹریڈ نہیں', thEmptyText: 'ٹریڈ بند ہوتے ہی اپنے نتیجے کے ساتھ یہاں نظر آئے گی۔ آپ جرنل میں ہاتھ سے بھی ٹریڈ شامل کر سکتے ہیں۔', thOpenJournal: 'جرنل کھولیں', thNet: 'خالص نتیجہ', thWin: 'جیت کی شرح', thTrades: 'ٹریڈز', thBest: 'بہترین ٹریڈ', thWorst: 'بدترین ٹریڈ', thAvgR: 'اوسط R', thPF: 'پرافٹ فیکٹر', thSearch: 'مارکیٹ تلاش کریں', thAll: 'سب', thToday: 'آج', th7: '7 دن', th30: '30 دن', thWins: 'جیت', thLosses: 'ہار', thNoMatch: 'ان فلٹرز سے کوئی ٹریڈ نہیں ملی۔', thWhyTp: 'ہدف', thWhySl: 'اسٹاپ ہوئی', thWhyBe: 'بریک ایون', thWhyManual: 'ہاتھ سے بند', thWhyEntry: 'دستی اندراج', thGrade: 'گریڈ', thTimeframe: 'ٹائم فریم', thHeld: 'دورانیہ', thTpHit: 'ہٹ ہونے والے ٹیک پرافٹ', thReview: 'ریویو ٹیگ', thDelete: 'یہ ٹریڈ حذف کریں', thDeleteQ: 'یہ ٹریڈ حذف کریں؟', thDeleteText: 'یہ آپ کی ہسٹری اور اعداد و شمار سے ہٹ جائے گی۔', thViewAll: 'ٹریڈ ہسٹری دیکھیں' },
};

export const PAGE_STR: Record<Lang, Record<string, string>> = {
  en: { tabHelp: 'Help & About', navDescHelp: 'How to use the app, the trade guide, and about us', tabGuide: 'How to use', navDescGuide: 'Step-by-step guide and which trade to take', tabAbout: 'About us', navDescAbout: 'About the app and how to contact us', chartNet: 'Cannot reach the chart server. Check your internet, turn a VPN on or off, or change Private DNS to Automatic. The Analysis View still works from the live price feed.', useAnalysis: 'Open Analysis View', chartFallback: "Deriv's chart site is not reachable. Showing this market on TradingView instead.", openGuide: 'Open full guide', quickStart: 'Quick start' },
  ur: { tabHelp: 'مدد اور ہمارے بارے میں', navDescHelp: 'استعمال کا طریقہ، رہنمائی اور ہمارے بارے میں', tabGuide: 'استعمال کا طریقہ', navDescGuide: 'قدم بہ قدم رہنمائی اور کون سی ٹریڈ لینی ہے', tabAbout: 'ہمارے بارے میں', navDescAbout: 'ایپ کے بارے میں اور رابطے کا طریقہ', chartNet: 'چارٹ سرور تک رسائی نہیں ہو رہی۔ اپنا انٹرنیٹ چیک کریں، VPN آن یا آف کریں، یا Private DNS کو Automatic کر دیں۔ اینالیسس ویو لائیو قیمت کے فیڈ سے اب بھی کام کرتا ہے۔', useAnalysis: 'اینالیسس ویو کھولیں', chartFallback: 'Deriv کی چارٹ سائٹ دستیاب نہیں۔ اس کے بجائے یہی مارکیٹ TradingView پر دکھائی جا رہی ہے۔', openGuide: 'مکمل گائیڈ کھولیں', quickStart: 'فوری آغاز' },
};
