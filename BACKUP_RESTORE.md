# النسخ الاحتياطي اليومي لـ Firestore + دليل تجربة الاستعادة

تمت إضافة نسخ احتياطي يومي مجدول عبر GitHub Actions:

- الملف: `.github/workflows/firestore-backup.yml`
- الموعد: **يومياً 02:00 UTC** (03:00 بتوقيت المغرب شتاءً).
- المشروع: `gen-lang-client-0330270789`
- قاعدة البيانات: `ai-studio-lcddalule-ad1150f5-bc35-4966-aae5-049c724e3347`
- الوجهة: `gs://<BUCKET>/firestore/<UTC-timestamp>/` (تصدير كامل لـ Firestore).
- تاريخ الاحتفاظ: **30 يوماً** ثم تُحذف تلقائياً عبر Cloud Storage lifecycle.

> ⚠️ الملف جاهز، لكن النسخ اليومي **لن يعمل** حتى تُنفّذ خطوات الإعداد مرة واحدة أدناه
> (إنشاء Bucket + Service Account + إضافة السرّ في GitHub).

---

## أ) إعداد لمرة واحدة

نفّذ هذه الأوامر من Cloud Shell أو جهاز عليه `gcloud` (استبدل `PROJECT_ID` و`BUCKET` و`LOCATION`):

```bash
PROJECT_ID="gen-lang-client-0330270789"
BUCKET="lcd-dalule-firestore-backups"   # يجب أن يكون فريداً عالمياً
SA="firestore-backup@${PROJECT_ID}.iam.gserviceaccount.com"
```

### 1. أنشئ Bucket في نفس منطقة Firestore

```bash
# اعرف منطقة قاعدة البيانات أولاً:
gcloud firestore databases describe \
  --database='ai-studio-lcddalule-ad1150f5-bc35-4966-aae5-049c724e3347' \
  --project="$PROJECT_ID" --format='value(locationId)'

# أنشئ الـ Bucket في نفس المنطقة (استبدل LOCATION):
gcloud storage buckets create "gs://${BUCKET}" \
  --location=LOCATION --uniform-bucket-level-access --project="$PROJECT_ID"
```

### 2. أنشئ Service Account للنسخ الاحتياطي وامنحه الصلاحيات

```bash
gcloud iam service-accounts create firestore-backup \
  --display-name="Firestore daily backup" --project="$PROJECT_ID"

# صلاحية التصدير/الاستيراد (datastore.importExportAdmin):
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${SA}" --role="roles/datastore.importExportAdmin"

# صلاحية الكتابة في الـ Bucket فقط:
gcloud storage buckets add-iam-policy-binding "gs://${BUCKET}" \
  --member="serviceAccount:${SA}" --role="roles/storage.objectAdmin"

# مفتاح الخدمة (سيبقى في GitHub Secrets فقط):
gcloud iam service-accounts keys create firestore-backup-key.json \
  --iam-account="$SA" --project="$PROJECT_ID"
```

إذا ظهر خطأ `storage.objects.create` أثناء التصدير، امنح وكيل Firestore صلاحية على الـ Bucket:

```bash
gcloud storage buckets add-iam-policy-binding "gs://${BUCKET}" \
  --member="serviceAccount:service-$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')@gcp-sa-firestore.iam.gserviceaccount.com" \
  --role="roles/storage.admin"
```

### 3. أضف الإعدادات إلى GitHub

اذهب إلى مستودع GitHub → **Settings → Secrets and variables → Actions**:

| النوع | الاسم | القيمة |
|---|---|---|
| Secret | `FIRESTORE_BACKUP_SA_KEY` | محتوى ملف `firestore-backup-key.json` كاملاً |
| Variable | `FIRESTORE_BACKUP_BUCKET` | اسم الـ Bucket فقط (بدون `gs://`) |
| Variable (اختياري) | `FIRESTORE_PROJECT_ID` | افتراضه `gen-lang-client-0330270789` |
| Variable (اختياري) | `FIRESTORE_DATABASE_ID` | افتراضه معرّف قاعدة البيانات أعلاه |

أو عبر GitHub CLI:

```bash
gh secret set FIRESTORE_BACKUP_SA_KEY < firestore-backup-key.json
gh variable set FIRESTORE_BACKUP_BUCKET --body "lcd-dalule-firestore-backups"
```

ثم **احذف ملف المفتاح المحلي فوراً**:

```bash
rm firestore-backup-key.json
```

(يمكن استبدال المفتاح لاحقاً بـ Workload Identity Federation لتجنب تخزين مفاتيح طويلة الأمد.)

### 4. فعّل حذف النسخ الأقدم من 30 يوماً

```bash
gcloud storage buckets update "gs://${BUCKET}" \
  --lifecycle-file=scripts/gcs-backup-lifecycle.json
```

