// Title and opening introduction of the four market lessons. English stays in intro-*.ts.
// No font is set here: the text inherits the website fonts (Inter for Latin, Jameel Noori Nastaleeq for Urdu).
type Tx = Record<'ur', [string, string]>;
export const INTRO_TX: Record<string, Tx> = {
  'introduction-to-forex-trading': {
    ur: ['فاریکس ٹریڈنگ کا تعارف: کرنسی جوڑے، پِپس اور سیشنز', 'فاریکس مارکیٹ کے لیے ابتدائی رہنما: کرنسی جوڑوں کی قیمت کیسے لکھی جاتی ہے، پِپ کیا ہے، مارکیٹ کب کھلتی ہے، قیمتوں کو کیا چیز حرکت دیتی ہے اور محفوظ آغاز کیسے کریں۔'],
  },
  'introduction-to-crypto-trading': {
    ur: ['کرپٹو ٹریڈنگ کا تعارف: کوائنز، ایکسچینجز اور رسک', 'کرپٹو ٹریڈنگ کے لیے ابتدائی رہنما: کوائن اور اسٹیبل کوائن کیا ہیں، اسپاٹ اور فیوچرز ٹریڈنگ میں کیا فرق ہے، مارکیٹ کبھی بند کیوں نہیں ہوتی اور ایکسچینجز پر محفوظ کیسے رہیں۔'],
  },
  'introduction-to-deriv-synthetic-indices': {
    ur: ['ڈیریو اور سنتھیٹک انڈیسز کا تعارف: وولیٹیلیٹی، بوم اور کریش', 'ڈیریو اور اس کے سنتھیٹک انڈیسز کے لیے ابتدائی رہنما: یہ کیا ہیں، وولیٹیلیٹی، بوم اور کریش انڈیسز کیسے چلتے ہیں، خطرات کیا ہیں اور ڈیمو اکاؤنٹ پر مشق کیسے کریں۔'],
  },
  'introduction-to-stock-indices': {
    ur: ['اسٹاک انڈیسز کا تعارف: S&P 500، Nasdaq، Dow Jones اور مزید', 'اسٹاک انڈیسز کے لیے ابتدائی رہنما: انڈیکس کیا ہے، S&P 500 اور Nasdaq 100 جیسی مشہور مثالیں، انڈیکس CFD کیسے ٹریڈ ہوتے ہیں، ٹریڈنگ کے اوقات، گیپس اور انہیں حرکت دینے والی چیزیں۔'],
  },
};
