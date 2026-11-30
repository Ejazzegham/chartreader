import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { LinearGradient } from './FlatGradient';

import { useApp } from './store';
import { Icon } from './ui';
import { MDef } from './MethodArt';
import MarketsPanel from './MarketsPanel';
import { useRealWindow, WidthCtx, SITE_MAX } from './win';
import { usePal, useSetup, Panel, Footer, useGo, Btn } from './DesktopHome.web';
import { Sessions, SectionHead, Honeycomb, HexBadge, hexOrder, hexColor } from './AnalysisHome.web';

// The website's method page. Every analysis method opens inside this one layout:
//   the honeycomb method band (the open one is ringed)  ->  method header with Save Chart / Share / Full Screen  ->  the method workspace
//   on the left, Markets + Forex Sessions + Confluence Checklist on the right  ->  learning banner  ->  footer.
// The method workspaces themselves (ICT, SMC, Scanner...) are passed in as children and keep all their logic.
type Props = {
  m?: MDef; visible: boolean; symId: string; sym: string;
  onOpenMethod: (d: MDef) => void; onPair: (id: string) => void;
  top?: React.ReactNode; controls?: React.ReactNode; children: React.ReactNode;
};

const GAP = 14;



// The method switcher: the same honeycomb band as the Analysis page, smaller, with a ring round the open method.
function MethodBand({ cur, onOpen }: { cur?: string; onOpen: (d: MDef) => void }) {
  return (
    <Panel style={{ padding: 22, gap: 14 }}>
      <SectionHead icon="apps" title="Analysis Methods" sub="Switch method any time. The open one has a ring." />
      <Honeycomb compact items={hexOrder()} current={cur} onOpen={onOpen} />
    </Panel>
  );
}

// Confluence checklist for the open pair (the combined engine's checks)
function Checklist({ symId }: { symId: string }) {
  const P = usePal(), th = P.th;
  const s = useSetup(symId, '900', 'mp-check');
  const rows = s.cb?.checks ?? [];
  return (
    <Panel style={{ padding: 20, gap: 12 }}>
      <SectionHead icon="shield-checkmark" title="Confluence Checklist" />
      {!s.ready && <Text style={{ color: P.body, fontSize: 12.5 }}>Reading the market…</Text>}
      {s.ready && rows.length === 0 && <Text style={{ color: P.body, fontSize: 12.5, lineHeight: 18 }}>No combined setup on this pair right now. The checklist fills in when one forms.</Text>}
      {rows.slice(0, 8).map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: (r.ok ? th.buy : th.sell) + '22', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={r.ok ? 'checkmark' : 'close'} size={13} color={r.ok ? th.buy : th.sell} />
          </View>
          <Text style={{ flex: 1, color: P.head, fontSize: 12.5, lineHeight: 17 }}>{r.text}</Text>
        </View>
      ))}
    </Panel>
  );
}

