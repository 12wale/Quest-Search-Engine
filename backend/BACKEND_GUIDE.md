# دليل وشرح الـ Backend — مشروع Quest

هذا الملف يشرح بالتفصيل بنية مجلد `backend/`، ووظيفة كل ملف ودالة فيه، وكيفية تدفق البيانات من قراءة المستندات وحتى إرجاع نتائج البحث للواجهة الأمامية.

---

## 1. هيكل المجلدات والملفات

```text
backend/
├── corpus/                 # مجلد المستندات النصية (15 ملف من doc01.txt إلى doc15.txt)
├── core/                   # منطق استرجاع المعلومات (Information Retrieval Core)
│   ├── __init__.py         # تعريف حزمة core
│   ├── preprocessing.py    # تنظيف النصوص، التقطيع، حذف Stop-words، والـ Stemming
│   ├── indexing.py         # تحميل المستندات وبناء الفهارس (Inverted & Positional)
│   ├── retrieval.py        # خوارزميات البحث المنطقي (Boolean) وبحث العبارات (Phrase)
│   └── soundex.py          # خوارزمية Soundex والبحث الصوتي
├── main.py                 # نقطة تشغيل FastAPI وتعريف نقاط النهاية (API Endpoints)
├── requirements.txt        # مكتبات بايثون المطلوبة (fastapi, uvicorn, nltk, pydantic)
└── BACKEND_GUIDE.md        # هذا الدليل
```

---

## 2. شرح كل ملف ووظيفته

### أ. ملف `core/preprocessing.py` (تجهيز ومعالجة النصوص)
هذا الملف مسؤول عن توحيد شكل النصوص سواء القادمة من المستندات أثناء الفهرسة أو من استعلام المستخدم أثناء البحث:

* **`STOP_WORDS`**: مجموعة (`set`) تحتوي على الكلمات الشائعة قليلة الأهمية الدلالية مثل (`a`, `an`, `and`, `the`, `is`, `in`, `of`...).
* **`tokenize(text)`**: تستخدم التعبير النمطي `r"[a-zA-Z0-9]+"` لتحويل النص إلى حروف صغيرة (`lowercase`) وتقطيعه إلى كلمات/أرقام بدون علامات ترقيم.
* **`stem_word(word)`**: تستخدم `PorterStemmer` من مكتبة `nltk` لإرجاع الكلمة إلى جذرها (مثلاً: `retrieving` و `retrieved` $\leftarrow$ `retriev`).
* **`preprocess_tokens(text)`**: تجمع بين الخطوات السابقة: تقطّع النص، وتحذف `STOP_WORDS`، وتطبّق `stem_word` على كل كلمة متبقية.
* **`extract_snippet(text, keywords, max_len=240)`**: تقتطع مقتطفاً قصيراً (حتى 240 حرفاً) من المستند متمركزاً حول أول كلمة مطابقة في `keywords` مع إضافة `...` في البداية أو النهاية عند الاقتطاع، حتى تظهر النتائج بشكل واضح ومرتب في الواجهة.

---

### ب. ملف `core/indexing.py` (تحميل المستندات وبناء الفهارس)
مسؤول عن قراءة ملفات النصوص وبناء الفهارس الثلاثة وتخزينها في الذاكرة:

* **`DEFAULT_CORPUS`**: قاموس احتياطي مكون من 4 مستندات (`D1` إلى `D4`) يُستخدم فقط إذا كان مجلد `corpus/` فارغاً أو غير موجود.
* **`load_corpus(corpus_dir)`**: يقرأ جميع ملفات `*.txt` غير الفارغة داخل `backend/corpus/` مرتبة بالاسم، ويرجع قاموساً بصيغة `{اسم_الملف: نص_المستند}`.
* **كلاس `IndexStore`**:
  * يحتوي على 4 خصائص رئيسية:
    1. `documents`: المستندات المحمّلة.
    2. `inverted_index`: الفهرس المعكوس (`{term: [doc_ids]}`).
    3. `positional_index`: الفهرس الموضعي (`{term: {doc_id: [positions]}}`).
    4. `soundex_index`: الفهرس الصوتي (`{soundex_code: [words]}`).
    5. `is_built`: علامة منطقية توضح هل تم بناء الفهارس أم لا.
  * **دالة `build(corpus)`**:
    * تمر على كل مستند وتقطّع كلماته مع الاحتفاظ برقم الموضع الأصلي `pos` (`enumerate(tokenize(text))`) **قبل** حذف `STOP_WORDS` (وهذا مهم جداً لحساب المسافات الصحيحة في بحث العبارات).
    * تتجاهل الكلمات الموجودة في `STOP_WORDS`.
    * تحسب جذر الكلمة (`stem_word`) وتضيف `doc_id` إلى `inverted_index` وتضيف رقم الموضع `pos` إلى `positional_index`.
    * تستدعي `build_soundex_index(corpus)` لبناء `soundex_index`.

