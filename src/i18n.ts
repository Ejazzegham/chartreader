import { PAGE_STR, HIST_STR } from './guideContent';
import { NEW_STR } from './strings29';
export type Lang = 'en' | 'ur';

export const LANGS: { code: Lang; name: string; ai: string }[] = [
  { code: 'en', name: 'English', ai: 'English' },
  { code: 'ur', name: 'اردو', ai: 'Urdu' },
];

const BASE: Record<Lang, Record<string, string>> = {
  en: {
    tabAnalyze: "Analyze", tabHistory: "History", tabTools: "Risk", tabSettings: "Settings",
    choose: "Choose chart screenshot", change: "Choose a different chart", analyze: "Analyze chart", analyzing: "Analyzing…",
    needKey: "Add your free analysis API key in Settings first.",
    trend: "Trend", setup: "Trade setup", entry: "Entry", sl: "Stop loss", tp: "Take profit", rr: "Risk / reward",
    fvg: "Fair value gaps", ob: "Order blocks", poi: "Points of interest", liq: "Liquidity", structure: "Market structure", cautions: "Cautions",
    disclaimer: "Levels are estimated from the picture and can be off. Not financial advice. Test on a demo account first.",
    save: "Save to history", saved: "Saved",
    bullish: "Bullish", bearish: "Bearish", sideways: "Sideways", buy: "Buy", sell: "Sell", wait: "Wait",
    historyEmpty: "No saved analyses yet.", clearAll: "Clear all", delete: "Delete",
    calcTitle: "Risk calculator", balance: "Account balance", riskPct: "Risk per trade (%)", entryP: "Entry price", slP: "Stop loss price",
    tpP: "Take profit price (optional)", calc: "Calculate", riskAmt: "Amount at risk", units: "Position size (units per 1.0 price move)",
    slDist: "Stop distance", reward: "Potential reward", calcNote: "Convert units to lots or stake using your broker's contract size.",
    fillAll: "Fill in balance, risk, entry and stop loss.",
    apiKey: "Analysis API key", apiHint: "Free at aistudio.google.com/apikey", theme: "Color theme", language: "Language", model: "Model",
  },
  ur: {
    tabAnalyze: "تجزیہ", tabHistory: "ہسٹری", tabTools: "رسک", tabSettings: "سیٹنگز",
    choose: "چارٹ کا اسکرین شاٹ چنیں", change: "دوسرا چارٹ چنیں", analyze: "چارٹ کا تجزیہ کریں", analyzing: "تجزیہ ہو رہا ہے…",
    needKey: "پہلے سیٹنگز میں اپنی مفت Analysis API key شامل کریں۔",
    trend: "ٹرینڈ", setup: "ٹریڈ سیٹ اپ", entry: "انٹری", sl: "اسٹاپ لاس", tp: "ٹیک پرافٹ", rr: "رسک / ریوارڈ",
    fvg: "فیئر ویلیو گیپس", ob: "آرڈر بلاکس", poi: "اہم مقامات (POI)", liq: "لیکویڈیٹی", structure: "مارکیٹ اسٹرکچر", cautions: "احتیاطیں",
    disclaimer: "لیولز تصویر سے اندازاً نکالے گئے ہیں اور غلط ہو سکتے ہیں۔ یہ مالی مشورہ نہیں۔ پہلے ڈیمو اکاؤنٹ پر آزمائیں۔",
    save: "ہسٹری میں محفوظ کریں", saved: "محفوظ ہو گیا",
    bullish: "تیزی", bearish: "مندی", sideways: "سائیڈ وے", buy: "خریدیں", sell: "بیچیں", wait: "انتظار",
    historyEmpty: "ابھی کوئی تجزیہ محفوظ نہیں۔", clearAll: "سب صاف کریں", delete: "حذف کریں",
    calcTitle: "رسک کیلکولیٹر", balance: "اکاؤنٹ بیلنس", riskPct: "فی ٹریڈ رسک (%)", entryP: "انٹری قیمت", slP: "اسٹاپ لاس قیمت",
    tpP: "ٹیک پرافٹ قیمت (اختیاری)", calc: "حساب کریں", riskAmt: "رسک کی رقم", units: "پوزیشن سائز (قیمت میں 1.0 حرکت پر یونٹس)",
    slDist: "اسٹاپ کا فاصلہ", reward: "ممکنہ منافع", calcNote: "یونٹس کو اپنے بروکر کے کنٹریکٹ سائز کے مطابق لاٹ یا اسٹیک میں بدلیں۔",
    fillAll: "بیلنس، رسک، انٹری اور اسٹاپ لاس بھریں۔",
    apiKey: "Analysis API key", apiHint: "aistudio.google.com/apikey پر مفت", theme: "رنگوں کی تھیم", language: "زبان", model: "ماڈل",
  },
};