function ActionBtn({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  const P = usePal();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={((s: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 7, height: 36, paddingHorizontal: 14, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: s.hovered ? P.alt : P.card, cursor: 'pointer' })) as any}>
      <Icon name={icon} size={15} color={P.blue} />
      <Text style={{ color: P.head, fontSize: 12.5, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

// Largest drawn chart inside the workspace -> PNG download
async function saveChartPng(root: any, name: string): Promise<boolean> {
  const el: HTMLElement | null = root && root.querySelectorAll ? root : null;
  if (!el) return false;
  const nodes = Array.from(el.querySelectorAll('canvas, svg')) as (HTMLCanvasElement | SVGSVGElement)[];
  let best: HTMLCanvasElement | SVGSVGElement | null = null, area = 0;
  for (const n of nodes) { const r = n.getBoundingClientRect(), a = r.width * r.height; if (r.width > 300 && r.height > 160 && a > area) { best = n; area = a; } }
  if (!best) return false;
  const r = best.getBoundingClientRect(), sc = 2;
  const out = document.createElement('canvas'); out.width = Math.round(r.width * sc); out.height = Math.round(r.height * sc);
  const ctx = out.getContext('2d'); if (!ctx) return false;
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, out.width, out.height);
  if (best instanceof HTMLCanvasElement) ctx.drawImage(best, 0, 0, out.width, out.height);
  else {
    const clone = best.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); clone.setAttribute('width', String(r.width)); clone.setAttribute('height', String(r.height));
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' }));
    const ok = await new Promise<boolean>((res) => { const im = new Image(); im.onload = () => { ctx.drawImage(im, 0, 0, out.width, out.height); res(true); }; im.onerror = () => res(false); im.src = url; });
    URL.revokeObjectURL(url);
    if (!ok) return false;
  }
  const a = document.createElement('a'); a.download = `${name}.png`; a.href = out.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
  return true;
}

export default function MethodPage({ m, visible, symId, sym, onOpenMethod, onPair, top, controls, children }: Props) {
  const P = usePal(), th = P.th, go = useGo(), { toast } = useApp();
  const w = useRealWindow().width;
  const scroller = useRef<ScrollView>(null), work = useRef<View>(null);
  const [bw, setBw] = useState(0), [fs, setFs] = useState(false);
  const two = w >= 1180;

  useEffect(() => { scroller.current?.scrollTo({ y: 0, animated: false }); }, [m?.k]);
  useEffect(() => {
    const f = () => setFs(!!(document as any).fullscreenElement);
    document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f);
  }, []);

  const save = async () => {
    const ok = await saveChartPng(work.current, `${(m?.label ?? 'analysis').replace(/\W+/g, '-')}-${sym.replace(/\W+/g, '')}`).catch(() => false);
    toast(ok ? 'Chart saved as an image.' : 'This chart cannot be saved as an image from here.', ok ? 'good' : 'info');
  };
  const share = async () => {
    const text = `${m?.label ?? 'Analysis'} · ${sym} on PoiReader`, url = window.location.href;
    try {
      if ((navigator as any).share) await (navigator as any).share({ title: 'PoiReader', text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); toast('Link copied.', 'good'); }
    } catch { /* the person closed the share sheet */ }
  };
  const full = () => {
    const el: any = work.current;
    if (!el) return;
    if ((document as any).fullscreenElement) (document as any).exitFullscreen?.();
    else el.requestFullscreen?.().catch(() => toast('Full screen is not available in this browser.', 'info'));
  };

  const header = (
    <Panel style={{ padding: 18, gap: 14, borderTopWidth: 3, borderTopColor: m ? hexColor(m.k) : undefined } as any}>
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        {m && <HexBadge k={m.k} size={50} />}
        <View style={{ flex: 1, minWidth: 220 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ color: P.head, fontSize: 20, fontWeight: '800', letterSpacing: -0.3 }}>{m?.label}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, height: 22, borderRadius: 6, backgroundColor: th.buy + '1F' }}>
              <Icon name="star" size={10} color={th.buy} /><Text style={{ color: th.buy, fontSize: 11.5, fontWeight: '700' }}>Active</Text>
            </View>
          </View>
          <Text style={{ color: P.body, fontSize: 12.5, lineHeight: 18, marginTop: 2 }}>{m?.desc}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <ActionBtn icon="download-outline" label="Save Chart" onPress={save} />
          <ActionBtn icon="share-social-outline" label="Share" onPress={share} />
          <ActionBtn icon={fs ? 'contract-outline' : 'expand-outline'} label={fs ? 'Exit Full Screen' : 'Full Screen'} onPress={full} />
        </View>
      </View>
      {controls}
    </Panel>
  );

  const left = (
    <View ref={work} style={{ flex: 1, minWidth: 0, gap: 18, ...(fs ? { backgroundColor: P.alt, padding: 20, overflow: 'auto' } : null) } as any}>
      {header}
      {/* the open method's workspace: it sizes itself to this column */}
      <View onLayout={(e) => setBw(Math.round(e.nativeEvent.layout.width))} style={{ gap: 18 }}>
        <WidthCtx.Provider value={bw > 0 ? bw : null}>{children}</WidthCtx.Provider>
      </View>
    </View>
  );

  return (
    <ScrollView ref={scroller} style={{ flex: 1, backgroundColor: P.alt, display: visible ? 'flex' : 'none' } as any} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
      <LinearGradient pointerEvents="none" colors={['transparent', 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 330 }} />
      <View style={{ width: '100%', maxWidth: SITE_MAX, alignSelf: 'center', paddingHorizontal: 32, paddingTop: 24, paddingBottom: 30, gap: 22 }}>
        {top}
        <MethodBand cur={m?.k} onOpen={onOpenMethod} />
        <View style={{ flexDirection: two ? 'row' : 'column', gap: 22, alignItems: 'flex-start' }}>
          {left}
          <View style={{ width: two ? 340 : '100%', gap: 18 }}>
            <MarketsPanel height={460} onPick={onPair} selected={symId} />
            <Sessions go={(t) => go(t)} style={{ flex: 0, minWidth: 0, padding: 20 }} />
            <Checklist symId={symId} />
          </View>
        </View>
        <Panel style={{ flexDirection: w >= 760 ? 'row' : 'column', alignItems: w >= 760 ? 'center' : 'flex-start', gap: 16, padding: 18, backgroundColor: '#0B2A74', borderColor: '#0B2A74' }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: '#FFFFFF22', alignItems: 'center', justifyContent: 'center' }}><Icon name="school" size={22} color="#FFFFFF" /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800' }}>Learn & Improve Your Trading</Text>
            <Text style={{ color: '#DCE6FFCC', fontSize: 12.5, marginTop: 2 }}>Access tutorials, trading guides and detailed analysis to enhance your skills and make better trading decisions.</Text>
          </View>
          <Btn label="Visit Learning Center" onPress={() => go(14)} />
        </Panel>
      </View>
      <Footer w={w} go={go} />
    </ScrollView>
  );
}
