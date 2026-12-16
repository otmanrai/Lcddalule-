import fs from 'node:fs';
import path from 'node:path';
import { brands, phoneModels } from '../src/data';

const BASE = 'https://dalule.app';
const OUT = path.join(process.cwd(), 'public', 'guides');
fs.mkdirSync(OUT, { recursive: true });

const esc = (s: string) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const brandSlug: Record<string, string> = {
  Samsung: 'samsung', Apple: 'apple', Huawei: 'huawei', Xiaomi: 'xiaomi', Oppo: 'oppo',
  Vivo: 'vivo', Realme: 'realme', Infinix: 'infinix', Tecno: 'tecno', Itel: 'itel',
  HONOR: 'honor', OnePlus: 'oneplus', Google: 'google', ZTE: 'zte',
};

const style = `:root{--ink:#0f2b33;--muted:#5a6f74;--cyan:#00a3a3;--bg:#f6f9f9}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:"Cairo",Tahoma,Arial,sans-serif;line-height:1.9;direction:rtl}
header{background:#0b3c73;color:#fff;padding:18px 20px}header a{color:#fff;text-decoration:none;margin-left:14px;font-size:14px;opacity:.9}
header a:hover{opacity:1;text-decoration:underline}
.wrap{max-width:980px;margin:0 auto;padding:26px 20px}
h1{font-size:26px;line-height:1.5;margin:0 0 12px;color:#0b3c73}
h2{font-size:20px;margin:28px 0 10px;color:#0b3c73}
p{color:#233b40;font-size:15px}
.lead{font-size:16px;color:#2f4a50}
.card{background:#fff;border:1px solid #dbe7e8;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 2px 10px rgba(0,0,0,.03)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
a{color:#0b7a7a}a:hover{color:#065b5b}
table{width:100%;border-collapse:collapse;background:#fff;font-size:13.5px;border-radius:12px;overflow:hidden}
th,td{padding:9px 10px;border-bottom:1px solid #e3edee;text-align:right;vertical-align:top}
th{background:#eaf5f5;font-weight:800;color:#0b3c73}
code{background:#eef4f4;border-radius:6px;padding:1px 6px;font-size:12.5px;direction:ltr;display:inline-block}
.muted{color:var(--muted);font-size:13px}
.badge{display:inline-block;background:#e3f5f5;color:#087b7b;border-radius:999px;padding:1px 9px;font-size:12px;margin:2px}
footer{background:#0b3c73;color:#e8f2f2;padding:20px;margin-top:30px}
footer a{color:#fff;margin:0 8px;font-size:13px;text-decoration:none}
.cta{display:inline-block;background:#00a3a3;color:#032024;font-weight:800;padding:10px 18px;border-radius:12px;text-decoration:none;margin-top:8px}
@media(max-width:640px){.wrap{padding:18px 14px}header a{margin-left:8px;font-size:12px}}
`;