const EXTRA: Record<Lang, Record<string, string>> = {
  en: {
    tabHome: "Home", tabMarkets: "Markets", tabJournal: "Journal",
    welcome: "Welcome!", createAccount: "Create account", login: "Log in", signup: "Sign up", fullName: "Full name", email: "Email", password: "Password",
    remember: "Remember me", newUser: "New user?", haveAcct: "Already have an account?",
    errFields: "Enter a name, a valid email and a password of 6+ characters.", errLogin: "Wrong email or password.", errInUse: "That email is already registered. Log in instead.", errNetwork: "No connection. Check your internet and try again.", errMany: "We already sent the email. Check your inbox and spam folder, then wait a few minutes before asking again.", forgotPw: "Forgot password?", resetSent: "Password reset email sent. Check your inbox.",
    pinSetupTitle: "Secure your app", pinSetupSub: "Choose a 4-digit PIN to lock the app.", pinConfirm: "Confirm your PIN", pinEnter: "Enter your PIN",
    pinMismatch: "PINs do not match. Try again.", pinWrong: "Wrong PIN.", verify: "Verify", skip: "Skip for now", logout: "Log out",
    replaceWarn: "This replaces the account stored on this phone. Continue?", cancel: "Cancel", cont: "Continue",
    hello: "Hello", statAnalyses: "Analyses", statWinRate: "Win rate", statPnl: "Total P/L", quick: "Quick actions", last: "Last analysis",
    connecting: "Connecting to live prices…", symbol: "Symbol (optional)", timeframe: "Timeframe (optional)", share: "Share",
    addTrade: "Log a trade", sizeL: "Size", exitP: "Exit price", note: "Note", pnl: "P/L", trades: "Trades", noTrades: "No trades logged yet.", add: "Add",
    navStyle: "Navigation style", navBottom: "Bottom bar", navSide: "Side bar", pinLock: "PIN lock", setPin: "Set PIN", removePin: "Remove PIN", account: "Account",
  },
  ur: {
    tabHome: "ہوم", tabMarkets: "مارکیٹس", tabJournal: "جرنل",
    welcome: "خوش آمدید!", createAccount: "اکاؤنٹ بنائیں", login: "لاگ اِن", signup: "سائن اپ", fullName: "پورا نام", email: "ای میل", password: "پاسورڈ",
    remember: "مجھے یاد رکھیں", newUser: "نئے صارف؟", haveAcct: "پہلے سے اکاؤنٹ ہے؟",
    errFields: "نام، درست ای میل اور کم از کم 6 حروف کا پاسورڈ درج کریں۔", errLogin: "ای میل یا پاسورڈ غلط ہے۔",
    pinSetupTitle: "ایپ کو محفوظ بنائیں", pinSetupSub: "ایپ لاک کرنے کے لیے 4 ہندسوں کا PIN چنیں۔", pinConfirm: "PIN کی تصدیق کریں", pinEnter: "اپنا PIN درج کریں",
    pinMismatch: "PIN میل نہیں کھاتے۔ دوبارہ کوشش کریں۔", pinWrong: "غلط PIN۔", verify: "تصدیق کریں", skip: "ابھی چھوڑیں", logout: "لاگ آؤٹ",
    replaceWarn: "یہ اس فون پر محفوظ اکاؤنٹ کو بدل دے گا۔ جاری رکھیں؟", cancel: "منسوخ", cont: "جاری رکھیں",
    hello: "سلام", statAnalyses: "تجزیے", statWinRate: "جیت کی شرح", statPnl: "کل منافع/نقصان", quick: "فوری راستے", last: "آخری تجزیہ",
    connecting: "لائیو قیمتوں سے جڑ رہا ہے…", symbol: "سمبل (اختیاری)", timeframe: "ٹائم فریم (اختیاری)", share: "شیئر کریں",
    addTrade: "ٹریڈ درج کریں", sizeL: "سائز", exitP: "ایگزٹ قیمت", note: "نوٹ", pnl: "منافع/نقصان", trades: "ٹریڈز", noTrades: "ابھی کوئی ٹریڈ درج نہیں۔", add: "شامل کریں",
    navStyle: "نیویگیشن انداز", navBottom: "نیچے کی بار", navSide: "سائیڈ بار", pinLock: "PIN لاک", setPin: "PIN لگائیں", removePin: "PIN ہٹائیں", account: "اکاؤنٹ",
  },
};

