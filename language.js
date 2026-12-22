let persian = document.documentElement.lang === 'fa';
const t = (en, fa) => persian ? fa : en;
const number = value => value.toLocaleString(t('en-US','fa-IR'));

// Only static text nodes are translated here. Live controls and project data use t().
const labels = {
  'Home':'خانه', 'Pixel version':'نسخهٔ پیکسلی',
  'June & Silas':'جون و سایلس', 'Play tape':'پخش نوار', 'Rewind tape':'بازگشت به ابتدای نوار', 'Tape position':'موقعیت پخش نوار',
  'Room 18':'اتاق ۱۸', 'Turn the Room 18 key':'چرخاندن کلید اتاق ۱۸', 'Development log':'گزارش توسعه',
  'The Pearl · Graphics 11':'رستوران پرل · گرافیک ۱۱', 'Room 18 · Graphics 12':'اتاق ۱۸ · گرافیک ۱۲', 'Voice pass · Audio':'صداگذاری · صدا',
  'The diner windows use a single painted coastal view. A little light from the texture keeps the palms and pier visible from inside.':'در پنجره‌های رستوران از یک نقاشی ساحلی استفاده شده است. نور ملایم بافت تصویر باعث می‌شود نخل‌ها و اسکله از داخل هم دیده شوند.',
  'The camera moved inside Room 18. June and Silas now turn their heads toward each other, and the lighting holds steady until the tape deck comes into view.':'دوربین به داخل اتاق ۱۸ منتقل شد. حالا جون و سایلس سرشان را به سمت هم می‌چرخانند و نور تا لحظه‌ای که ضبط‌صوت در تصویر ظاهر می‌شود ثابت می‌ماند.',
  'June and Silas trade four lines at the night window. The tape keeps the game’s pauses between replies: 80, 70 and 130 milliseconds.':'جون و سایلس پشت پنجرهٔ پذیرش شبانه چهار جمله رد و بدل می‌کنند. مکث‌های بین دیالوگ‌ها روی نوار مثل بازی است: ۸۰، ۷۰ و ۱۳۰ میلی‌ثانیه.',
  'Florida · August 1998':'فلوریدا · اوت ۱۹۹۸', 'Port Mercy':'پورت مرسی', 'Return to Tehran':'بازگشت به تهران',
  'Tehran Metro':'متروی تهران', 'One way':'تک‌سفره', 'Metro → Rooftop':'مترو ← پشت‌بام',
  'Studio':'استودیو', 'Currently building':'در حال ساخت', 'View game screens':'دیدن تصاویر بازی',
  'August 1998, Port Mercy. A boy is missing. At a roadside motel, June hears her brother’s voice on both sides of a locked door.':'اوت ۱۹۹۸، پورت مرسی. پسری ناپدید شده است. در یک متل کنار جاده، جون صدای برادرش را از هر دو طرف یک در قفل‌شده می‌شنود.',
  'Enlarge game screen':'بزرگ‌نمایی تصویر بازی', 'Pet the alley cat':'نوازش گربهٔ کوچه', 'Previous screenshot':'تصویر قبلی', 'Next screenshot':'تصویر بعدی',
  'Skip to projects':'رفتن به پروژه‌ها', 'Mahdiyar':'مهدیار', 'Mahdiyar, back to top':'مهدیار، بازگشت به بالا',
  'Main':'منوی اصلی', 'Metro':'مترو', 'About':'درباره من', 'Projects':'پروژه‌ها', 'Skills':'مهارت‌ها', 'Contact':'تماس',
  'Sound':'صدا', 'Game screenshots':'تصاویر بازی', 'Time of day':'زمان روز', 'Day':'روز', 'Sunset':'غروب', 'Midnight':'نیمه‌شب', 'Follow Tehran time':'مطابق ساعت تهران',
  'Tehran, Iran':'تهران، ایران', 'Software Developer':'توسعه‌دهندهٔ نرم‌افزار', 'View projects':'مشاهدهٔ پروژه‌ها', 'GitHub':'گیت‌هاب',
  'Pet the station cat':'نوازش گربهٔ ایستگاه', 'Pet the billboard cat':'نوازش گربهٔ روی تابلو', 'Pet the rooftop cat':'نوازش گربهٔ پشت‌بام',
  'Brew tea':'دم کردن چای', 'Startle the birds':'پراندن پرنده‌ها', 'About me':'دربارهٔ من',
  'Hey, I’m Mahdiyar. I build':'سلام، من مهدیارم.', 'desktop tools, Android apps':'ابزارهای دسکتاپ، برنامه‌های اندروید',
  'and interactive websites.':'و وب‌سایت‌های تعاملی می‌سازم.', 'I’m currently learning Python and exploring AI.':'این روزها پایتون یاد می‌گیرم و دنیای هوش مصنوعی را کشف می‌کنم.',
  'Projects, use left or right arrow to browse':'برای مرور پروژه‌ها از کلیدهای جهت‌دار چپ و راست استفاده کنید',
  'Previous project':'پروژهٔ قبلی', 'Next project':'پروژهٔ بعدی', 'carousel':'گردونه', '&':'و', 'tools':'ابزارها',
  'Filter skills':'فیلتر مهارت‌ها', 'All':'همه', 'Languages':'زبان‌ها', 'Frameworks':'فریم‌ورک‌ها', 'Tools':'ابزارها', 'Search skills':'جستجوی مهارت‌ها',
  'Let’s build something':'بیایید با هم چیزی', 'together.':'بسازیم.', 'Message on Telegram':'پیام در تلگرام', 'Back to top':'بازگشت به بالا', 'Close preview':'بستن پیش‌نمایش'
};
const staticStrings = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
  const node = walker.currentNode, en = node.data, key = en.trim();
  if (node.parentElement.closest('[translate="no"]')) continue;
  if (Object.hasOwn(labels, key)) staticStrings.push(() => { node.data = t(en, en.replace(key, labels[key])); });
}
for (const attr of ['title','aria-label','aria-roledescription','placeholder']) {
  for (const el of document.querySelectorAll(`[${attr}]`)) {
    const en = el.getAttribute(attr);
    if (Object.hasOwn(labels, en)) staticStrings.push(() => el.setAttribute(attr, t(en,labels[en])));
  }
}
for (const button of document.querySelectorAll('.filters button')) button.dataset.category = button.textContent;
function localizePage() {
  document.documentElement.lang = t('en','fa');
  document.documentElement.dir = t('ltr','rtl');
  document.title = t('Mahdiyar — Software Developer', 'مهدیار — توسعه‌دهندهٔ نرم‌افزار');
  const toggle = document.querySelector('.language');
  toggle.textContent = t('فا','EN');
  toggle.lang = t('fa','en');
  toggle.title = t('فارسی','English');
  toggle.setAttribute('aria-label', toggle.title);
  staticStrings.forEach(update => update());
  document.dispatchEvent(new Event('languagechange'));
}
localizePage();

