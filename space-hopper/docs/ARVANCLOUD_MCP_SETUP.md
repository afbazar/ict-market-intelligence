# راهنمای اتصال عامل هوش مصنوعی به ArvanCloud

این سند برای پروژه Space Hopper است. دو اتصال را با هم اشتباه نگیرید:

1. **MCP مدیریت زیرساخت**: به ابزار هوش مصنوعیِ توسعه‌دهنده اجازه می‌دهد منابع حساب ArvanCloud را مدیریت کند.
2. **اتصال runtime بازی**: سرور بازی برای استفاده از DBaaS، AIaaS یا Edge باید جداگانه با API/SDK و متغیرهای محیطی خودش پیاده‌سازی شود. نصب MCP به‌تنهایی این قابلیت‌ها را به بازی اضافه نمی‌کند.

## اطلاعات پروژه

- GitHub repository: `afbazar/ict-market-intelligence`
- Branch: `feature/space-hopper`
- Project root: `space-hopper/`
- ArvanCloud hosted MCP: `https://mcp.arvancloud.ir`

## پیش‌نیاز احراز هویت

در پنل ArvanCloud یک Machine User بسازید و فقط مجوزهای لازم را به آن بدهید. برای مرحله نخست، مجوزهای خواندن/مشاهده را ترجیح دهید. کلید Machine User را در Git، فایل‌های tracked، کد مرورگر یا logها قرار ندهید.

نام متغیر محیطی پیشنهادی در محیط محلی عامل:
`ARVANCLOUD_API_KEY`

قالب هدر رسمی:
`Arvancloud-Api-Key: apikey <MACHINE-USER-UUID>`

## ثبت MCP در کلاینت عامل

MCP در تنظیمات محلی کلاینت هوش مصنوعی ثبت می‌شود، نه در GitHub Actions و نه در کد مرورگر بازی. برای Cursor یا GitHub Copilot، فایل محلی زیر را با حفظ تنظیمات موجود ویرایش کنید:

- Cursor: `.cursor/mcp.json`
- VS Code / GitHub Copilot: `.vscode/mcp.json`

نمونه امن (جایگزین‌کردن placeholder فقط در فایل محلی؛ این نمونه را با کلید واقعی commit نکنید):

```json
{
  "mcpServers": {
    "arvancloud": {
      "url": "https://mcp.arvancloud.ir",
      "headers": {
        "Arvancloud-Api-Key": "apikey <MACHINE-USER-UUID>"
      }
    }
  }
}
```

پس از تنظیم، کلاینت را reload/restart کنید و ابتدا فقط عملیات read-only مانند فهرست‌کردن منابع و مشاهده وضعیت را آزمایش کنید. نام toolsetها را از راهنمای رسمی MCP بررسی کنید؛ تا زمان تأیید نام bundleها، هدر `X-Mcp-Toolsets` را اضافه نکنید.

## نصب مهارت‌های رسمی

منبع مهارت‌های رسمی:
`https://git.arvancloud.ir/arvancloud/skills.git`

دستور رسمی برای کلاینت‌های پشتیبانی‌شده از Agent Skills:

```bash
npx -y skills add https://git.arvancloud.ir/arvancloud/skills.git --skill '*' --yes --global
```

این فرمان باید در محیطی اجرا شود که خود کلاینت عامل روی آن نصب است؛ GitHub repository به‌تنهایی محل اجرای آن نیست.

## AIaaS و محصولات هوش مصنوعی آروان

در صورت استفاده از AI Canvas یا Hola، MCPهای اختصاصی و توکن جداگانه دارند. توکن Machine User را به‌جای توکن این محصولات استفاده نکنید. فقط در صورت نیاز واقعی محصول، طبق مستندات رسمی همان سرویس پیکربندی کنید.

## مراحل بعد از اتصال

1. بررسی اتصال MCP و احراز هویت.
2. فهرست‌کردن سرویس‌ها با دسترسی read-only.
3. بررسی وجود/وضعیت منابع Edge و DBaaS و دسترسی AIaaS.
4. طراحی جداگانه اتصال runtime سرور بازی به سرویس‌های انتخاب‌شده.
5. نگهداری همه کلیدهای runtime در Secret/Environment Variables سرویس استقرار آروان، نه GitHub.

## منابع رسمی

- دستورالعمل Agent Setup: https://docs.arvancloud.ir/agent-setup/prompt.md
- راهنمای MCP: https://docs.arvancloud.ir/fa/developer-tools/mcp/
- Machine User: https://docs.arvancloud.ir/fa/accounts/iam/machine-user/
- مهارت‌های رسمی: https://git.arvancloud.ir/arvancloud/skills

## محدودیت اجرایی این commit

این سند و الگوی پیکربندی، MCP را فعال یا احراز هویت نمی‌کنند. برای اتصال واقعی باید کلاینت عامل روی یک محیط اجرایی موجود باشد و Machine User key به‌صورت امن در همان محیط تنظیم شود. هیچ کلیدی نباید در این مخزن قرار گیرد.


## تکمیل بر اساس دستورالعمل رسمی Agent Setup (بازبینی 2026-12-03)

دستورالعمل رسمی تصریح می‌کند که کلید Machine User باید در هر درخواست به شکل زیر ارسال شود:

`Arvancloud-Api-Key: apikey <machine-user-uuid>`

### نصب مهارت‌ها

در محیطی که عامل هوش مصنوعی روی آن اجرا می‌شود:

```bash
npx -y skills add https://git.arvancloud.ir/arvancloud/skills.git --skill '*' --yes --global
```

برای نصب پروژه‌ای به‌جای سراسری، گزینه `--global` را حذف کنید.

### ثبت MCP در Claude Code

```bash
claude mcp add arvancloud --transport http --url https://mcp.arvancloud.ir --header "Arvancloud-Api-Key=apikey ${ARVANCLOUD_API_KEY}"
```

### ثبت MCP در Codex

```bash
codex mcp add arvancloud --url https://mcp.arvancloud.ir --header "Arvancloud-Api-Key=apikey ${ARVANCLOUD_API_KEY}"
```

### Cursor

در `.cursor/mcp.json`، زیر کلید `mcpServers` این ورودی را اضافه کنید و تنظیمات موجود را حفظ کنید:

```json
{
  "mcpServers": {
    "arvancloud": {
      "url": "https://mcp.arvancloud.ir",
      "headers": {
        "Arvancloud-Api-Key": "apikey <MU-KEY>",
        "X-Mcp-Toolsets": "logs"
      }
    }
  }
}
```

در Cursor از Settings → MCP اتصال را بررسی و Agent را reload کنید. برای فعال‌کردن ابزارهای بیشتر، نام toolsetها را از مستند MCP رسمی بررسی کنید.

### AIaaS اختصاصی

در صورت استفاده از AI Canvas یا Hola، این محصولات endpoint و token جداگانه دارند؛ کلید Machine User جایگزین این توکن‌ها نیست. از endpointهای اختصاصی فقط وقتی محصول مربوطه در پروژه استفاده می‌شود، استفاده کنید.

منبع این تکمیل: https://docs.arvancloud.ir/agent-setup/prompt.md