// New live-market strings. Other languages fall back to English until translated.
const MARKETS_EN: Record<string, string> = {
  watchlist: "Watchlist", catForex: "Forex", catMetals: "Commodities", catCrypto: "Crypto", catDeriv: "Deriv",
  search: "Search markets", live: "LIVE", offline: "Offline - reconnecting", closed: "Market closed",
  noFav: "Tap the star on any market to add it to your watchlist.", noMatch: "No markets found.",
  pulse: "Market pulse", sessions: "Forex sessions", fxOpen: "Forex open", fxClosed: "Forex closed",
  sessionsNote: "Approximate hours (UTC), no daylight-saving adjustment. Forex closes for the weekend.",
  rangeHi: "High (chart range)", rangeLo: "Low (chart range)", alerts: "Price alerts", alertPrice: "Alert price",
  alertAbove: "Above", alertBelow: "Below", retry: "Retry", signal: "Signal", support: "Support", resistance: "Resistance",
  aiAnalyze: "Analysis of this chart", srcDeriv: "Live: Deriv", srcBackup: "Backup feed (delayed)",
  backupFeed: "Deriv is not responding. Forex (with gold and silver) and crypto are shown from a backup feed (delayed). DXY always uses it.",
  noConn: "Cannot reach the live feed. Check your internet or VPN. The app keeps retrying.",
  equity: "Equity curve", maxDd: "Max drawdown",
  catIndices: "Indices", quick2: "Analysis View", fullScreen: "Full screen", openBrowser: "Open in browser", chartFail: "The chart could not be loaded.",
  noTv: "This market is not on TradingView. Use the Deriv chart, or open PR (PoiReader) Analysis on the Analysis page.",
  derivHint: "Deriv's own TradingView chart. Pick the market inside the chart with its search box; the name, price and star above follow it.",
  tvHint: "Tap the pair name at the top to change pair. The chart, price and star follow it.", chartShows: "Chart shows",
  derivDown: "Deriv indices need Deriv's live feed, which this network is not reaching yet. Tap Connection check, try Wi-Fi or mobile data, or open the chart in the TradingView / Deriv tabs.",
  planTitle: "Trade plan and analysis", planHint: "Type your prices. The app checks them against the live candles (trend, RSI, MACD, ATR, swing levels, risk:reward and a quick history test).",
  planHigher: "Higher price", planLower: "Lower price", planEntry: "Entry price", planSl: "Stop loss price", planTp: "Take profit price",
  planAuto: "Auto-fill best levels", planClear: "Clear", planFill: "Enter entry, stop loss and take profit to see the analysis. Higher and lower price are optional.",
  planNoData: "Not enough candles yet. Wait for the chart data to load.", planRisk: "Risk", planReward: "Reward",
  plan_good: "Good setup", plan_okay: "Needs work", plan_weak: "Weak, avoid", planAi: "Review of my plan",
  planBetterEntry: "Better entry", planBetterSl: "Better stop loss", planBetterTp: "Better take profit",
  planDisclaimer: "The score rates how well your levels fit the chart. It is not a win probability. Markets can move against any plan. Not financial advice.",
  diag: "Connection check", runAgain: "Run again", close: "Close", marketsCount: "markets", alertNote: "Alerts fire while the app is open and connected.",
};