---

### ج. ملف `core/retrieval.py` (خوارزميات البحث: Boolean و Phrase)

1. **`search_boolean(query, documents, inverted_index)`**:
   * تدعم المعاملات المنطقية `AND` و `OR` و `NOT` (سواء كُتبت بحروف كبيرة أو صغيرة).
   * تقوم بتمرير كل كلمة ليست معاملاً منطقياً ولا من `STOP_WORDS` على `stem_word`، ثم تجلب قائمة المستندات الخاصة بها من `inverted_index`.
   * عند وجود `NOT`، تحسب الفرق من جميع مستندات المجموعة (`all_docs - docs`).
   * تدمج القوائم باستخدام دالة **`_combine_sets(current, incoming, operator)`** (تقاطع `&` عند `AND`، واتحاد `|` عند `OR`).
   * ترجع `steps` (الاستعلام الأصلي، الجذور، سجل العمليات `operation_trace`، والقوائم المسترجعة) و `results` (معرف المستند والمقتطف).

2. **`search_phrase(query, documents, positional_index)`**:
   * تزيل علامات التنصيص `"` و `'` وتقطّع العبارة مع الاحتفاظ بموقع كل كلمة غير شائعة `(idx, stem_word(tok))`.
   * تحدد المستندات المرشحة (`candidate_docs`) التي تحتوي على جميع كلمات العبارة عبر تقاطع مفاتيح `positional_index`.
   * تستدعي **`_phrase_matches_doc(indexed_terms, positional_index, doc_id)`** للتحقق من وجود الكلمات متتابعة بنفس الفارق الموضعي (`start_pos + (offset - first_offset)`).

---

### د. ملف `core/soundex.py` (الخوارزمية الصوتية Soundex)
تساعد في العثور على الكلمات المتشابهة في النطق حتى مع اختلاف الإملاء (مثل `Smith` و `Smyth`):

* **`_SOUNDEX_MAP`**: جدول تحويل الحروف الساكنة إلى أرقام من `1` إلى `6` حسب قواعد Soundex القياسية.
* **`soundex_code(word)`**:
  * تنظف الكلمة وتحتفظ بأول حرف كحرف كبير.
  * تتجاهل `H` و `W`، وتحوّل الحروف الساكنة إلى أرقام مع دمج الأرقام المتكررة المتتالية، بينما تفصل حروف العلة (`A, E, I, O, U, Y`) بين السواكن المتشابهة.
  * تُرجع كوداً من 4 خانات (حرف + 3 أرقام، مع تعبئة النقص بأصفار `ljust(4, "0")`).
* **`build_soundex_index(documents)`**: تبني فهرساً يربط كل كود Soundex بقائمة الكلمات الفريدة (من غير `STOP_WORDS`) التي لها نفس الكود.
* **`search_soundex(query, documents, inverted_index, soundex_index)`**: تحسب كود Soundex لكلمات الاستعلام، وتجلب الكلمات المطابقة من `soundex_index`، ثم تبحث عن جذورها في `inverted_index` وترجع المستندات والمقتطفات.

---

### هـ. ملف `main.py` (خادم الـ API عبر FastAPI)
يمثل نقطة الاتصال بين الواجهة الأمامية (React) ومنطق البحث في `core/`:

* إعداد تطبيق `FastAPI` وتفعيل `CORSMiddleware` للسماح للواجهة الأمامية بالاتصال به.
* تعريف نماذج البيانات باستخدام `Pydantic`:
  * `BuildIndexRequest`: يستقبل `documents` اختيارياً.
  * `SearchRequest`: يستقبل `query` و `model` (الافتراضي `"boolean"`).
* إنشاء كائن `store = IndexStore()` وبناء الفهارس تلقائياً فور تشغيل السيرفر عبر `load_corpus(CORPUS_DIR)`.
* **نقاط النهاية (Endpoints):**
  1. **`POST /api/build-index`**: يعيد تحميل المستندات وبناء الفهارس، ويرجع `status` و `total_documents` و `unique_terms`.
  2. **`GET /api/indexes`**: يرجع الفهارس الثلاثة كاملة (`inverted_index`, `positional_index`, `soundex_index`) لعرضها في صفحة `Index Inspector`.
  3. **`POST /api/search`**: يوجّه الاستعلام حسب `payload.model` (`"boolean"` أو `"phrase"` أو `"soundex"`)، ويرجع خطأ `400` إذا كان النموذج غير مدعوم.

---

## 3. تشغيل الـ Backend

من داخل مجلد المشروع الرئيسي (`Quest/`):
```bash
npm run dev:backend
```
أو مباشرة من داخل مجلد `backend/`:
```bash
venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```
بعد التشغيل، يمكنك تجربة التوثيق التفاعلي للـ API من المتصفح عبر:
`http://127.0.0.1:8000/docs`
