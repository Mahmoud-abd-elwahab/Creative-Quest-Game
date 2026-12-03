// Answer plausibility check. Heuristic only: it rejects keyboard mash, repeats, over-long "words",
// prompt copies and text that is mostly unrecognised words. It CANNOT verify that an answer is meaningful
// or correct (that needs a human or AI grader). A sentence of real words that says nothing still passes.

const norm = s => s.toLowerCase()
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660));
export const tokenize = s => norm(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

const STOP_AR = `و في فى من على الى إلى عن مع ده دي دى دا ديه دول ذلك هذا هذه التي الذي اللي اللى ان أن إن لو لما لان لأن علشان عشان بس كمان كده كدا ايه إيه ازاي إزاي ليه امتى فين مين مش مو لا لم لن ما هو هي هم احنا انا انت انتي انتم هوا هيا يعني يكون كان كانت كانوا هيكون هتكون بيكون بقي بقى لسه لسة برضه برضو اكتر أكتر اقل أقل كل بعض اي أي حتى او أو ثم بعد قبل عند عندي عندهم فيه فيها منه منها له لها لهم به بها ليا ليه ليك بتاع بتاعة بتوع زي مثل بين تحت فوق جوا برة برا هنا هناك دلوقتي دلوقت النهارده امبارح بكرة اول أول تاني ثاني تالت اللي حاجة حاجه حاجات شيء حد ناس الناس كلام موضوع سبب نتيجة لازم ممكن يمكن مفروض هل قد لقد كما اذا إذا اذن اذ اما أما بل لكن لكني وقت مرة مره دايما دائما احيانا غالبا فعلا فعلاً طبعا طبعاً خالص جدا جداً شوية شويه كتير كثير قليل قوي اوي أوي تمام عاوز عايز عاوزين عايزين محتاج محتاجة هنعمل هعمل هعمله اعمل نعمل يعمل عملت عمل عملوا شفت شاف شافوا قال قالوا قلت بيقول بيقولوا قالت كلموا كلمت سألت سأل بنسأل نسأل اسأل هسأل هنسأل نقول اقول هقول اكتب نكتب كتبت اشوف نشوف هشوف هنشوف نبدأ ابدأ هبدأ اختار اخترت اختيار اخترنا حددت هحدد نحدد احدد حدد الاول التاني الثالث الاولي مثلا مثلاً يبقى تبقى يبقي ابقى ابقي هيبقى هتبقى يعني طيب خلاص كمل ورا قدام جنب جانب داخل خارج خلال ضد`;
const STOP_EN = `a an the and or but if then so of to in on at by for with from as is are was were be been being am do does did done have has had having i me my we our you your he she it they them their this that these those there here not no yes can could should would will shall may might must also just only very more most less than too about into over under after before between because while when where which what who whom whose how why all any each some such own same other another one two three first second third like need needs want wants make makes made get gets got use used using see seen look looks check checked checks ask asked asking say said says write wrote written add added show shows showed show list item items step steps point points`;
const JARGON = `kpi roi ctr cpa cpc cpm cac ltv aov cro seo sem ppc crm cta ab test brief insight insights persona personas audience segment segments funnel conversion brand branding campaign campaigns copy headline hook tagline slogan concept idea ideas visual visuals layout hierarchy contrast typography palette moodboard storyboard persona journey touchpoint touchpoints metric metrics baseline benchmark hypothesis hypotheses assumption assumptions evidence data dataset sample bias survey interview interviews observation observations feedback review reviewer rubric criteria criterion boss level quest zone realm ux ui mvp okr sla api csv pdf ads ad email sms whatsapp instagram tiktok facebook linkedin youtube google meta analytics dashboard report reports client clients customer customers user users lead leads sales revenue budget cost price pricing discount offer promo launch release deadline timeline scope brief kickoff stakeholder stakeholders pitch deck slide slides mockup prototype wireframe figma canva excel sheet sheets notion trello slack zoom meeting call chat post posts story stories reel reels video image images photo photos logo font color colors colour colours tone voice message messaging positioning usp uvp value proposition promise claim proof social media content calendar engagement reach impressions clicks views followers retention churn cohort cohorts roas gmv`;
const SELF = new Set();
for (const w of `${STOP_AR} ${STOP_EN} ${JARGON}`.split(/\s+/)) for (const t of tokenize(w)) SELF.add(t);

const VOCAB = new Set(SELF);
/** Add every word of the game's own content (prompts, criteria, references) to the bundled word list. */
export function addVocab(strings) { for (const s of strings) for (const t of tokenize(String(s))) if (t.length > 1 && t.length <= 15) VOCAB.add(t); }
export function addVocabDeep(x) { if (typeof x === 'string') addVocab([x]); else if (Array.isArray(x)) x.forEach(addVocabDeep); else if (x && typeof x === 'object') Object.values(x).forEach(addVocabDeep); }
export const vocabSize = () => VOCAB.size;

const AR_PRE = ['وبال', 'وال', 'بال', 'كال', 'فال', 'لل', 'ال', 'و', 'ف', 'ب', 'ل', 'ك', 'س', 'ه', 'ت', 'ي', 'ن', 'ا', 'م', 'بت', 'هي', 'هت', 'هن', 'بي', 'ات', 'اس', 'ما', 'مش', 'ع'];
const AR_SUF = ['ات', 'ين', 'ون', 'ها', 'هم', 'هن', 'ي', 'ه', 'ك', 'نا', 'كم', 'ان', 'ا', 'ت', 'وا', 'ش'];
const EN_SUF = ['s', 'es', 'ed', 'd', 'ing', 'ly', 'er', 'ers', 'ion', 'ions', 'al', 'ment'];
const known = t => {
  if (VOCAB.has(t)) return true;
  if (/^\p{N}+$/u.test(t)) return true;
  const ar = /[\u0600-\u06FF]/.test(t);
  const pres = ar ? ['', ...AR_PRE] : [''];
  const sufs = ar ? ['', ...AR_SUF] : ['', ...EN_SUF];
  for (const p of pres) { if (p && !t.startsWith(p)) continue; const a = t.slice(p.length); if (a.length < 2) continue;
    for (const s of sufs) { if (s && !a.endsWith(s)) continue; const b = s ? a.slice(0, a.length - s.length) : a; if (b.length >= 2 && VOCAB.has(b)) return true; if (!ar && b.length >= 3 && VOCAB.has(b + 'e')) return true; } }
  return false;
};

const ROWS = ['ضصثقفغعهخحجد', 'شسيبلاتنمكط', 'ئءؤرلاىةوزظ', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890'].map(r => norm(r));
const ROWS_ALL = [...ROWS, ...ROWS.map(r => [...r].reverse().join(''))];
const rowRun = t => { for (const r of ROWS_ALL) for (let i = 0; i + 4 <= r.length; i++) if (t.includes(r.slice(i, i + 4))) return true; return false; };
// share of the string covered by its most common repeated n-gram (n = 1..6)
function repeatShare(s) {
  let best = 0; const L = s.length;
  for (let n = 1; n <= 6; n++) { if (L < n * 3) break; const m = new Map(); for (let i = 0; i + n <= L; i++) { const g = s.slice(i, i + n); m.set(g, (m.get(g) || 0) + 1); }
    for (const [g, c] of m) if (c >= 3 && !(n > 1 && new Set(g).size === 1 && false)) best = Math.max(best, Math.min(1, (c * n) / L)); }
  return best;
}
const entropy = s => { const m = new Map(); for (const ch of s) m.set(ch, (m.get(ch) || 0) + 1); let h = 0; for (const c of m.values()) { const p = c / s.length; h -= p * Math.log2(p); } return h; };
const noVowelRun = t => /[bcdfghjklmnpqrstvwxz]{6,}/.test(t);
const charRun = t => /(.)\1{2,}/u.test(t);

const MAX_WORD = 15;
const badToken = t => {
  if (t.length > MAX_WORD) return 'long';
  if (/^\p{N}+$/u.test(t)) return '';
  if (known(t)) return '';
  if (t.length >= 4 && (charRun(t) || rowRun(t) || noVowelRun(t))) return 'mash';
  if (t.length >= 6 && repeatShare(t) >= 0.6) return 'repeat';
  return 'unknown';
};

/**
 * checkText(text, opts) -> { ok, reason }
 * opts: minChars, minWords, prompt (string: copy check), short (true for 2-3 word fields), minKnown (share, default .4)
 */
export function checkText(text, opts = {}) {
  const x = String(text ?? '').trim();
  const { minChars = 30, minWords = 5, prompt = '', short = false, minKnown = 0.4 } = opts;
  const toks = tokenize(x);
  const words = toks.filter(w => w.length > 1);
  if (x.length < minChars || words.length < minWords) return { ok: false, reason: 'short' };
  if (new Set(x.replace(/\s/g, '')).size < Math.min(8, minChars / 2)) return { ok: false, reason: 'low-variety' };
  if (toks.some(t => t.length > MAX_WORD)) return { ok: false, reason: 'long-word' };
  const flat = norm(x).replace(/[^\p{L}\p{N}]/gu, '');
  if (flat.length >= 12 && (repeatShare(flat) >= 0.5 || entropy(flat) < 2.4)) return { ok: false, reason: 'repeat' };
  if (words.length >= 5 && new Set(words).size / words.length < 0.5) return { ok: false, reason: 'repeat-words' };
  if (words.length >= 4) { const bg = new Map(); for (let i = 0; i + 2 <= words.length; i++) { const g = words[i] + ' ' + words[i + 1]; bg.set(g, (bg.get(g) || 0) + 1); } if ([...bg.values()].some(c => c >= 3)) return { ok: false, reason: 'repeat-ngram' }; }
  const kinds = words.map(badToken);
  const knownN = kinds.filter(k => !k).length;
  const mash = kinds.filter(k => k === 'mash' || k === 'repeat').length;
  if (mash / words.length > 0.25) return { ok: false, reason: 'mash' };
  if (short ? knownN < 1 : knownN / words.length < minKnown) return { ok: false, reason: 'unrecognised' };
  if (prompt) { const pw = tokenize(prompt).filter(w => w.length > 1); const pb = new Set(); for (let i = 0; i + 2 <= pw.length; i++) pb.add(pw[i] + ' ' + pw[i + 1]);
    if (words.length >= 6) { let hit = 0, tot = 0; for (let i = 0; i + 2 <= words.length; i++) { tot++; if (pb.has(words[i] + ' ' + words[i + 1])) hit++; } if (tot && hit / tot >= 0.6) return { ok: false, reason: 'copy-of-prompt' }; } }
  return { ok: true, reason: '' };
}
export const okText = (t, prompt = '') => checkText(t, { prompt }).ok;
/** short field in a zone step / idea forge line: needs >= minWords words, at least one recognised, no mash */
export const okShort = (t, minWords = 2) => checkText(t, { minChars: 3, minWords, short: true }).ok;
