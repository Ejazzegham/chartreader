import React, { useRef, useState } from 'react';
import { useApp } from '../store';

// Look of the content manager. Colours come from the app theme (light / dark) through CSS variables. The layout follows the width of the
// panel it sits in (container query), not of the browser window, because it lives inside the admin dialog.
export const CSS = `
.cm{container-type:inline-size;background:var(--bg);height:100%;overflow-y:auto;padding:16px;color:var(--text);font-size:14px;line-height:1.5}
.cm *{box-sizing:border-box}
.cm input,.cm textarea,.cm select{width:100%;background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:inherit;font-size:14px;outline:none;transition:border-color .15s,box-shadow .15s}
.cm input[type=checkbox],.cm input[type=radio]{width:auto;accent-color:var(--accent)}
.cm textarea{resize:vertical;line-height:1.55;min-height:44px}
.cm input:focus,.cm textarea:focus,.cm select:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--ring)}
.cm ::placeholder{color:var(--dim);opacity:.7}
.cm .f{display:block;font-size:12px;font-weight:700;color:var(--dim);margin:0 0 5px;letter-spacing:.2px}
.cm .hint{font-size:12px;color:var(--dim);margin-top:5px}
.cm .card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px}
.cm .stack{display:flex;flex-direction:column;gap:12px}
.cm .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.cm .grow{flex:1;min-width:0}
.cm .btn{font:inherit;font-size:13px;font-weight:700;color:var(--text);background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:8px 13px;cursor:pointer;display:inline-flex;gap:6px;align-items:center;justify-content:center;transition:background .15s,border-color .15s,transform .1s;white-space:nowrap}
.cm .btn:hover:not(:disabled){border-color:var(--accent)}
.cm .btn:active:not(:disabled){transform:scale(.97)}
.cm .btn:disabled{opacity:.5;cursor:default}
.cm .btn.pri{background:var(--accent);border-color:var(--accent);color:#fff}
.cm .btn.gold{background:var(--gold);border-color:var(--gold);color:#1A1204}
.cm .btn.bad{color:var(--sell)} .cm .btn.bad:hover:not(:disabled){border-color:var(--sell)}
.cm .btn.sm{padding:5px 9px;font-size:12px;border-radius:8px}
.cm .btn.ic{padding:5px 8px;min-width:30px}
.cm .pill{font-size:11px;font-weight:800;letter-spacing:.5px;padding:3px 9px;border-radius:999px;border:1px solid;text-transform:uppercase}
.cm .pill.live{color:var(--buy);border-color:var(--buy)} .cm .pill.draft{color:var(--dim);border-color:var(--line)}
.cm .tabs{display:inline-flex;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:3px;gap:3px}
.cm .tab{font:inherit;font-size:13px;font-weight:700;color:var(--dim);background:transparent;border:0;border-radius:9px;padding:8px 16px;cursor:pointer}
.cm .tab.on{background:var(--accent);color:#fff}
.cm .top{position:sticky;top:0;z-index:6;margin:-16px -16px 16px;padding:12px 16px;background:var(--bg);border-bottom:1px solid var(--line);display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.cm .ed{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:18px;align-items:start}
.cm .side{position:sticky;top:58px;display:flex;flex-direction:column;gap:12px}
@container (max-width:900px){.cm .ed{grid-template-columns:minmax(0,1fr)}.cm .side{position:static}}
.cm .title{font-size:22px;font-weight:800;padding:12px 14px;letter-spacing:-.3px}
.cm .blk{background:var(--panel);border:1px solid var(--line);border-radius:14px;overflow:hidden}
.cm .blk:focus-within{border-color:var(--accent)}
.cm .bh{display:flex;align-items:center;gap:6px;padding:7px 8px 7px 12px;background:var(--panel2);border-bottom:1px solid var(--line)}
.cm .bt{font-size:11px;font-weight:800;letter-spacing:.8px;text-transform:uppercase;color:var(--dim);flex:1}
.cm .bb{padding:12px;display:flex;flex-direction:column;gap:10px}
.cm .add{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;padding:6px 0;opacity:.55;transition:opacity .15s}
.cm .add:hover,.cm .add.big{opacity:1}
.cm .add .btn{border-style:dashed}
.cm .drop{border:2px dashed var(--line);border-radius:12px;padding:22px 14px;text-align:center;color:var(--dim);cursor:pointer;transition:.15s;background:transparent}
.cm .drop:hover,.cm .drop.over{border-color:var(--accent);background:var(--ring);color:var(--text)}
.cm .drop b{display:block;color:var(--text);font-size:14px;margin-bottom:2px}
.cm .thumb{position:relative;border-radius:10px;overflow:hidden;border:1px solid var(--line);background:#0006}
.cm .thumb img{display:block;width:100%;height:auto;max-height:380px;object-fit:contain}
.cm .gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.cm .gi{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--panel2);display:flex;flex-direction:column}
.cm .gi .im{aspect-ratio:4/3;background:#0006;display:flex}
.cm .gi img{width:100%;height:100%;object-fit:contain}
.cm .gi .bar{display:flex;gap:4px;padding:5px;justify-content:space-between}
.cm .gi input{border-radius:0;border:0;border-top:1px solid var(--line);padding:7px 9px;font-size:12px;background:transparent}
.cm .msg{border-radius:10px;padding:9px 13px;font-size:13px;font-weight:600;border:1px solid}
.cm .msg.ok{color:var(--buy);border-color:var(--buy);background:var(--okbg)} .cm .msg.err{color:var(--sell);border-color:var(--sell);background:var(--errbg)} .cm .msg.info{color:var(--text);border-color:var(--accent);background:var(--ring)}
.cm .item{display:flex;gap:14px;align-items:center;padding:12px;background:var(--panel);border:1px solid var(--line);border-radius:14px}
.cm .item:hover{border-color:var(--accent)}
.cm .ph{width:92px;height:60px;border-radius:9px;background:var(--panel2);border:1px solid var(--line);object-fit:cover;flex:none;display:flex;align-items:center;justify-content:center;color:var(--dim);font-size:11px;font-weight:800}
.cm .pv{max-width:760px;margin:0 auto}
.cm .pv h1{font-size:30px;line-height:1.2;margin:8px 0 10px;letter-spacing:-.5px} .cm .pv h2{font-size:23px;margin:28px 0 8px} .cm .pv h3{font-size:18px;margin:20px 0 6px}
.cm .pv p,.cm .pv li{font-size:15.5px;line-height:1.75} .cm .pv img{max-width:100%;border-radius:10px;border:1px solid var(--line);display:block}
.cm .pv figure{margin:18px 0} .cm .pv figcaption{font-size:12.5px;color:var(--dim);text-align:center;margin-top:6px}
.cm .pv .g{display:grid;gap:10px;margin:18px 0}
.cm .pv aside{border:1px solid;border-radius:10px;padding:12px 14px;margin:16px 0}
.cm .pv blockquote{border-left:3px solid var(--gold);margin:18px 0;padding:2px 0 2px 16px;font-style:italic}
@keyframes cmspin{to{transform:rotate(360deg)}} .cm .spin{width:14px;height:14px;border:2px solid var(--line);border-top-color:var(--accent);border-radius:50%;animation:cmspin .7s linear infinite;display:inline-block}
`;