const projectNotes = {
  jarvis: {
    type:'دستیار دسکتاپ', desc:'آفلاین دیکته کنید و پاسخ‌ها را به فارسی یا انگلیسی بشنوید. جارویس با تغییر زبان، صدا را عوض می‌کند.', preview:'تنظیمات صدا',
    en:'Dictation needs to work without a connection. Jarvis runs Whisper Tiny locally and puts the transcript in an editable message before sending.',
    fa:'برای دیکته بدون اینترنت، جارویس مدل Whisper Tiny را روی دستگاه اجرا می‌کند. می‌توانید متن را پیش از ارسال ویرایش کنید.'
  },
  cosmic: {
    type:'وب تعاملی', desc:'منظومهٔ شمسی را سه‌بعدی ببینید، مدار سیاره‌ها را دنبال کنید و در یک تور فارسی با عناصر آشنا شوید.', preview:'منظومهٔ شمسی',
    en:'A moving 3D scene can be hard to navigate. A guided tour in Persian gives visitors a starting point before they explore the Three.js scene on their own.',
    fa:'برای آسان‌تر شدن حرکت در فضای سه‌بعدی، یک تور فارسی بازدیدکننده را پیش از کاوش آزاد در صحنهٔ Three.js راهنمایی می‌کند.'
  },
  connective: {
    type:'دسکتاپ و موبایل', desc:'سرعت سرورها را مقایسه کنید، ترافیک را زنده ببینید و برنامه‌ها و دامنه‌هایی را که از فیلترشکن استفاده می‌کنند انتخاب کنید.', preview:'داشبورد',
    en:'Different apps need different routes. Connective pairs a Flutter interface with sing-box routing so you can set rules by app or domain.',
    fa:'هر برنامه ممکن است مسیر متفاوتی لازم داشته باشد. رابط Flutter و مسیریابی sing-box امکان تعیین قانون برای هر برنامه یا دامنه را می‌دهند.'
  },
  safeguard: {
    type:'ابزار لینوکس', desc:'وقتی حافظه کم می‌شود، SafeGuard برنامه‌ها را در فدورا KDE متوقف می‌کند تا آن‌ها را تک‌تک از سر بگیرید و کارتان را ذخیره کنید.', preview:'بازیابی حافظه',
    en:'Pausing one process can leave its helpers running. SafeGuard freezes the app’s entire control group and records it so a watchdog can reverse the freeze after a crash.',
    fa:'توقف یک پردازش، پردازش‌های کمکی را متوقف نمی‌کند. SafeGuard کل گروه برنامه را متوقف و ثبت می‌کند تا در صورت خرابی، سرویس ناظر بتواند آن را آزاد کند.'
  },
  watch: {
    type:'پخش‌کنندهٔ آفلاین', desc:'یک مجموعهٔ ویدیویی قابل جستجو را در یک فایل HTML همراه داشته باشید یا آن را در برنامهٔ اندروید تماشا کنید.', preview:'پخش‌کننده با داده‌های نمونه',
    en:'Moving a folder can break links to videos. The packager embeds each video directly in the HTML as a data URL, trading a larger file for offline playback.',
    fa:'جابه‌جایی پوشه ممکن است پیوند ویدیوها را خراب کند. با قرار دادن ویدیوها به صورت داده در خود فایل HTML، حجم فایل بیشتر می‌شود اما پخش آفلاین ممکن است.'
  }
};