function page(title: string, description: string, canonicalPath: string, body: string): string {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${BASE}${canonicalPath}">
<link rel="stylesheet" href="/guides/style.css">
<meta name="robots" content="index, follow">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1522797161972650"
     crossorigin="anonymous"></script>
</head>
<body>
<header>
  <a href="/">← LCD DALULE</a>
  <a href="/guides/">كل الأدلة</a>
  <a href="/guides/how-to-use">كيف تستخدم التطبيق</a>
  <a href="/guides/faq">الأسئلة الشائعة</a>
  <a href="/">ابحث عن توافق هاتفك</a>
</header>
<main class="wrap">
${body}
</main>
<footer>
  <div style="text-align:center;font-size:13px">
    <a href="/">الرئيسية</a>
    <a href="/about-us">من نحن</a>
    <a href="/contact-us">اتصل بنا</a>
    <a href="/privacy-policy">سياسة الخصوصية</a>
    <a href="/terms-of-service">شروط الخدمة</a>
    <a href="/guides/">الأدلة</a>
  </div>
  <p style="text-align:center;font-size:12px;margin:12px 0 0;opacity:.8">© ${new Date().getFullYear()} LCD DALULE — دليل الشاشات والمطابقات. جميع الحقوق محفوظة.</p>
</footer>
</body>
</html>`;
}

fs.writeFileSync(path.join(OUT, 'style.css'), style, 'utf8');

// ---- shared data helpers ----
const codeCounts = new Map<string, number>();
for (const m of phoneModels) {
  const c = (m as any).lcdScreenCode || '';
  if (c) codeCounts.set(c, (codeCounts.get(c) || 0) + 1);
}
const modelLink = (id: string, name: string) => `<a href="/?model=${encodeURIComponent(id)}">${esc(name)}</a>`;

// ---- guides index ----
const guideIndexItems = brands.map((b) => {
  const slug = brandSlug[b.name] || b.name.toLowerCase();
  const n = phoneModels.filter((m: any) => m.brandId === b.id).length;
  return `<div class="card"><h2><a href="/guides/${slug}">توافق شاشات ${esc(b.name)}</a></h2><p class="muted">${n} موديلًا مع أكواد الشاشات والملحقات البديلة وأسماء الموديلات البديلة.</p></div>`;
}).join('\n');

fs.writeFileSync(path.join(OUT, 'index.html'), page(
  'أدلة ومقالات فنيي صيانة الهواتف | LCD DALULE',
  'أدلة عملية لفنيي صيانة الهواتف: توافق شاشات الماركات، شرح أكواد الشاشات، الأسئلة الشائعة، وطريقة استخدام تطبيق LCD DALULE للعثور على البدائل المتوافقة.',
  '/guides/',
  `<h1>📚 أدلة ومقالات فنيي صيانة الهواتف</h1>
<p class="lead">مرجع عملي لفنيي الصيانة: أدلة توافق الشاشات حسب الماركة، شرح معنى أكواد الشاشات، أجوبة الأسئلة الشائعة، ونصائح عملية قبل تغيير شاشة الهاتف.</p>
<h2>أدلة الماركات</h2>
<div class="grid">
${guideIndexItems}
</div>
<h2>أدلة عامة</h2>
<div class="grid">
 <div class="card"><h2><a href="/guides/how-to-use">كيف تستخدم تطبيق LCD DALULE؟</a></h2><p class="muted">خطوات البحث عن توافق الشاشة والبطارية والدوائر الإلكترونية.</p></div>
 <div class="card"><h2><a href="/guides/faq">الأسئلة الشائعة</a></h2><p class="muted">أجوبة سريعة حول التوافق، أكواد الشاشات، ودقة البيانات.</p></div>
 <div class="card"><h2><a href="/guides/screen-codes-explained">شرح أكواد الشاشات</a></h2><p class="muted">معنى البادئات مثل SAM وIPA وXIA وكيف تعرف المجموعات المتوافقة.</p></div>
</div>
<p class="muted">هذه الصفحات جزء من دليل LCD DALULE وتُحدَّث من قاعدة بيانات التطبيق.</p>
<a class="cta" href="/">افتح التطبيق وابحث عن هاتفك</a>`,
));

// ---- how-to-use ----
fs.writeFileSync(path.join(OUT, 'how-to-use.html'), page(
  'كيف تستخدم تطبيق LCD DALULE؟ دليل الاستخدام الكامل',
  'دليل خطوة بخطوة لاستخدام تطبيق LCD DALULE: البحث عن توافق الشاشة، اختيار التصنيف، قراءة أكواد البدائل، وطباعة قائمة التوافق.',
  '/guides/how-to-use',
  `<h1>كيف تستخدم تطبيق LCD DALULE؟</h1>
<p class="lead">LCD DALULE مساعد عملي لفنيي صيانة الهواتف. يجمع أكثر من 700 هاتف وأكواد الشاشات والبطاريات والدارات المتوافقة في مكان واحد.</p>
<div class="card"><h2>1. اختر نوع القطعة</h2><p>ابدأ من الرئيسية باختيار التصنيف: شاشات LCD، قطع IC، واقي الشاشة، أو البطارية. لكل تصنيف مفتاحه الخاص (lcdScreenCode، icChipCode، batteryCode، screenProtectorCode).</p></div>
<div class="card"><h2>2. اختر الماركة ثم الموديل</h2><p>ابحث عن ماركتك (سامسونج، آيفون، شاومي، أوبو، فيفو، هونر، إنفينكس، تكنو، ريلمي...) ثم اختر الموديل الدقيق. يمكنك أيضًا كتابة اسم الموديل مباشرة في شريط البحث.</p></div>
<div class="card"><h2>3. اقرأ البدائل المتوافقة</h2><p>ستظهر لك كل الموديلات التي تشترك مع هاتفك في نفس كود الشاشة. مشاركة الكود تعني أن القطعة قابلة للتبديل بين الموديلات (مع مراعاة موصل FPC ومنطقة الإطار).</p></div>
<div class="card"><h2>4. استخدم البحث الشامل</h2><p>يمكنك البحث باسم الموديل أو الكود (مثل <code>SM-A125F</code> أو <code>X6880</code>). كما يوفر التطبيق مساعد ذكاء اصطناعي للموديلات غير المتوفرة في القائمة.</p></div>
<div class="card"><h2>5. اطبع قائمة التوافق</h2><p>من الرئيسية اضغط «lcd compatible list pdf» لطباعة أو حفظ قائمة كاملة بالتوافقات بصيغة PDF.</p></div>
<h2>نصائح قبل التبديل</h2>
<p>تأكد دائمًا من رقم الموديل الكامل (مثل SM-A125F وليس A12 فقط)، ومن موضع موصل FPC، ومطابقة حجم الشاشة ونوعها (AMOLED مقابل LCD). اختلاف نوع الشاشة قد يغيّر التوافق.</p>
<a class="cta" href="/">جرّب البحث عن هاتفك الآن</a>`,
));

// ---- FAQ ----
fs.writeFileSync(path.join(OUT, 'faq.html'), page(
  'الأسئلة الشائعة حول توافق شاشات الهواتف | LCD DALULE',
  'أجوبة شائعة: ما معنى كود الشاشة، هل يمكن تركيب شاشة من موديل آخر، ما الفرق بين LCD وAMOLED، وكيف أتحقق من التوافق قبل الشراء.',
  '/guides/faq',
  `<h1>الأسئلة الشائعة</h1>
<div class="card"><h2>ما معنى «كود الشاشة» في التطبيق؟</h2><p>كود الشاشة هو رمز نستخدمه لتجميع الموديلات التي لها نفس الشاشة الفعلية. كل موديلين لهما نفس الكود يمكن أن تتشاركا نفس القطعة البديلة.</p></div>
<div class="card"><h2>هل يمكن تركيب شاشة من هاتف آخر؟</h2><p>نعم إذا كانا يشتركان في نفس كود الشاشة ونفس الموصل. لكن يجب دائمًا التحقق من موضع موصل FPC، ومن وجود حساس البصمة أو الكاميرا الأمامية.</p></div>
<div class="card"><h2>ما الفرق بين AMOLED وLCD؟</h2><p>AMOLED تعطي ألوانًا وتباينًا أعلى وأقل استهلاكًا للطاقة، بينما LCD أرخص وأكثر مقاومة للاحتراق. غالبًا لا يمكن تبديل لوحين من نوعين مختلفين حتى لو تشابه الحجم.</p></div>
<div class="card"><h2>هل البيانات في التطبيق دقيقة؟</h2><p>نجمع الأكواد من مصادر صيانة ومن كتالوجات قطع الغيار، ونراجعها يدويًا قدر الإمكان. ننصح دائمًا بمطابقة رقم الموديل الكامل قبل الشراء.</p></div>
<div class="card"><h2>ما هو IC في التصنيفات؟</h2><p>IC هي شرائح الطاقة أو الشحن أو Touch في الهاتف. نعرض أكواد الآيسيهات المشتركة بين الموديلات كدليل للفنيين.</p></div>
<div class="card"><h2>هل يعمل التطبيق دون اتصال بالإنترنت؟</h2><p>نعم، التطبيق يعمل كتطبيق ويب تقدمي (PWA) ويمكن تثبيته على الهاتف بعد فتحه من المتصفح.</p></div>
<div class="card"><h2>كيف أبحث عن هاتف غير موجود في القائمة؟</h2><p>استخدم البحث الشامل أو مساعد الذكاء الاصطناعي داخل التطبيق. اكتب اسم الموديل بدقة مثل <code>Samsung A12</code> أو رقم الموديل.</p></div>
<a class="cta" href="/">افتح التطبيق</a>`,
));

// ---- screen codes explained ----
fs.writeFileSync(path.join(OUT, 'screen-codes-explained.html'), page(
  'شرح أكواد الشاشات: SAM وIPA وXIA | LCD DALULE',
  'شرح مبسط لمعنى أكواد الشاشات مثل SAM-A56_A36-AMOLED وUNI-X6515-LCD وكيف تدل على مجموعات الموديلات المتوافقة.',
  '/guides/screen-codes-explained',
  `<h1>شرح أكواد الشاشات</h1>
<p class="lead">أكواد الشاشات في LCD DALULE ليست أرقامًا عشوائية؛ إنها طريقة لتصنيف الموديلات التي تتشارك نفس الشاشة والموصل.</p>
<h2>البادئات</h2>
<div class="card"><h2>SAM</h2><p>موديلات سامسونج. مثال: <code>SAM-A56_A36-AMOLED</code> تعني أن Galaxy A56 5G وA36 5G يستخدمان نفس عائلة شاشة Super AMOLED.</p></div>
<div class="card"><h2>IPA</h2><p>موديلات آيفون. مثال: <code>IPA-13_14_16E-OLED</code> يجمع آيفون 13 و14 و16e.</p></div>
<div class="card"><h2>XIA</h2><p>موديلات شاومي وريدمي وبوكو. أمثلة: <code>XIA-RN14_4G-AMOLED</code>.</p></div>
<div class="card"><h2>OPP / VIV / HON / INF / TEC / ITL</h2><p>بادئات لـ Oppo وVivo وHonor وInfinix وTecno وItel على التوالي.</p></div>
<div class="card"><h2>UNI</h2><p>أكواد تبديل موحّدة استُخدمت لمجموعات مشتركة قديمة مثل <code>UNI-X6515-LCD</code>.</p></div>
<h2>كيف تقرأ الكود؟</h2>
<p>الكود يجمع اسم المجموعة + نوع اللوحة (LCD أو AMOLED أو OLED). الموديلان اللذان يحملان نفس الكود قابلان للتبديل من حيث اللوحة، مع التحقق دائمًا من الموصل والإطار.</p>
<h2>أمثلة من قاعدة البيانات</h2>
<div class="card"><p>• Samsung Galaxy A56 5G وGalaxy A36 5G → <code>SAM-A56_A36-AMOLED</code></p><p>• Infinix Hot 50 4G → <code>INF-X6882-LCD</code>، وHot 50 Pro → <code>INF-X6881-AMOLED</code></p><p>• Honor X7c وHonor 200 Smart → <code>HON-X7C_200SMART-LCD</code></p></div>
<p>استخدم البحث الشامل في التطبيق لمعرفة البدائل لكل موديل.</p>
<a class="cta" href="/">ابحث عن موديلك</a>`,
));

// ---- brand pages ----
const brandFiles: { slug: string; name: string }[] = [];
for (const b of brands) {
  const slug = brandSlug[b.name] || b.name.toLowerCase();
  const models = phoneModels.filter((m: any) => m.brandId === b.id);
  const groupsFrom = new Map<string, typeof models>();
  for (const m of models) {
    const c = (m as any).lcdScreenCode || '';
    if (!groupsFrom.has(c)) groupsFrom.set(c, []);
    groupsFrom.get(c)!.push(m);
  }
  const sharedGroups = [...groupsFrom.entries()].filter(([, list]) => list.length > 1);
  const rows = models.map((m: any) => {
    const c = m.lcdScreenCode || '';
    const siblings = codeCounts.get(c) || 1;
    return `<tr><td>${modelLink(m.id, m.modelName)}</td><td><code>${esc(c)}</code>${siblings > 1 ? ' <span class="badge">' + siblings + ' موديلات</span>' : ''}</td><td>${esc(m.displayType || '—')}</td><td>${esc(m.screenSize || '—')}</td><td>${esc(m.alternativeNames || '—')}</td></tr>`;
  }).join('\n');
  const sharedHtml = sharedGroups.length ? `<h2>مجموعات التوافق داخل ${esc(b.name)}</h2>
<div class="card">${sharedGroups.map(([code, list]) => `<p><code>${esc(code)}</code>: ${list.map((m: any) => modelLink(m.id, m.modelName)).join('، ')}</p>`).join('\n')}</div>` : '';
  fs.writeFileSync(path.join(OUT, slug + '.html'), page(
    `توافق شاشات ${b.name} — أكواد الشاشات والبدائل | LCD DALULE`,
    `دليل توافق شاشات ${b.name}: ${models.length} موديلًا مع أكواد الشاشة والبدائل المشتركة ونوع الشاشة وحجمها.`,
    `/guides/${slug}`,
    `<h1>توافق شاشات ${esc(b.name)}</h1>
<p class="lead">يضم هذا الدليل ${models.length} موديلًا من ${esc(b.name)} مع كود الشاشة ونوعها وحجمها، والموديلات التي تتشارك نفس الشاشة.</p>
${sharedHtml}
<h2>جميع موديلات ${esc(b.name)}</h2>
<table>
<thead><tr><th>الموديل</th><th>كود الشاشة</th><th>نوع الشاشة</th><th>الحجم</th><th>أسماء بديلة</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
<p class="muted">اضغط على اسم الموديل لفتح صفحة التوافق في التطبيق. البيانات قابلة للتحديث، راجع رقم الموديل الكامل قبل الطلب.</p>
<a class="cta" href="/">افتح التطبيق</a>`,
  ));
  brandFiles.push({ slug, name: b.name });
}

// ---- sitemap ----
const today = new Date().toISOString().slice(0, 10);
const urls: string[] = [];
const add = (loc: string, priority = '0.7', changefreq = 'monthly') => {
  urls.push(`  <url><loc>${BASE}${loc}</loc><lastmod>${today}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`);
};
add('/', '1.0', 'daily');
for (const c of ['LCD', 'BATTERY', 'IC', 'SCREEN_PROTECTOR']) add(`/?category=${c}`, '0.9', 'daily');
for (const slug of ['samsung','xiaomi','apple','vivo','oppo','realme','infinix','tecno','itel','honor','huawei','oneplus','google']) add(`/?brand=${slug}`, '0.85', 'daily');
for (const s of ['comparator','community','search']) add(`/?screen=${s}`, '0.8', 'weekly');
for (const s of ['about','privacy','terms','contact']) add(`/?screen=${s}`, '0.6', 'monthly');
add('/guides/', '0.9', 'weekly');
add('/guides/how-to-use', '0.8', 'monthly');
add('/guides/faq', '0.8', 'monthly');
add('/guides/screen-codes-explained', '0.8', 'monthly');
for (const bf of brandFiles) add(`/guides/${bf.slug}`, '0.8', 'weekly');
for (const m of phoneModels) add(`/?model=${encodeURIComponent(m.id)}`, '0.7', 'weekly');
fs.writeFileSync(path.join(process.cwd(), 'public', 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  'utf8');

console.log('guides written:', fs.readdirSync(OUT).length, 'files; sitemap URLs:', urls.length);
