// Rewarded ads: the one place to set up your ad accounts. Nothing else in the app needs to change.
//
// PHONE (Google AdMob): the ids below are Google's own TEST ids. They show clearly marked test ads and are safe to ship while you test.
//   Before the store release: create an AdMob account, add the app, create ONE "Rewarded" ad unit per platform, paste its id here
//   and put your AdMob APP ids in app.json (plugin "react-native-google-mobile-ads"). See CREDITS.md.
// WEBSITE (Google Ad Manager): create a "Rewarded" out-of-page ad unit and paste its path, e.g. '/1234567/chartreader_rewarded'.
//   While `gptAdUnitPath` is empty the website says "Ads are not available right now" and gives no credits.
export const ADS = {
  admob: {
    android: 'ca-app-pub-1965293257429442/4193899321', // Your AdMob rewarded unit (Android).
    ios: 'ca-app-pub-3940256099942544/1712485313',     // Google test rewarded unit (iOS).     REPLACE before release.
  },
  gptAdUnitPath: '',
  loadTimeoutMs: 15000, // how long to wait for an ad to load before saying "no ad available"
  // Development only. true = the app "watches" a fake ad (waits the minimum time, shows nothing) so you can try the whole credit flow without an ad account.
  // The server refuses fake ads unless the server variable CREDIT_ALLOW_SIM=1 is set. NEVER ship with true.
  simulate: false,
};
