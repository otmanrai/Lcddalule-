# المراجعة النهائية — LCD DALULE

آخر تحديث: ديسمبر 2026. يلخّص هذا الملف ما نُفّذ في كل خطوة، ما يحتاج تفعيلاً
يدوياً من صاحب الحساب، وترتيب المخاطر المتبقية.

---

## 1) حالة الخطوات العشرين

| # | الخطوة | الحالة | أين / ملاحظة |
|---|---|---|---|
| 1 | Indexes للبحث والترتيب | ✅ جزئي | `firestore.indexes.json` (فهرس collection-group لـ votes.userId). الفهارس أحادية الحقل تلقائية. **يجب نشرها وتفعيل Collection group scope.** |
| 2 | Pagination 20 نتيجة | ✅ | `loadSuggestionsPage` (20 + sentinel) و`loadMoreSuggestions`؛ سجل `visits` في لوحة المدير 20 + «تحميل المزيد». البحث في بيانات `data.ts` محلي في المتصفح وليس Firestore. |
| 3 | إصلاح N+1 | ✅ | `loadUserVotes`: استعلام collection-group واحد بدل getDoc لكل اقتراح. |
| 4 | Connection pooling | ➖ غير منطبق | Firestore Web SDK يدير الاتصالات تلقائياً؛ لا يوجد SQL pool. Cloud Run/Express يستخدم keep-alive الافتراضي. |
| 5 | جلب الأعمدة اللازمة فقط | ⚠️ جزئي | نُختار الحقول عند العرض، لكن Firestore Web SDK لا يدعم projection؛ `model_metadata` و`ai_models` ما زالت تُجلب كاملة. **أول بند يجب تحسينه.** |
| 6 | ضغط الصور → WebP قبل التخزين | ✅ | `src/lib/imageCompression.ts` (Canvas → WebP، JPEG fallback، إزالة EXIF) في الرفع؛ `scripts/optimize-images.mjs` للصور الثابتة (+932KB/+265KB/+352KB توفير). |
| 7 | الصور على CDN | ⚠️ جزئي | الأصول الثابتة على Cloudflare CDN أصلاً. صور المستخدمين Base64 داخل Firestore (ليست CDN) — يحتاج نقلها إلى Storage/Cloudflare Images لاحقاً. |
| 8 | Caching | ✅ | كاش AI محلي (TTL ساعتان، 200)، خادم Express (500، in-flight dedupe)، Cloudflare Functions (300). |
| 9 | Background jobs | ⚠️ جزئي | النسخ الاحتياطي والتنظيف عبر GitHub Actions مجدولان. لا توجد إيميلات/تقارير ثقيلة في التطبيق حالياً. |
| 10 | Timeout + Retry | ✅ | 25s ومحاولة إعادة للـ DeepSeek/Gemini في Express وFunctions؛ Fetch retry للعميل بمهل 120–150s؛ لا إعادة لمهلة العميل. |
| 11 | Sentry | ✅ (اختياري) | `src/lib/sentry.ts` + server.ts؛ يُفعّل عبر `VITE_SENTRY_DSN` و`SENTRY_DSN`. Cloudflare Functions ليست مغطاة بعد. |
| 12 | استمرار التطبيق عند فشل خارجي | ✅ | fallback DeepSeek→Gemini، أخطاء AI تعرض رسالة ولا تُسقط التطبيق، البحث المحلي يعمل دائماً. |
| 13 | Health check | ✅ | `/api/health` + `/healthz` في Express (يفحص Firestore + AI + ذاكرة) وCloudflare. اختُبر محلياً. |
| 14 | Backups يومية + استعادة | ✅ جاهز | `.github/workflows/firestore-backup.yml` يومي 02:00 UTC + `gcs-backup-lifecycle.json` (30 يوم) + `BACKUP_RESTORE.md`. **يحتاج Bucket/SA/Secrets.** |
| 15 | Load test 1000 مستخدم | ✅ | `scripts/load-test.mjs` + `LOAD_TEST_REPORT.md`؛ قياس محلي: 547 req/s، 0 أخطاء، p95 JS ≈ 4.06s. |
| 16 | حدود الإنفاق والفاتورة | ✅ جاهز | `scripts/setup-gcp-budget.sh` + `BUDGET_ALERTS.md` (GCP/DeepSeek/Cloudflare؛ Vercel/Supabase غير مستخدمين). **يحتاج تنفيذ صاحب الحساب.** |
| 17 | كاش أسئلة AI المتكررة | ✅ | نفس كاش البند 8؛ مفتاح يشمل كامل المحادثة ودرجة الحرارة. |
| 18 | حذف السجلات المؤقتة تلقائياً | ✅ جاهز | `expiresAt` على `visits` (TTL 30 يوم) + `.github/workflows/firestore-cleanup.yml` يومي 03:00 UTC + `scripts/cleanup-old-data.mjs` + `DATA_RETENTION.md`. **يجب تفعيل TTL.** |
| 19 | Realtime فقط حيث يلزم | ✅ | suggestions فقط في شاشة المجتمع؛ visits فقط للمدير وبحد 20؛ security_shield صار للمدير فقط؛ profile listener للمسجلين فقط (ضروري). |
| 20 | مراجعة نهائية وترتيب المخاطر | ✅ | هذا الملف. |