// v2.0 Pro features. Other languages fall back to English until translated (Urdu has the navigation labels).
const PRO_EN: Record<string, string> = {
  tabManual: "Paper Trade", navDescManual: "Practice trading on live prices with virtual money, like MetaTrader 5: SELL / BUY, then stop loss, take profit and partial closes from the chart. Your journal (signals, live and closed trades, insights) is on the same page",
  tabIct: "ICT Lab", tabKillzones: "Market Hours", tabCommunity: "Community", navDescCommunity: "Discuss the markets and share trade ideas with other traders", tabPropFirms: "Prop Firms", tabBrokers: "Forex Brokers", tabCrypto: "Crypto Exchanges", navDescCrypto: "Leading centralized and decentralized exchanges with official links", navDescBrokers: "Major forex brokers with official website links", navDescPropFirms: "Ranked funded-trading firms with official website links", tabPerf: "Performance", tabEdge: "Trade Edge", navDescEdge: "Pre-trade checklist and discipline streak", tabTopDown: "Top-Down", navDescTopDown: "Pick any 3 timeframes: direction, zone and entry", tabTools: "Risk & TP Planner", calcTitle: "Risk & TP planner", th_royal: "Royal Gold", th_graphite: "Graphite", th_cloud: "Cloud",
  navPages: "PAGES", navProTools: "PRO TOOLS",
  errWeak: "The new password must be at least 6 characters.", errCurrentPw: "Your current password is not correct.", errRecent: "For safety, please log out, log in again and retry.",
  forgotTitle: "Reset your password", forgotSub: "Enter the email of your account. We will send a link to choose a new password.", sendLink: "Send reset link", backLogin: "Back to login",

  tabScalp: "Analysis", navDescScalp: "Scanner, Top-Down, ICT, SMC, candlesticks and scalping for any pair. Take the trade or skip it",
  tabChecklist: "Trade Checklist", navDescChecklist: "Pre-trade rules, discipline score and streak",
  tabScanner: "Scanner", navDescScanner: "Scan many markets at once and rank the best setups",
  tabNews: "News", navDescNews: "Economic calendar plus forex, crypto and Deriv headlines",
  navDescHome: "Dashboard, market pulse and stats", navDescAnalyze: "Screenshot analysis with ICT refined entry", navDescMarkets: "Live forex (with DXY, gold and silver), every crypto pair and Deriv",
  navDescJournal: "Log and review your trades", navDescRisk: "Position size with a 3-step take profit ladder", navDescHistory: "Your closed trades and saved analyses",
  navDescSettings: "Profile, theme, language and security", navDescIct: "ICT, SMC and chart patterns on live candles, merged into one refined entry",
  navDescKz: "Which sessions are open now, in your time zone", navDescPerf: "Win rate, profit factor and expectancy from your journal",
  needPay: "Your free trial has ended. Subscribe in Settings to unlock analysis.", subscription: "Subscription", trialLeft: "Free trial", paidActive: "Active until", expired: "Your free trial has ended. Charts stay free, analysis is locked.", weekly: "Weekly", monthly: "Monthly", payNetwork: "Network", sendUsdt: "Send USDT (the exact plan amount or more) to this address:", amountLabel: "Amount to pay", addrTap: "Press and hold the address to copy it", txId: "Transaction hash (TxID)", verifyPay: "Verify payment", paidOk: "Payment confirmed. All features unlocked.", adminKey: "Analysis API key (server)", saveKey: "Save key to server", keySaved: "Key saved on the server.", adminOnly: "Admin",
  navStyleHint: "Bottom bar: the sidebar opens from the menu button. Sidebar only: hides the bottom bar.",
  ictRefine: "ICT refinement", ictZone: "Premium / discount", ictRange: "Dealing range", ictSweep: "Liquidity sweep", ictRefined: "Refined entry", ictInvalid: "Invalidation", ictKz: "Killzone",
  premium: "Premium", discount: "Discount", equilibrium: "Equilibrium",
  confluence: "Confluence checklist", confluenceScore: "Confluence score", pdArrays: "Order blocks and fair value gaps",
  buySideLiq: "Buy-side liquidity", sellSideLiq: "Sell-side liquidity", swept: "swept",
  ictNoSetup: "No A-grade setup right now", ictNoSetupText: "No unmitigated order block or fair value gap lines up with the structure and the OTE zone. Waiting is a position. Try another timeframe or check back later.",
  ictAi: "Refine with all methods", ictAiResult: "Refined read",
  ictDisclaimer: "ICT, SMC and pattern levels are calculated from the loaded candles with fixed rules. They are study tools, not signals or advice. Always use a stop loss and test on a demo account first.",
  methodAll: "Combined", methodPat: "Patterns", methodVotes: "What each method says",
  smcSwing: "Swing structure", smcIdm: "Inducement", smcTaken: "Swept", smcPending: "Pending",
  smcNoSetup: "No SMC point of interest right now", smcNoSetupText: "No unmitigated decisional order block, supply / demand base or breaker lines up with the trend. Wait for a pullback into a zone, or try another timeframe.",
  smcEntryNote: "Entry at the near edge of the zone, stop beyond the far side. It works best after the inducement has been swept.", smcZones: "Supply, demand, order blocks and breakers",
  patNone: "No clear chart pattern", patNoneText: "No head and shoulders, double / triple top or bottom, triangle, flag, pennant, wedge, rectangle, cup and handle or rounding pattern is complete enough right now.",
  patName: "Pattern", patStatus: "Status", pat_forming: "Forming", pat_breakout: "Breakout", pat_confirmed: "Confirmed", patFound: "Patterns found", patTarget: "target",
  sendRisk: "Send to Risk & TP planner",
  tpLadder: "Take profit ladder", closePct: "Close", price: "price", levels: "Levels", allTps: "If all 3 TPs hit", beAfterTp1: "TP1 then stopped at break-even", worstCase: "Worst case (stop loss)", unitsShort: "units",
  needTp: "Enter at least TP1.", tpSide: "Take profits must be on the profit side of the entry (above for a buy, below for a sell).", splitSum: "The close percentages must add up to 100",
  rrBlend: "Blended risk / reward", prefilled: "Levels imported from",
  kzNone: "Between killzones", 
  
  
  profitFactor: "Profit factor", expectancy: "Expectancy", tradeStats: "Trade statistics", avgWin: "Average win", avgLoss: "Average loss", winStreak: "Best win streak", lossStreak: "Worst loss streak",
  bestTrade: "Best trade", worstTrade: "Worst trade", buySell: "Buys vs sells", bySymbol: "Result by symbol", ictGrades: "ICT grades of your analyses", ictGradesEmpty: "Analyze a chart screenshot to see the ICT grades here.", perfEmpty: "Add trades in the Journal to unlock your performance numbers.",
};
const PRO_UR: Record<string, string> = {
  tabIct: "ICT لیب", tabTopDown: "ٹاپ ڈاؤن", tabScalp: "تجزیہ", tabChecklist: "ٹریڈ چیک لسٹ", tabScanner: "اسکینر", tabNews: "خبریں", tabKillzones: "مارکیٹ کے اوقات", tabPropFirms: "پراپ فرمز", tabBrokers: "فاریکس بروکرز", tabCrypto: "کرپٹو ایکسچینجز", navDescCrypto: "بڑے مرکزی اور غیر مرکزی ایکسچینجز اور ان کے سرکاری لنک", navDescBrokers: "بڑے فاریکس بروکرز اور ان کی ویب سائٹ کے لنک", navDescPropFirms: "درجہ بندی کے ساتھ فنڈڈ ٹریڈنگ فرمز اور ان کی ویب سائٹ کے لنک", tabPerf: "کارکردگی", tabEdge: "ٹریڈ ایج", navDescEdge: "ٹریڈ سے پہلے چیک لسٹ اور ڈسپلن", navPages: "صفحات", navProTools: "پرو ٹولز",
};

export const STR = Object.fromEntries(
  (Object.keys(BASE) as Lang[]).map((l) => [l, { ...BASE[l], ...EXTRA[l], ...PAGE_STR[l], ...HIST_STR[l], ...NEW_STR[l], ...(l === 'en' ? { ...MARKETS_EN, ...PRO_EN } : {}), ...(l === 'ur' ? PRO_UR : {}) }]),
) as Record<Lang, Record<string, string>>;