هذه القاعدة تحذف فقط الكائنات التي تبدأ بـ `firestore/` وعمرها أكبر من 30 يوماً.

### 5. شغّل النسخة الأولى يدوياً

من GitHub → **Actions → Firestore daily backup → Run workflow**. بعد نجاحها:

```bash
gcloud storage ls "gs://${BUCKET}/firestore/"
```

يجب أن ترى مجلداً باسم مثل `20261222T020000Z/`. بعد ذلك ستعمل تلقائياً كل يوم.

> ملاحظة: التصدير يحتاج خطة Blaze (قد تُحتسب تكلفة قراءات Firestore صغيرة جداً وعملية كتابة في GCS).
> Firestore export لا يشمل حسابات Firebase Authentication ولا ملفات Firebase Storage؛ هو يغطي
> مستندات Firestore فقط (users, suggestions + votes, visits, model_metadata, settings, ai_models).

---

## ب) كيف تجرّب استعادة نسخة (Restore Drill)

**لا تجرّب الاستعادة على مشروع الإنتاج.** استعمل مشروع Firebase اختبارياً منفصلاً:

1. أنشئ مشروع Firebase جديداً (مثلاً `lcd-dalule-restore-test`) وفعّل فيه **Firestore Native Mode**
   في **نفس منطقة** قاعدة الإنتاج.
2. بدّل gcloud إلى المشروع الاختباري (تحتاج حساب Google لديك، وليس مفتاح النسخ بالضرورة):

   ```bash
   gcloud config set project lcd-dalule-restore-test
   gcloud auth login
   ```
3. اختر أحدث نسخة:

   ```bash
   gcloud storage ls "gs://${BUCKET}/firestore/" | sort | tail -n 1
   # مثال: gs://.../firestore/20261222T020000Z/
   ```
4. استورد النسخة إلى قاعدة الاختبار (استخدم `--database` إن كانت قاعدتك مخصصة):

   ```bash
   gcloud firestore import gs://BUCKET/firestore/20261222T020000Z \
     --project=lcd-dalule-restore-test \
     --database='(default)' \
     --quiet
   ```

   > إن لم تكن قاعدة الاختبار جاهزة، أنشئها أولاً من Firebase Console (Add database → Native mode).
5. **تحقق من النتيجة:**
   - افتح Firebase Console → مشروع الاختبار → Firestore Database.
   - يجب أن ترى المجموعات: `settings` (app_branding / google_ads)، `users`،
     `suggestions`، `visits`، `model_metadata`، `ai_models`.
   - افتح `suggestions` وتأكد من وجود عناصر، وتحت أحدها مجموعة `votes` الفرعية.
   - افتح `settings/app_branding` وتأكد من وجود الحقول.
6. احذف مشروع الاختبار بعد الانتهاء لتجنب التكلفة.

> إن ظهرت رسالة عن صلاحية الوصول، سجّل الدخول بحساب يملك صلاحية
> `roles/datastore.importExportAdmin` على مشروع الاختبار + صلاحية قراءة الـ Bucket.

### الاستعادة الحقيقية عند الحاجة (بحذر)

```bash
gcloud firestore import gs://BUCKET/firestore/20261222T020000Z \
  --project=gen-lang-client-0330270789 \
  --database='ai-studio-lcddalule-ad1150f5-bc35-4966-aae5-049c724e3347'
```

قبل الاستعادة الحقيقية:

- أوقف الكتابة على التطبيق قدر الإمكان (لتفادي تعارض البيانات).
- الاستيراد **ليس ذرياً**: قد يستغرق وقتاً، ويستبدل المستندات التي لها نفس المعرّف،
  ولا يحذف تلقائياً مستندات أُنشئت بعد تاريخ النسخة.
- بعد الاستعادة تحقق من `settings/app_branding` و`settings/google_ads` وسجّل الدخول
  واختبر الصفحات الرئيسية، ثم دوّن ما حدث.

---

## ج) المراقبة والنسخ اليدوي

- جدول التشغيل: GitHub Actions → workflow `Firestore daily backup`. كل تشغيل يكتب في
  `GITHUB_STEP_SUMMARY` مسار الباكاب.
- عند فشل التشغيل يصلك إشعار GitHub بالبريد (إن كانت الإشعارات مفعلة).
- نسخة يدوية سريعة من جهازك (بعد `gcloud auth login`):

  ```bash
  PREFIX="gs://${BUCKET}/firestore/$(date -u +%Y%m%dT%H%M%SZ)"
  gcloud firestore export "$PREFIX" \
    --project=gen-lang-client-0330270789 \
    --database='ai-studio-lcddalule-ad1150f5-bc35-4966-aae5-049c724e3347'
  ```
