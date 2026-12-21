# حدود الإنفاق وتنبيهات الفاتورة — LCD DALULE

## 0) المنصات الفعلية (تحقّقنا من المستودع)

هذا المستودع **لا يستخدم Vercel ولا Supabase**: لا توجد `vercel.json` ولا
حزم/إعدادات Supabase. البنية الفعلية هي:

| الطبقة | المنصة | كيف تُحاسب |
|---|---|---|
| الموقع الثابت + API | **Cloudflare Pages + Pages Functions** | خطة Pages/الحدود المجانية أو Workers Paid |
| قاعدة البيانات + Auth | **Firebase / Google Cloud Firestore** | حصة Spark ثم فاتورة Blaze (Google Cloud Billing) |
| الذكاء الاصطناعي | **DeepSeek API** | رصيد منفصل على platform.deepseek.com |
| الخادم الاختياري | **Express / Cloud Run** | Google Cloud Billing |
| النسخ الاحتياطي | **Google Cloud Storage** | Google Cloud Billing (صغير) |

لذلك أعددنا الحماية للفواتير على المنصات الفعلية، مع ملاحظات Vercel/Supabase
في النهاية إن استُخدما مستقبلاً. **لم أستطع تنفيذ التغييرات داخل حساباتك**
(لا أملك صلاحيات Google Cloud/Cloudflare)، لذلك السكربتات والدليل جاهزان للتشغيل.

---

## 1) Google Cloud / Firestore — تنبيه الميزانية الشهرية

أضفت [setup-gcp-budget.sh](<C:\Users\Admin\Desktop\cloude ai\lcd-dalule\scripts\setup-gcp-budget.sh>) ينشئ ميزانية شهرية لمشروع
`gen-lang-client-0330270789` مع تنبيه عند **50% و90% و100%** من المبلغ.

```bash
# من Cloud Shell أو جهاز عليه gcloud بعد gcloud auth login
gcloud billing accounts list
export BILLING_ACCOUNT="XXXXXX-XXXXXX-XXXXXX"
export BUDGET_AMOUNT="10USD"      # عدّل المبلغ حسب ميزانيتك
bash scripts/setup-gcp-budget.sh
```

للتحقق أو التعديل لاحقاً:

```bash
gcloud billing budgets list --billing-account="$BILLING_ACCOUNT"
```

### من Google Cloud Console (بدون أوامر)

1. **Billing → Budgets & alerts → Create budget**.
2. Scope: **Projects → `gen-lang-client-0330270789`**.
3. Amount: حد شهري (مثلاً 10$).
4. Thresholds: أضف 50%، 90%， 100% (Actual spend) — وفعّل بريدك.
5. احفظ. التنبيهات تذهب افتراضياً إلى **Billing Account Admins/Users**؛ تحقق من
   أن بريدك موجود هناك أو أضف مستلمين من Console.

> ⚠️ **ميزانية Google Cloud للتنبيه فقط، وليست سقفاً صارماً**: قد يتجاوز الإنفاق
> المبلغ قبل أن يمنعك شيء. الحماية الحقيقية = تنبيه + الحدود التالية.

### حماية إضافية للمكوّنات

- **Cloud Storage (الباكاب)**: طبّق `scripts/gcs-backup-lifecycle.json` (حذف بعد
  30 يوماً) لتجنب تكدّس التكلفة.
- **Cloud Run (إن استخدمت server.ts هناك)**: ضع حداً أقصى للـ instances:
  `gcloud run services update <SERVICE> --max-instances=2 --region=<REGION>`.
- **Firestore**: طبّق pagination (تم لـ suggestions/visits)، لكن `model_metadata`
  و`ai_models` ما زالت تُقرأ كاملة لكل مستخدم — يجب تقليصها لأنها أكبر مصدر تكلفة.
  خطط Blaze تنبّه عند الاقتراب من الحصص، لكن الفاتورة لا تُوقف نفسها.
