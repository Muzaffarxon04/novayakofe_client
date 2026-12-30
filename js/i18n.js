// Har bir til alohida sahifa: / (o'zbekcha), /uz-cyrl/, /ru/, /en/, /kk/. Ularni i18n/build.mjs yasaydi.
// Bu yerda til menyusi va skriptlar ishlatadigan matnlar.
(() => {
  const CODES = { uz: 'UZ', 'uz-Cyrl': 'ЎЗ', ru: 'RU', en: 'EN', kk: 'KZ' };
  const lang = document.documentElement.lang;

  // Faqat skriptlar ishlatadigan matnlar: [o'zbekcha, ўзбекча, русский, English, қазақша].
  const MESSAGES = {
    'call': ['Qo‘ng‘iroq qilish', 'Қўнғироқ қилиш', 'Позвонить', 'Call', 'Қоңырау шалу'],
    'sending': ['Yuborilmoqda…', 'Юборилмоқда…', 'Отправляем…', 'Sending…', 'Жіберілуде…'],
    'sent.title': ['Buyurtmangiz yuborildi!', 'Буюртмангиз юборилди!', 'Заказ отправлен!', 'Your order is sent!', 'Тапсырысыңыз жіберілді!'],
    'sent.text': ['Tez orada o‘zimiz qo‘ng‘iroq qilamiz.', 'Тез орада ўзимиз қўнғироқ қиламиз.', 'Мы скоро вам перезвоним.', 'We will call you soon.', 'Жақында өзіміз қоңырау шаламыз.'],
    'error.phone': ['Telefon raqamini to‘liq kiriting: +998 va 9 ta raqam', 'Телефон рақамини тўлиқ киритинг: +998 ва 9 та рақам', 'Введите номер полностью: +998 и 9 цифр', 'Enter the full number: +998 and 9 digits', 'Телефон нөмірін толық енгізіңіз: +998 және 9 сан'],
    'error.send': ['Buyurtma yuborilmadi. Qayta urinib ko‘ring yoki qo‘ng‘iroq qiling.', 'Буюртма юборилмади. Қайта уриниб кўринг ёки қўнғироқ қилинг.', 'Заказ не отправлен. Попробуйте ещё раз или позвоните.', 'The order was not sent. Try again or call us.', 'Тапсырыс жіберілмеді. Қайталап көріңіз немесе қоңырау шалыңыз.'],
  };

  const column = Object.keys(CODES).indexOf(lang);
  window.t = (key) => MESSAGES[key]?.[column] ?? document.querySelector(`[data-i18n="${key}"]`).textContent;

  // Footer'dagi yil har yili o'zi yangilanadi.
  const devLine = document.querySelector('[data-i18n="footer.dev"]');
  devLine.innerHTML = devLine.innerHTML.replace('2026', Math.max(2026, new Date().getFullYear()));

  const picker = document.getElementById('lang');
  const toggle = picker.querySelector('.lang__btn');
  const options = [...picker.querySelectorAll('[data-lang]')];
  document.getElementById('langCode').textContent = CODES[lang];
  options.find((el) => el.dataset.lang === lang).setAttribute('aria-current', 'true');

  function setOpen(open) {
    picker.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
  }

  toggle.addEventListener('click', () => setOpen(!picker.classList.contains('is-open')));

  // Tanlov saqlanadi: keyingi safar bosh sahifa shu tilda ochiladi (index.html dagi skript).
  options.forEach((el) => el.addEventListener('click', () => {
    try { localStorage.setItem('lang', el.dataset.lang); } catch {}
    setOpen(false);
  }));

  // Klaviatura: strelkalar bilan yurish, Escape bilan yopish.
  picker.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && picker.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    setOpen(true);
    const from = options.indexOf(document.activeElement);
    const step = e.key === 'ArrowDown' ? 1 : -1;
    const next = from < 0 ? options.findIndex((el) => el.dataset.lang === lang) : (from + step + options.length) % options.length;
    options[next].focus();
  });

  document.addEventListener('click', (e) => { if (!picker.contains(e.target)) setOpen(false); });
  picker.addEventListener('focusout', (e) => { if (e.relatedTarget && !picker.contains(e.relatedTarget)) setOpen(false); });
})();
