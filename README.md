# جعبه لایتنر

اپلیکیشن فلش‌کارت با روش جعبه لایتنر (React + TypeScript، کاملاً سمت کاربر، ذخیره در LocalStorage).

## اجرا

```
pnpm install
pnpm dev
pnpm test
pnpm build   # typecheck + build
```

## قابلیت‌ها

مجموعه‌ها و فلش‌کارت‌ها، کارت جای خالی، منطق لایتنر و حالت آزمایشی (دقیقه)، جلسه مطالعه با ادامه بعد از بارگذاری، حالت زمان‌دار، جست‌وجو و فیلتر، ذخیره در LocalStorage با داده خراب، ورود و خروج JSON، Undo/Redo و آزمون نوشتاری.

جزئیات هر قابلیت و معیار «تمام» در `PRD.md` و قواعد کار با ایجنت در `AGENTS.md` آمده است.

## ساختار

- `src/types.ts` — نوع‌ها
- `src/logic/` — منطق خالص (لایتنر، جلسه، اعتبارسنجی)، مستقل از React
- `src/schema.ts` — نگهبان‌های نوع و خواندن اعتبارسنجی‌شده
- `src/storage.ts` — خواندن/نوشتن LocalStorage با اعتبارسنجی
- `src/state/` — reducer و context
- `src/pages/`، `src/components/` — رابط کاربری