- **Firebase App Check** (اختياري لكن مهم): وفّر نقطة نهاية reCAPTCHA وقدّم
  `recaptchaSiteKey` الموجود في `firebase-applet-config.json` وأنشئ مفتاح reCAPTCHA v3
  ثم اربطه بـ Firestore/Auth من Firebase Console، وفعّل "Enforce". بدون App Check
  يمكن لأي شخص استدعاء Firestore مباشرة بحساب صالح أو قواعد قراءة عامة.
- **إيقاف طارئ للـ AI**: من Cloudflare Pages → Environment variables احذف
  `DEEPSEEK_API_KEY` ثم أعد النشر — ستفشل ميزة AI فقط ويظل باقي التطبيق يعمل.

---

## 2) DeepSeek API — رصيد منفصل

استهلاك الذكاء الاصطناعي **ليس ضمن فاتورة Google Cloud**. راقب رصيدك في
`platform.deepseek.com` → **Usage / Billing**.

- لا تضع مصروفاً كبيراً مقدماً؛ اشترِ رصيداً صغيراً وجدّده.
- الكاش (تم تنفيذه) يقلل الاستدعاءات المتكررة، لكن ليس بديلاً عن rate limiting لكل
  مستخدم. إن ارتفع الاستهلاك: احذف مفتاح DeepSeek مؤقتاً كما في الأعلى.
- توكن Hugging Face ليس له علاقة هنا.

---

## 3) Cloudflare Pages / Functions — فحص الحدود

- **Static assets** على Cloudflare Pages: خدمة CDN واسعة التسامح.
- **Pages Functions** (API): الخطة المجانية لها حد طلبات يومي؛ راجع
  Cloudflare Dashboard → **Workers & Pages → Usage** وافتح **Notifications**
  لتفعيل تنبيهات الاستخدام/الفاتورة على بريدك.
- إن كنت على **Workers Paid** فحدّد Usage Alerts/Tenant Spend? من إعدادات الحساب
  → Billing/Notifications؛ راجع اللوحة لأن تفاصيل الخطط تتغير.
- راقب استهلاك الذكاء الاصطناعي/طلبات API قبل أيار (monitor) عبر لوحة Cloudflare
  Analytics + `/api/health`.

---

## 4) Vercel و Supabase (غير مستخدمين حالياً — للاستخدام المستقبلي)

إذا نقلت التطبيق إليهما لاحقاً:

- **Vercel**: Team Settings → **Billing → Spend Management** (أو Usage):
  فعّل **Spend Limit**/تنبيهات الاستخدام وحدّد حداً شهرياً سيكون سبباً لإيقاف
  المشروع عند بلوغه إذا كان الخطة تسمح.
- **Supabase**: Organization → **Billing → Usage / Spending**:
  فعّل **Spend Cap** (حد الإنفاق) وحدّث حدّ Usage Alerts.
- ملاحظة: كلا المنصتين قد تتطلب خطة مدفوعة لميزات الحد الصارم؛ راجع الوثائق وقتها.

---

## الخلاصة العملية

1. شغّل `setup-gcp-budget.sh` (أو أنشئ الميزانية من Console) بمبلغ يناسبك.
2. فعّل تنبيهات البريد من Cloudflare وراقب DeepSeek/الفاتورة أسبوعياً.
3. عالج القراءات غير المحدودة في `model_metadata`/`ai_models` — هي أول بند سيكبر.
4. الميزانية = إنذار مبكر، وليست قفلاً. القفل الحقيقي هو تقليل القراءات +
   App Check + إمكانية إزالة مفتاح AI + lifecycle للـ Bucket.

مراجع Google Cloud: [gcloud billing budgets create](https://docs.cloud.google.com/sdk/gcloud/reference/billing/budgets/create)
و[إنشاء ميزانية وتنبيه](https://docs.cloud.google.com/billing/docs/how-to/budgets).