---

## 2) أول ما سيتعطل إذا زاد الضغط 100×

### الترتيب من الأخطر إلى الأقل

| الرتبة | المشكلة | لماذا تنفجر عند 100× | التخفيف الحالي / المطلوب |
|---|---|---|---|
| **1** | **قراءات Firestore غير المحدودة** لكل جلسة: `loadModelMetadata()` و`loadAiModels()` تجلبان المجموعة كاملة بعد أول تفاعل، إضافة إلى settings + suggestions + visits | 1000 مستخدم × عدد مستندات metadata = موجة قراءات هائلة → حصة Spark 50k/يوم ثم فاتورة Blaze وحدود المعدل | الترقيم جزئي لـ suggestions/visits فقط. **مطلوب:** ترقيم/تخزين مؤقت/نقل metadata إلى static JSON على CDN أو جلب بيانات الموديل المطلوب فقط. |
| **2** | **حصة/تكلفة DeepSeek AI** وغياب Rate limit لكل مستخدم | 100× أسئلة متزامنة مختلفة تتجاوز حد المزود أو الرصيد؛ الكاش لا يساعد في الأسئلة الجديدة | الكاش + in-flight dedupe + timeout/retry موجودة؛ **مطلوب:** rate limiting/usage cap، ومراقبة الرصيد. |
| **3** | **حزمة main JS كبيرة (~575KB)** | زمن أول تحميل على شبكات الهاتف، الحزم تُقدَّم من CDN لكن التنفيذ أثقل؛ محلياً p95 وصل 4.06s عند 1000 VU | التقسيم موجود جزئياً (lazy screens) لكن حزمة index كبيرة. **مطلوب:** code-splitting أعمق، تحميل المكتبات الثقيلة عند الحاجة. |
| **4** | **حدود Cloudflare Pages Functions** (خطة مجانية) وحدود الطلبات | 100× مستخدمي AI يتجاوزون الحد اليومي/الحدود المجانية | راقب Usage وأضف تنبيهات؛ الخطة المدفوعة عند الحاجة. |
| **5** | **أمان قواعد Firestore** — `model_metadata` يسمح بالكتابة لأي مستخدم مسجّل، وكثير من المجموعات `allow read: if true` | استغلال الكتابة لاستبدال الصور/إساءة استخدام الكتابة والقراءات | **مطلوب:** تقييد الكتابة إلى المشرف/الخادم + validation + App Check. |
| **6** | **Sentry/Functions** | وظائف Cloudflare غير مغطاة بـ Sentry، اعتماد على سجلات Cloudflare | أضف `@sentry/cloudflare` لاحقاً. |
| **7** | **نسخ/تنظيف/ميزانية غير مفعّلة حتى تُضبط الحسابات** | لو لم يُطبَّق الفهرس/الـ rules قد تختفي الأصوات؛ لو لم يُضف الـ Secret لا يعمل الباكاب | نفّذ قائمة التفعيل في القسم 3. |
| **8** | **الاختبارات لا تعمل** | `vitest` و`@testing-library/react` غير موجودين في devDependencies (خطأ قديم) | أضفهما ليعمل `npm test`. |
| **9** | **التحليلات بعد الترقيم** | إحصائيات لوحة المدير (نسب الأجهزة/المصادر) تعتمد على الزيارات المحمّلة فقط (الإجمالي دقيق عبر count) | تحسين لاحق: تجميعات أو Cloud Function. |

