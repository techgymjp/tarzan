// 画面の文字の言語。文字は言語ごとのファイル (js/lang/<言語>.js) にある。
// 端末の言語で自動で選び、トップ画面の「言語」でも変えられる (Web 版は ?lang=en のように URL でも選べる)
import ja from './lang/ja.js';
import en from './lang/en.js';
import es from './lang/es.js';
import pt from './lang/pt.js';
import de from './lang/de.js';
import fr from './lang/fr.js';
import it from './lang/it.js';
import ko from './lang/ko.js';
import zhTW from './lang/zh-TW.js';
import id from './lang/id.js';
import ru from './lang/ru.js';
import vi from './lang/vi.js';
import tr_ from './lang/tr.js';
import th from './lang/th.js';
import ar from './lang/ar.js';

const PACKS = { ja, en, es, pt, de, fr, it, ko, 'zh-TW': zhTW, id, ru, vi, tr: tr_, th, ar };
// 言語の選択肢 [コード, その言語での名前]
export const LANGS = Object.entries(PACKS).map(([code, p]) => [code, p.name]);

// 言語コード (ja-JP, pt-BR, zh-Hant-TW など) → このゲームの言語。中国語は繁体字だけ
function pick(code) {
  code = String(code || '').toLowerCase();
  if (!code) return null;
  if (code.startsWith('zh')) return 'zh-TW';
  if (code === 'in' || code.startsWith('in-')) return 'id';
  const b = code.split(/[-_]/)[0];
  return PACKS[b] ? b : null;
}
let urlLang = null;
// web-only:start (URL の ?lang= で選ぶのは Web 版だけ。アプリのビルドでは取り除く)
try { urlLang = pick(new URLSearchParams(location.search).get('lang')); } catch (e) { /* なし */ }
// web-only:end
const saved = (() => { try { return localStorage.getItem('tarzan.lang'); } catch (e) { return null; } })();
const device = () => (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]).map(pick).find(Boolean);
export const LANG = urlLang || pick(saved) || device() || 'en';
export function setLang(l) {
  try { localStorage.setItem('tarzan.lang', l); } catch (e) { /* 保存できなくても切り替える */ }
  location.reload();
}
const P = PACKS[LANG];
const EN = PACKS.en;

// 画面で使う文字 (ゲーム中に変わるもの)。{x} は値で置き換える。その言語にない文字は英語
export function t(key, p = {}) {
  let s = P.S[key] ?? EN.S[key] ?? key;
  for (const k in p) s = s.split('{' + k + '}').join(p[k]);
  return s;
}
// 関数の中で t という変数を使っている所 (タイムなど) 用の別名
export const tr = t;

// ステージの名前と説明 (js/missions.js の id ごと)。フリーモードは freeTitle
export const mt = (m) => (P.M[m.id] || EN.M[m.id] || [m.title])[0];
export const ms = (m) => (P.M[m.id] || EN.M[m.id] || ['', m.sub || ''])[1];

// 地名・ビル名。日本語以外は、その言語の名前 → 英語の名前。ないもの (PLATEAU の一般のビル名など) は日本語のまま
const NAMES = Object.assign({}, EN.NAMES, P.NAMES || {});
export function nm(s) {
  if (LANG === 'ja' || !s) return s;
  if (NAMES[s]) return NAMES[s];
  return s.split(' ').map((w) => NAMES[w] || w).join(' ');
}

// 画面の固定の文字 (index.html の data-i18n の要素)。日本語は HTML にも書いてある
export function applyStatic() {
  const root = document.documentElement;
  root.lang = LANG;
  root.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  document.title = t('shareTitle');
  if (LANG !== 'ja' && LANG !== 'en') {
    const small = document.querySelector('#title h1 small');
    if (small) small.textContent = P.app;
  }
  if (LANG === 'ja') return;
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const v = P.ST[el.dataset.i18n] ?? EN.ST[el.dataset.i18n];
    if (v !== undefined) el.innerHTML = v;
  }
}
