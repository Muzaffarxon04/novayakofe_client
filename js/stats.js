// Ariza va tashriflar soni shu manzilga yuboriladi (apps-script/Code.gs, Web app).
const API_URL = 'https://script.google.com/macros/s/AKfycbxqfn6wUhsSkgzJZja8B2puykUwPAFNJ5RCF42YNs8rzABMPmwuKdQWJ-F-PuYGXOoDwA/exec';

// Shaxsiy ma'lumot yuborilmaydi: faqat til, qurilma turi, qaysi saytdan kelgani, yangi yoki qaytib kelgani.
function sendStat(data) {
  if (!API_URL || navigator.webdriver) return;
  fetch(API_URL, { method: 'POST', body: JSON.stringify(data), keepalive: true, mode: 'no-cors' }).catch(() => {});
}

function visitSource() {
  const utm = new URLSearchParams(location.search).get('utm_source');
  let host = '';
  // Bosh sahifa saqlangan tilga o'tkazgan bo'lsa, asl manba sessionStorage'da turadi.
  try { host = new URL(sessionStorage.getItem('ref') ?? document.referrer).hostname; } catch {}
  const from = (utm || host).toLowerCase();
  if (!from || from === location.hostname) return 'direct';
  if (/(^|\.)t\.me$|telegram/.test(from)) return 'telegram';
  if (/youtu\.?be/.test(from)) return 'youtube';
  return ['google', 'yandex', 'instagram', 'facebook'].find((name) => from.includes(name)) || 'other';
}

// Sessiyada bir marta true qaytaradi.
function firstTime(key) {
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, '1');
    return true;
  } catch { return false; }
}

// Ariza qaysi kanaldan kelganini bilish uchun manba sessiya oxirigacha saqlanadi.
let source = 'direct';
try {
  source = sessionStorage.getItem('source') || visitSource();
  sessionStorage.setItem('source', source);
} catch {}

// Bitta tashrif bir marta sanaladi: til almashtirish va sahifani yangilash qo'shilmaydi.
if (firstTime('visit')) {
  let visitor = 'new';
  try {
    if (localStorage.getItem('seen')) visitor = 'back';
    localStorage.setItem('seen', '1');
  } catch {}
  sendStat({
    type: 'visit',
    lang: document.documentElement.lang,
    device: matchMedia('(max-width: 860px), (pointer: coarse)').matches ? 'mobile' : 'desktop',
    source,
    visitor,
  });
}

document.addEventListener('click', (e) => { if (e.target.closest('a[href^="tel:"]')) sendStat({ type: 'call' }); });
document.getElementById('telegramForm').addEventListener('input', () => { if (firstTime('start')) sendStat({ type: 'start' }); });
