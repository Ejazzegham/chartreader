// Google AdSense placements for the Learn and Articles pages (the page-level AdSense tag itself is in app/layout.tsx).
// Ads are kept few and calm: at most 2 on a Learn list page, at most 3 on a long lesson or article, never above the first screen,
// never next to buttons or navigation, always labelled "Advertisement", and always with reserved space so the page does not jump.
//
// HOW TO TURN THEM ON: in AdSense go to Ads > By ad unit > Display ads, create the four units below, copy each numeric "data-ad-slot" id
// and paste it here. A slot left empty ('') shows nothing and leaves no gap, so you can switch units on one at a time.
export const ADSENSE = {
  client: 'ca-pub-1965293257429442',
  enabled: true, // set to false to hide every ad on these pages at once
  slots: {
    feed: '',    // Learn / Articles list: one unit inside the lesson list, after the 6th lesson   (responsive display unit)
    side: '',    // Learn list sidebar and lesson sidebar, desktop only                              (rectangle, 300 x 250)
    article: '', // inside a lesson / article, between two sections near the middle               (responsive display unit)
    end: '',     // end of a long lesson / article, just before the key takeaways                   (responsive display unit)
  },
} as const;
export type AdKind = keyof typeof ADSENSE.slots;
