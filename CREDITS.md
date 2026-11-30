# Ad credits: watch 3 ads, get 1 credit

For people **without a running trial or paid plan**. Premium and trial users see no change at all.

| Rule | Value |
|---|---|
| Ads for 1 credit | 3 completed rewarded ads |
| 1 credit buys | **one analysis** (one method on one pair, stays open 30 min while you stay on that pair + method) **or one scanner run** |
| Scanner in free mode | runs only when "Scan now" is pressed. No auto re-scan, no robot, no background alerts (those stay Premium) |
| Paper Trade | stays Premium only |
| Daily cap | 15 ads per person per day (= 5 credits) |
| Pause between ads | 10 s |
| Max balance | 10 credits |

The balance lives **on the server**, tied to the account, so it is the same on the phone and on the website and survives a reinstall.

## How an ad is counted (anti-cheat)
1. App asks the server to start an ad -> server gives a one-time code and notes the time.
2. The ad is shown (AdMob on the phone, Google Ad Manager on the website).
3. App sends the code back -> the server accepts it only if it is the right code, unused, not older than 10 min and **at least 8 s have passed on the server clock**. Then the ad counts.

Honest limit: the server cannot see inside the ad player, so someone who writes their own script could skip the watching. The damage is small (max 5 credits a day, lost ad revenue only). To close it fully, later switch on **AdMob server-side verification (SSV)** for the phone: Google then calls your server itself when an ad was really completed.

## Files
- Server: `worker/src/server/credits.js` (+ 5 small lines in `server.js`). Test: `node tests/credits.test.js`.
- Screens: `src/creditsEngine.ts` (logic), `src/CreditUI.tsx` ("Free credits" window, status bar, lock card), `src/ads.ts` / `src/ads.web.ts` (ad networks), `src/adsConfig.ts` (**your ad ids**).
- Changed: `Gate.tsx` (Analysis opens in free mode), `screens/Analysis.tsx` (lock card in front of each method + pair), `screens/Scanner.tsx` (1 credit per scan), `store.tsx` (`credits` in the app state), `license.ts` (API calls), `App.tsx` (mounts the window).

## What YOU must do
**1. Deploy the server** (website project): `cd worker && npx wrangler deploy`. Nothing else is needed on the server; the numbers above can be changed with variables (`CREDIT_ADS_PER_CREDIT`, `CREDIT_MAX_ADS_PER_DAY`, `CREDIT_MAX_BALANCE`, `CREDIT_AD_MIN_SECONDS`, `CREDIT_AD_COOLDOWN_SECONDS`, `CREDIT_UNLOCK_MINUTES`).
Gift credits to an email as admin: `adminCreditGrant(token, email, n)` in `src/license.ts` calls `/admin/credits/grant`.

**2. Website ads (Google Ad Manager)**: create a **Rewarded** out-of-page ad unit, paste its path into `gptAdUnitPath` in `src/adsConfig.ts` (looks like `/1234567/chartreader_rewarded`). Until then the website says "Ads are not set up yet" and gives no credits. Set up Google's consent message (Ad Manager > Privacy & messaging) for EU/UK visitors. Ad blockers will block the ads: the person sees a clear message.

**3. Phone ads (Google AdMob)**, in the app project:
```
npx expo install react-native-google-mobile-ads
```
Then make a **new build** (`eas build`), this is a native module, an `eas update` is not enough. `app.json` already has the plugin with Google's **test** app ids, and `src/adsConfig.ts` has Google's **test** rewarded unit ids: you will see clearly marked test ads. Before the store release replace all four with your own AdMob ids (app ids in `app.json`, rewarded unit ids in `adsConfig.ts`). The consent form (EU/UK) is shown by the app automatically.
Google Play: add the ads to the "Data safety" form and answer "contains ads" in the Play Console.

**4. Testing without ad accounts**: set `simulate: true` in `src/adsConfig.ts` AND set the server variable `CREDIT_ALLOW_SIM=1`. The app then "watches" a fake ad. **Never ship either of them switched on.**