> **الخلاصة:** أول نقطة انهيار واقعية تحت 100× هي **قراءات Firestore** بسبب
> `model_metadata`/`ai_models` غير المحدودتين. الاختبار المحلي أثبت أن الحزم
> الثابتة نفسها تبدأ تتلوى (p95 JS 4 ثوانٍ) لكنها لا تُسقط الخادم؛ السقف الحقيقي
> يأتي من الحصص والفواتير وليس من انهيار عملية Node.

---

## 3) قائمة التفعيل المطلوبة من صاحب الحساب

1. **رفع التعديلات إلى GitHub** ثم إعادة نشر Cloudflare Pages (بناء جديد).
2. **Firebase Console**:
   - نشر `firestore.rules` و`firestore.indexes.json` (أو إنشاء فهرس collection-group `votes.userId`).
   - إنشاء سياسة TTL: collection group `visits` → الحقل `expiresAt`.
   - منح حساب الخدمة `firestore-backup@...` الدور `roles/datastore.user`
     (لأجل التنظيف) وصلاحيات الباكاب الموضحة في `BACKUP_RESTORE.md`.
3. **GitHub → Settings → Secrets and variables → Actions**:
   - `FIRESTORE_BACKUP_SA_KEY` (Service Account JSON).
   - `FIRESTORE_BACKUP_BUCKET`.
   - تشغيل `Firestore daily backup` و`Firestore data retention cleanup` يدوياً للتجربة.
4. **GCP Billing**: تشغيل `scripts/setup-gcp-budget.sh` بمبلغ يناسبك (مثلاً 10USD).
5. **Sentry (اختياري)**: ضبط `VITE_SENTRY_DSN` وقت البناء و`SENTRY_DSN` للخادم.
   وإضافة مراقب على `https://dalule.app/api/health` (5 دقائق) كما في `MONITORING.md`.
6. **تجربة استعادة** لأحدث نسخة احتياطية في مشروع Firebase اختباري وفق `BACKUP_RESTORE.md`.
7. **مراقبة رصيد DeepSeek** ومراجعة Cloudflare Usage/Notifications.

## 4) ملفات مرجعية أُضيفت

`FIRESTORE_OPTIMIZATION.md`، `MONITORING.md`، `BACKUP_RESTORE.md`،
`BUDGET_ALERTS.md`، `LOAD_TEST_REPORT.md`، `DATA_RETENTION.md`، هذا الملف.

## 5) ملاحظات تحقق

- `npm run build` ينجح؛ `npx tsc --noEmit` لا يعرض أخطاء جديدة (فقط نقص vitest القديم).
- تم اختبار `/api/health` محلياً فعلياً (200 degraded لأن مفتاح AI المحلي غير مضبوط؛ Firestore ok).
- تم اختبار منطق Retry/Timeout بمحاكاة fetch.
- اختبار الحمل 1000 VU تم محلياً (loopback) ونتائجه في `LOAD_TEST_REPORT.md`.
- لم تُختبر عمليات Google Cloud (الباكاب/الميزانية/TTL) لعدم توفر gcloud وصلاحيات الحساب.