export function Root({ children }: { children: React.ReactNode }) {
  const { th } = useApp();
  const v: any = { '--bg': th.bg, '--panel': th.panel, '--panel2': th.panel2, '--line': th.line, '--text': th.text, '--dim': th.dim, '--accent': th.accent, '--gold': th.gold, '--buy': th.buy, '--sell': th.sell,
    '--ring': th.accent + '2E', '--okbg': th.buy + '14', '--errbg': th.sell + '14' };
  return <div className="cm" style={v}><style>{CSS}</style>{children}</div>;
}

export const Field = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
  <div><label className="f">{label}</label>{children}{hint && <div className="hint">{hint}</div>}</div>
);
export const Spin = () => <span className="spin" aria-hidden="true" />;

export function Btn({ children, onClick, kind, sm, ic, disabled, title }: { children: React.ReactNode; onClick?: () => void; kind?: 'pri' | 'gold' | 'bad'; sm?: boolean; ic?: boolean; disabled?: boolean; title?: string }) {
  return <button type="button" className={['btn', kind, sm && 'sm', ic && 'ic'].filter(Boolean).join(' ')} onClick={onClick} disabled={disabled} title={title} aria-label={title}>{children}</button>;
}

// Choose pictures with the file dialog (one or many).
export const pickFiles = (multiple: boolean): Promise<File[]> => new Promise((res) => {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/jpeg,image/png,image/webp,image/gif,image/*'; i.multiple = multiple;
  i.onchange = () => res(Array.from(i.files || [])); i.oncancel = () => res([]); i.click();
});

// A box that takes pictures dropped on it, or opens the file dialog when clicked.
export function Drop({ onFiles, multiple, title, sub, busy }: { onFiles: (f: File[]) => void; multiple?: boolean; title: string; sub?: string; busy?: boolean }) {
  const [over, setOver] = useState(false), depth = useRef(0);
  return (
    <div className={'drop' + (over ? ' over' : '')} role="button" tabIndex={0} aria-label={title}
      onClick={async () => { if (busy) return; const f = await pickFiles(!!multiple); if (f.length) onFiles(f); }}
      onKeyDown={async (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const f = await pickFiles(!!multiple); if (f.length) onFiles(f); } }}
      onDragEnter={(e) => { e.preventDefault(); depth.current++; setOver(true); }} onDragLeave={() => { if (--depth.current <= 0) { depth.current = 0; setOver(false); } }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); depth.current = 0; setOver(false); const f = Array.from(e.dataTransfer.files || []); if (f.length) onFiles(multiple ? f : f.slice(0, 1)); }}>
      <b>{busy ? 'Uploading…' : title}</b>{sub && <span>{sub}</span>}
    </div>
  );
}
