import { type SiteRoute } from '../site/routes';
import { SiteNav, SiteFooter } from './SiteChrome';
import { CONTENT, CONTACT_EMAIL } from '../src/guideContent';

// Server component: real text, real headings and real links, all inside the HTML that Google AdSense and search engines download.
// The app covers it as soon as the JavaScript has loaded.
export default function SeoShell({ route }: { route: SiteRoute }) {
  const en = CONTENT.en;
  return (
    <div className="seo" id="seo-shell">
      <noscript><style>{'#seo-shell{position:static!important;width:auto!important;height:auto!important;margin:0 auto!important;padding:20px 20px 60px!important;overflow:visible!important;clip:auto!important;clip-path:none!important;white-space:normal!important}'}</style></noscript>
      <SiteNav />
      <main>
        <h1>{route.title}</h1>
        {route.slug === 'about' ? (
          <>
            <p><strong>{en.about.tagline}</strong></p>
            {en.about.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            <h2>{en.about.featuresTitle}</h2>
            {en.about.features.map((f) => <div key={f.title}><h3>{f.title}</h3><p>{f.text}</p></div>)}
            <h2>{en.about.contactTitle}</h2>
            <p>{en.about.contactText} <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a></p>
            <h2>{en.about.discTitle}</h2>
            <p>{en.about.disc}</p>
            <p>{en.about.madeBy}</p>
          </>
        ) : route.slug === 'how-to-use' ? (
          <>
            <p>{en.guide.intro}</p>
            <h2>{en.guide.stepsTitle}</h2>
            {en.guide.steps.map((s, i) => <div key={i}><h3>{i + 1}. {s.title}</h3><p>{s.text}</p></div>)}
          </>
        ) : (
          <>
            <p>{route.lead}</p>
            {route.more?.map((p) => <p key={p}>{p}</p>)}
            {route.points && <ul>{route.points.map((p) => <li key={p}>{p}</li>)}</ul>}
            {!route.slug && <p>{en.about.disc}</p>}
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
