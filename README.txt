Navbar order, Paper Account tab and TradingView page update

Unzip into the root of your poireader-web project and let the folders merge. These 8 files are replaced:

  App.tsx                              adds the Paper Account screen (tab 23)
  src/nav.ts                           adds the Paper Account tab at the end (tab numbers unchanged)
  src/store.tsx                        the paper account now lives in the shared store (one balance for both pages)
  src/guideContent.ts                  "Paper Account" name
  src/Desktop.web.tsx                  navbar order (includes the earlier centered-links change)
  src/screens/ManualTradeDesk.web.tsx  Paper Trade reads the shared account instead of its own copy
  src/screens/TradingView.tsx          pair picker in full screen
  src/MarketOverview.web.tsx           Forex Sessions removed; Sentiment + Heatmap stacked and compact

Navbar order: Home, Analysis, TradingView, News, Market Hours, Community, Paper Trade, Paper Account, How to Use, Tools.
To reorder later, edit the LINKS list near the top of src/Desktop.web.tsx.

Back up your originals first.
