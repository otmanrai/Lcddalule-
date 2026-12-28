# حذف البيانات المؤقتة والقديمة تلقائياً

## ما يُحذف تلقائياً؟

| البيانات | الآلية | المدة |
|---|---|---|
| مستندات `visits` (سجل الزيارات/الجلسات) | (1) حقل `expiresAt` + Firestore TTL، (2) مهمة التنظيف اليومية | 30 يوماً من آخر نشاط |
| كاش ردود AI في الخادم (Express) | TTL داخلي في الذاكرة | ساعتان |
| كاش ردود AI في Cloudflare Functions | TTL داخلي في الـ isolate | ساعتان |
| كاش ردود AI في المتصفح | TTL في الذاكرة | ساعتان (يُمسح بإغلاق الصفحة) |
| مستندات `visits` القديمة قبل الإضافة | Backfill + حذف عبر مهمة التنظيف | أول تشغيل |
| تقارير اختبار الحمل `load-test-*.json` | مستثناة من Git، غير منشورة | — |

لا نحذف إعدادات المستخدم المحلية (`app_theme`, `app_language`, `guest_mode`,
`lcd_dalule_search_tracker`) لأنها تفضيلات يحتاجها التطبيق؛ يمكن للمستخدم مسح
بيانات الموقع من المتصفح يدوياً. سجلات منصة Cloudflare/Sentry لها سياسة احتفاظ
تديرها المنصة نفسها.

## 1) إضافة `expiresAt` من التطبيق (تم)

في `src/lib/cloud.ts`:
- `createVisit` يُضيف `expiresAt: Timestamp.fromMillis(now + 30 days)`.
- `updateVisit` يمدّد `expiresAt` مع كل نشاط (sliding expiry).
- الحقل من نوع Firestore **Timestamp** — شرط عمل Firestore TTL.

## 2) فعّل سياسة TTL في Firestore (خطوة إعداد لمرة واحدة)

### من Google Cloud Console (مضمون)
1. Firebase Console → مشروع `gen-lang-client-0330270789` → **Firestore Database**.
2. تبويب **TTL** → **Create policy**.
3. Collection group: `visits` — Timestamp field: `expiresAt` → Create.
4. انتظر حتى تصبح الحالة **Active**.

### أو gcloud CLI
راجع [وثيقة TTL الرسمية](https://cloud.google.com/firestore/native/docs/ttl) ولاحظ
اسم الحقل `expiresAt` ونطاق `COLLECTION_GROUP` لأننا نستخدم collection group أحياناً:
```bash
gcloud firestore fields ttls update expiresAt \
  --collection-group=visits \
  --enable-ttl \
  --project=gen-lang-client-0330270789 \
  --database='ai-studio-lcddalule-ad1150f5-bc35-4966-aae5-049c724e3347'
```
(إن اختلفت الصيغة في إصدار gcloud لديك استخدم Console.)

> TTL في Firestore لا يحذف في نفس اللحظة — قد يتأخر حتى نحو 24 ساعة بعد
> `expiresAt`؛ هذا طبيعي.

## 3) مهمة التنظيف اليومية (GitHub Actions)

الملف: `.github/workflows/firestore-cleanup.yml`
- يومياً **03:00 UTC** (بعد النسخة الاحتياطية) + تشغيل يدوي.
- يشغّل `scripts/cleanup-old-data.mjs` الذي:
  1. يحذف مستندات `visits` التي `lastActive < now - 30d` على دفعات (حتى 400).
  2. يمرّ على المستندات القديمة التي لا تملك `expiresAt` ويضيف التوقيت لها
     (أو يحذفها إن كانت منتهية) حتى يعمل TTL معها مستقبلاً.
- يعيد استخدام `secrets.FIRESTORE_BACKUP_SA_KEY` نفسه.

### الصلاحية المطلوبة (مرة واحدة)
حساب الخدمة `firestore-backup@gen-lang-client-0330270789.iam.gserviceaccount.com`
يحتاج إلى صلاحية قراءة/كتابة/حذف مستندات Firestore:

```bash
gcloud projects add-iam-policy-binding gen-lang-client-0330270789 \
  --member="serviceAccount:firestore-backup@gen-lang-client-0330270789.iam.gserviceaccount.com" \
  --role="roles/datastore.user"
```

### تجربة آمنة قبل التشغيل الفعلي

```bash
# بعد تنزيل مفتاح الخدمة مؤقتاً:
export GOOGLE_APPLICATION_CREDENTIALS="firestore-backup-key.json"
node scripts/cleanup-old-data.mjs --dry-run   # يعرض العدد فقط دون أي تعديل
node scripts/cleanup-old-data.mjs             # التطبيق
```
أو من GitHub → **Actions → Firestore data retention cleanup → Run workflow**.
النتيجة تظهر في سجل التشغيل (عدد المحذوف/المحدّث).

## 4) المتغيرات القابلة للتعديل

- `VISIT_RETENTION_DAYS` في `.github/workflows/firestore-cleanup.yml` (افتراضي 30).
- `VISIT_RETENTION_DAYS` عند تشغيل السكربت محلياً.
- `VISIT_RETENTION_DAYS` في `src/lib/cloud.ts` (لتغيير مدة TTL للحقول الجديدة).

اجعل القيمتين متساويتين حتى يتفق TTL مع التنظيف.

## 5) التحقق

- افتح `visits` في Firestore Console: أي زيارة جديدة يجب أن تحتوي `expiresAt`
  بنوع Timestamp.
- بعد تشغيل الترقيم ستظهر في السجل: عدد القديم المحذوف وعدد `expiresAt` المضاف.
- إن فشل الـ workflow برسالة `PERMISSION_DENIED`: أضف `roles/datastore.user` للـ
  Service Account كما أعلاه.

### استكشاف الأخطاء

- إن ظهر `Cannot find module '@google-cloud/firestore'`: لا تستخدم
  `--omit=optional` مع `npm ci` في مهمة التنظيف، لأن `firebase-admin` يعتمد على
  هذه الحزمة كـ optional dependency. الـ workflow الحالي يثبّتها بشكل صحيح.
- إن ظهر `Set FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS`:
  فهذا يعني أن السر `FIRESTORE_BACKUP_SA_KEY` غير مضبوط في GitHub. اتبع خطوات
  الإعداد في [BACKUP_RESTORE.md](BACKUP_RESTORE.md) (Bucket + Service Account +
  السر والمتغير).
