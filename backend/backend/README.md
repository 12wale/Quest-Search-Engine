# Quest Search Engine - Backend (FastAPI)

## طريقة التشغيل (How to Run)

1. افتح التيرمينال جوه فولدر `backend`.
2. ثبّت المكتبات المطلوبة:
   ```bash
   pip install -r requirements.txt
   ```
3. شغّل السيرفر:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

## الربط مع الـ Frontend
في فولدر الفرونت إند، ضيف السطر ده جوه ملف `.env`:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```
