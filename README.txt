Navbar update

Unzip into the root of your poireader-web project. The src/ folder merges with yours and replaces these three files:

  src/Desktop.web.tsx         navbar: Market Hours and How to Use first, links centred, slightly smaller text
  src/i18n.ts                 page name "Forex Market Hours" -> "Market Hours" (English and Urdu)
  src/ForexHoursHome.web.tsx  page banner title -> "Market Hours"

Back up the three originals first. Tab numbers and src/nav.ts are unchanged.
To put Home first again, move ['Home', 0, 'home-outline'] to the start of the LINKS list near the top of Desktop.web.tsx.
