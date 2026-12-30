/**
 * Novaya Kofe Telegram boti (Google Apps Script).
 *  - har oyning 19-sanasida guruhga to'lov eslatmasini yuboradi;
 *  - guruhga tashlangan chekni (rasm yoki fayl) adminga tasdiqlashga beradi;
 *  - saytdagi arizani guruhga yuboradi va tashriflarni sanaydi (doPost);
 *  - har dushanba haftalik, har oyning 1-sanasida oylik hisobotni adminga yuboradi.
 *
 * Project Settings > Script Properties:
 *   BOT_TOKEN, GROUP_ID, ADMIN_ID, CARD_NUMBER, CARD_OWNER
 * Token va karta raqamini shu faylga yozmang.
 */
const REMINDER_DAY = 19;
const REMINDER_HOUR = 10;
const REPORT_HOUR = 9;
const TIMEZONE = 'Asia/Tashkent';
const CONFIRMED_TEXT = '✅ To‘lovingiz qabul qilindi. Rahmat!';

/** Bir marta qo'lda ishga tushiriladi: jadvallarni yaratadi. */
function setup() {
  ['BOT_TOKEN', 'GROUP_ID', 'ADMIN_ID', 'CARD_NUMBER', 'CARD_OWNER'].forEach(prop);
  const webhook = tg('getWebhookInfo', {});
  if (!webhook.ok) throw new Error('BOT_TOKEN xato: ' + webhook.description);
  if (webhook.result.url) throw new Error('Bot boshqa dasturga ulangan (webhook bor). Avval uni tekshiring.');

  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('checkUpdates').timeBased().everyMinutes(1).create();
  ScriptApp.newTrigger('sendReminder').timeBased()
    .onMonthDay(REMINDER_DAY).atHour(REMINDER_HOUR).inTimezone(TIMEZONE).create();
  ScriptApp.newTrigger('sendWeeklyReport').timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(REPORT_HOUR).inTimezone(TIMEZONE).create();
  ScriptApp.newTrigger('sendMonthlyReport').timeBased()
    .onMonthDay(1).atHour(REPORT_HOUR).inTimezone(TIMEZONE).create();
  console.log('Tayyor: jadvallar yaratildi');
}

function sendReminder() {
  sendReminderTo(prop('GROUP_ID'));
}

/** Eslatmani guruhga emas, faqat adminga yuborib ko'rish. */
function testReminder() {
  sendReminderTo(prop('ADMIN_ID'));
}

/** Tasdiqlash tugmasini sinash: hamma xabar faqat adminga boradi. */
function testConfirm() {
  const res = tg('sendMessage', {
    chat_id: prop('ADMIN_ID'),
    text: '🧪 SINOV\n💳 Mijoz to‘lov qildi: Test Mijoz\n\nTasdiqlaysizmi?',
    reply_markup: { inline_keyboard: [[{ text: '✅ Tasdiqlash', callback_data: 'test' }]] },
  });
  if (!res.ok) throw new Error('Sinov xabari yuborilmadi: ' + res.description);
}

function sendReminderTo(chatId) {
  const res = tg('sendMessage', {
    chat_id: chatId,
    parse_mode: 'HTML',
    text: [
      'Assalomu alaykum!',
      'Hurmatli mijoz, eslatib o‘tamiz: ertaga sayt uchun oylik to‘lovning oxirgi kuni.',
      'To‘lovni quyidagi karta raqamiga amalga oshirishingiz mumkin:',
      `💳 Karta raqami: <code>${esc(prop('CARD_NUMBER'))}</code>\n👤 Karta egasi: <b>${esc(prop('CARD_OWNER'))}</b>`,
      'To‘lov amalga oshirilgach, chekni yuborishingizni so‘raymiz.',
      'Hamkorligingiz uchun rahmat! 😊',
    ].join('\n\n'),
  });
  if (!res.ok) throw new Error('Eslatma yuborilmadi: ' + res.description);
}

/** Har daqiqada ishlaydi: botga kelgan yangi xabarlarni o'qiydi. */
function checkUpdates() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const store = PropertiesService.getScriptProperties();
    const res = tg('getUpdates', {
      offset: Number(store.getProperty('OFFSET') || 0),
      allowed_updates: ['message', 'callback_query'],
    });
    if (!res.ok) throw new Error('getUpdates: ' + res.description);

    res.result.forEach(update => {
      const query = update.callback_query;
      if (query && (query.data || '').startsWith('report:')) shareReport(query);
      else if (query) confirmPayment(query);
      else if (update.message) handleMessage(update.message);
      store.setProperty('OFFSET', String(update.update_id + 1));
    });
  } finally {
    lock.releaseLock();
  }
}

function handleMessage(msg) {
  // Shaxsiy chatda /start: ADMIN_ID uchun kerakli raqamni ko'rsatadi.
  if (msg.chat.type === 'private' && (msg.text || '').startsWith('/start')) {
    tg('sendMessage', { chat_id: msg.chat.id, text: `Sizning ID: ${msg.chat.id}` });
    return;
  }

  const isReceipt = msg.photo || msg.document;
  const from = msg.from || {};
  if (!isReceipt || from.is_bot || String(msg.chat.id) !== prop('GROUP_ID')) return;

  const name = [from.first_name, from.last_name].filter(Boolean).join(' ') || 'Noma’lum';
  const username = from.username ? ` (@${from.username})` : '';
  const res = tg('copyMessage', {
    chat_id: prop('ADMIN_ID'),
    from_chat_id: msg.chat.id,
    message_id: msg.message_id,
    caption: `💳 Mijoz to‘lov qildi: ${name}${username}\n\nTasdiqlaysizmi?`,
    reply_markup: {
      inline_keyboard: [[{ text: '✅ Tasdiqlash', callback_data: `confirm:${msg.message_id}` }]],
    },
  });
  if (!res.ok) retryOrSkip('Chek adminga yuborilmadi', res);
}

function confirmPayment(query) {
  if (query.data === 'test' && String(query.from.id) === prop('ADMIN_ID')) {
    tg('sendMessage', { chat_id: prop('ADMIN_ID'), text: `🧪 SINOV, mijozga shunday boradi:\n\n${CONFIRMED_TEXT}` });
    return;
  }

  const match = /^confirm:(\d+)$/.exec(query.data || '');
  if (!match || String(query.from.id) !== prop('ADMIN_ID')) return;

  // Tugma bir necha marta bosilgan bo'lsa ham, mijozga bitta javob boradi.
  const store = PropertiesService.getScriptProperties();
  const confirmed = JSON.parse(store.getProperty('CONFIRMED') || '[]');
  if (confirmed.includes(match[1])) return;

  const res = tg('sendMessage', {
    chat_id: prop('GROUP_ID'),
    text: CONFIRMED_TEXT,
    reply_parameters: { message_id: Number(match[1]), allow_sending_without_reply: true },
  });
  if (!res.ok) {
    retryOrSkip('Mijozga javob yuborilmadi', res);
    return;
  }
  store.setProperty('CONFIRMED', JSON.stringify(confirmed.concat(match[1]).slice(-100)));

  if (query.message) {
    const caption = (query.message.caption || '').replace('Tasdiqlaysizmi?', '✅ Tasdiqlandi');
    tg('editMessageCaption', {
      chat_id: query.message.chat.id,
      message_id: query.message.message_id,
      caption: caption || '✅ Tasdiqlandi',
    });
  }
}

/** Saytdan keladigan ariza va tashriflar (Web app sifatida deploy qilinganda ishlaydi). */
function doPost(e) {
  let ok = false;
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.type === 'visit') ok = count('visit', body);
    else if (body.type === 'start' || body.type === 'call') ok = count(body.type);
    else ok = sendOrder(body);
  } catch (err) {
    console.error(err);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok }))
    .setMimeType(ContentService.MimeType.JSON);
}

function sendOrder(body) {
  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').replace(/\s/g, '');
  if (!name || name.length > 100 || !/^\+998\d{9}$/.test(phone)) return false;
  const res = tg('sendMessage', { chat_id: prop('GROUP_ID'), text: `Ism: ${name}\nTelefon: ${phone}` });
  if (!res.ok) {
    console.error('Ariza yuborilmadi: ' + res.description);
    return false;
  }
  // Hisoblash xato bersa ham ariza yuborilgan hisoblanadi.
  try { count('order', { orderSource: body.source }); } catch (err) { console.error(err); }
  return true;
}

// ---------- Hisobot ----------
// Kunlik sonlar "STATS_2026-12-30" ko'rinishida saqlanadi. Ism, telefon va IP saqlanmaydi.

const SOURCES = { google: 'Google', yandex: 'Yandex', telegram: 'Telegram', instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', direct: 'To‘g‘ridan-to‘g‘ri', other: 'Boshqa saytlar' };
const LABELS = {
  source: SOURCES,
  orderSource: SOURCES,
  lang: { uz: 'O‘zbekcha', 'uz-Cyrl': 'Ўзбекча', ru: 'Ruscha', en: 'Inglizcha', kk: 'Qozoqcha' },
  device: { mobile: 'Telefon', desktop: 'Kompyuter' },
  visitor: { new: 'Yangi', back: 'Qaytib kelgan' },
};
const WEEKDAYS = ['Ya', 'Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha'];
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const KEEP_DAYS = 100;

function count(type, details) {
  // checkUpdates band qiladigan qulfdan alohida qulf.
  const lock = LockService.getUserLock();
  lock.waitLock(10000);
  try {
    const store = PropertiesService.getScriptProperties();
    const key = 'STATS_' + today();
    const saved = store.getProperty(key);
    const day = JSON.parse(saved || '{}');
    day[type] = (day[type] || 0) + 1;
    const add = (group, value) => {
      day[group] = day[group] || {};
      day[group][value] = (day[group][value] || 0) + 1;
    };
    Object.keys(details ? LABELS : {}).forEach(group => {
      if (Object.keys(LABELS[group]).includes(details[group])) add(group, details[group]);
    });
    if (type === 'visit') add('hour', Number(Utilities.formatDate(new Date(), TIMEZONE, 'H')));
    store.setProperty(key, JSON.stringify(day));
    if (!saved) startDay(store);
    return true;
  } finally {
    lock.releaseLock();
  }
}

function startDay(store) {
  if (!store.getProperty('STATS_SINCE')) store.setProperty('STATS_SINCE', today());
  const oldest = 'STATS_' + addDays(today(), -KEEP_DAYS);
  store.getKeys().filter(k => /^STATS_\d/.test(k) && k < oldest).forEach(k => store.deleteProperty(k));
}

/** Har dushanba: o'tgan dushanba–yakshanba. */
function sendWeeklyReport() {
  const now = today();
  const monday = addDays(now, -((new Date(now).getUTCDay() + 6) % 7));
  sendReport('📊 Haftalik hisobot', addDays(monday, -7), addDays(monday, -1), addDays(monday, -14), 'oldingi haftaga');
}

/** Har oyning 1-sanasida: o'tgan oy. */
function sendMonthlyReport() {
  const to = addDays(today().slice(0, 8) + '01', -1);
  const from = to.slice(0, 8) + '01';
  sendReport('📈 Oylik hisobot', from, to, addDays(from, -1).slice(0, 8) + '01', 'oldingi oyga');
}

/** Hisobot ko'rinishini hoziroq adminga yuborib ko'rish. Raqamlar namuna, guruhga hech narsa bormaydi. */
function testReport() {
  const to = addDays(today(), -1);
  const stats = { STATS_SINCE: addDays(to, -13) };
  for (let i = 0; i < 14; i++) {
    const n = 30 + (i * 17) % 23 + i;
    const orders = 1 + i % 3;
    stats['STATS_' + addDays(to, i - 13)] = JSON.stringify({
      visit: n, order: orders, start: orders + i % 2, call: 2 + i % 4,
      source: { telegram: n - 20, google: 12, instagram: 8 },
      orderSource: i % 2 ? { instagram: orders } : { telegram: orders },
      lang: { uz: n - 10, ru: 10 }, device: { mobile: n - 5, desktop: 5 }, visitor: { new: n - 6, back: 6 },
      hour: { 12: 9, 20: n - 19, 21: 10 },
    });
  }
  sendReport('🧪 SINOV, raqamlar namuna', addDays(to, -6), to, addDays(to, -13), 'oldingi haftaga', stats);
}

function sendReport(title, from, to, previousFrom, comparedTo, sample) {
  const stats = sample || PropertiesService.getScriptProperties().getProperties();
  const text = reportText(title, from, to, previousFrom, comparedTo, stats);
  const charts = sendCharts(from, to, stats);
  const res = tg('sendMessage', {
    chat_id: prop('ADMIN_ID'),
    parse_mode: 'HTML',
    text,
    reply_markup: button('📤 Guruhga ham yuborish', sample ? 'report:test' : `report:${charts.join(',')}`),
  });
  if (!res.ok) throw new Error('Hisobot yuborilmadi: ' + res.description);
}

function reportText(title, from, to, previousFrom, comparedTo, stats) {
  const now = sumDays(stats, from, to);
  const since = stats.STATS_SINCE;
  // Oldingi davr to'liq hisoblangan bo'lsagina solishtiriladi.
  const before = since && since <= previousFrom ? sumDays(stats, previousFrom, addDays(from, -1)) : null;
  const line = (label, key) => `${label}: <b>${now[key]}</b>${before ? change(now[key], before[key]) : ''}`;
  const blocks = [`<b>${title}</b>\n${period(from, to)}`];

  if (!now.visit && !now.order && !now.call) {
    blocks.push('Bu davrda tashrif va ariza qayd etilmadi.');
  } else {
    blocks.push([
      line('👀 Tashriflar', 'visit'),
      line('📝 Arizalar', 'order'),
      line('📞 Qo‘ng‘iroq tugmasi bosildi', 'call'),
      now.visit ? `🎯 Har 100 tashrifdan <b>${String(Math.round(now.order / now.visit * 1000) / 10).replace('.', ',')}</b> tasi ariza qoldirdi` : '',
      now.start ? `✍️ Formani boshladi: ${now.start}, tashlab ketdi: ${Math.max(0, now.start - now.order)}` : '',
      now.visit ? `👤 Yangi: ${now.visitor.new || 0}, qaytib kelgan: ${now.visitor.back || 0}` : '',
    ].filter(Boolean).join('\n'));
    blocks.push(orderSources(now));
    blocks.push(top('🔗 Qayerdan kelishdi', now.source, LABELS.source));
    blocks.push(top('🌐 Qaysi tilda', now.lang, LABELS.lang));
    blocks.push(top('📱 Qurilma', now.device, LABELS.device));
    if (now.visit) blocks.push(`🔥 Eng faol kun: ${dayName(now.best)}, ${now.bestVisits} ta tashrif\n⏰ Eng faol vaqt: ${busyHours(now.hour)}`);
    if (before) blocks.push(`Foizlar ${comparedTo} nisbatan.`);
  }
  if (since && since > from && since <= to) blocks.push(`ℹ️ Hisoblash ${dayName(since)}dan boshlangan.`);
  return blocks.filter(Boolean).join('\n\n');
}

function orderSources(now) {
  const keys = Object.keys(now.orderSource).sort((a, b) => now.orderSource[b] - now.orderSource[a]);
  if (!keys.length) return '';
  return `💰 Arizalar qayerdan\n${keys.map(k => `• ${SOURCES[k]}: ${now.orderSource[k]} ta (${now.source[k] || 0} tashrifdan)`).join('\n')}`;
}

/** Ketma-ket eng gavjum ikki soat. */
function busyHours(hours) {
  let best = 0;
  let most = -1;
  for (let h = 0; h < 23; h++) {
    const n = (hours[h] || 0) + (hours[h + 1] || 0);
    if (n > most || (n === most && (hours[h] || 0) > (hours[best] || 0))) { best = h; most = n; }
  }
  return `${best}:00–${best + 2}:00`;
}

/** Kunlik grafiklar. Chizilmasa, hisobot matni baribir yuboriladi. */
function sendCharts(from, to, stats) {
  try {
    const days = [];
    for (let day = from; day <= to; day = addDays(day, 1)) {
      const data = JSON.parse(stats['STATS_' + day] || '{}');
      days.push({ day, visit: data.visit || 0, order: data.order || 0 });
    }
    if (!days.some(d => d.visit || d.order)) return [];
    const res = JSON.parse(UrlFetchApp.fetch(`https://api.telegram.org/bot${prop('BOT_TOKEN')}/sendMediaGroup`, {
      method: 'post',
      payload: {
        chat_id: prop('ADMIN_ID'),
        media: JSON.stringify([{ type: 'photo', media: 'attach://visits' }, { type: 'photo', media: 'attach://orders' }]),
        visits: chart(days, 'visit', 'Kunlik tashriflar', '#ff7d1f'),
        orders: chart(days, 'order', 'Kunlik arizalar', '#6b3a22'),
      },
      muteHttpExceptions: true,
    }).getContentText());
    if (!res.ok) throw new Error(res.description);
    return res.result.map(m => m.message_id);
  } catch (err) {
    console.error('Grafik yuborilmadi: ' + err.message);
    return [];
  }
}

function chart(days, key, title, color) {
  const table = Charts.newDataTable()
    .addColumn(Charts.ColumnType.STRING, 'Kun')
    .addColumn(Charts.ColumnType.NUMBER, title);
  days.forEach(d => table.addRow([
    days.length > 7 ? String(Number(d.day.slice(8))) : `${WEEKDAYS[new Date(d.day).getUTCDay()]} ${Number(d.day.slice(8))}`,
    d[key],
  ]));
  return Charts.newColumnChart()
    .setDataTable(table)
    .setTitle(title)
    .setDimensions(1000, 560)
    .setColors([color])
    .setLegendPosition(Charts.Position.NONE)
    .setOption('vAxis', { minValue: 0, format: '0', viewWindow: { min: 0 } })
    .build().getAs('image/png').setName(`${key}.png`);
}

/** "Guruhga ham yuborish" tugmasi: hisobotning aynan o'zini guruhga ko'chiradi. */
function shareReport(query) {
  if (String(query.from.id) !== prop('ADMIN_ID') || !query.message) return;
  // Tugma bosilgani darhol ko'rinsin; kech qolsa Telegram xato qaytaradi, bu muhim emas.
  tg('answerCallbackQuery', { callback_query_id: query.id });
  const id = query.message.message_id;
  if (query.data === 'report:test') {
    tg('sendMessage', { chat_id: prop('ADMIN_ID'), text: '🧪 SINOV: tugma ishlayapti. Haqiqiy hisobotda shu bosilganda guruhga yuboriladi.' });
    return;
  }

  const match = /^report:([\d,]*)$/.exec(query.data);
  const store = PropertiesService.getScriptProperties();
  const shared = JSON.parse(store.getProperty('SHARED') || '[]');
  if (!match || shared.includes(id)) return;

  const res = tg('copyMessages', {
    chat_id: prop('GROUP_ID'),
    from_chat_id: query.message.chat.id,
    message_ids: match[1].split(',').filter(Boolean).map(Number).concat(id),
  });
  if (!res.ok) {
    retryOrSkip('Hisobot guruhga yuborilmadi', res);
    tg('sendMessage', { chat_id: prop('ADMIN_ID'), text: `⚠️ Hisobot guruhga yuborilmadi: ${res.description}` });
    return;
  }
  store.setProperty('SHARED', JSON.stringify(shared.concat(id).slice(-20)));
  tg('editMessageReplyMarkup', { chat_id: query.message.chat.id, message_id: id, reply_markup: button('✅ Guruhga yuborildi', 'report:done') });
}

function button(text, data) {
  return { inline_keyboard: [[{ text, callback_data: data }]] };
}

function sumDays(stats, from, to) {
  const sum = { visit: 0, order: 0, call: 0, start: 0, source: {}, orderSource: {}, lang: {}, device: {}, visitor: {}, hour: {}, best: '', bestVisits: 0 };
  for (let day = from; day <= to; day = addDays(day, 1)) {
    const data = JSON.parse(stats['STATS_' + day] || '{}');
    ['visit', 'order', 'call', 'start'].forEach(k => { sum[k] += data[k] || 0; });
    Object.keys(LABELS).concat('hour').forEach(group => Object.keys(data[group] || {}).forEach(k => {
      sum[group][k] = (sum[group][k] || 0) + data[group][k];
    }));
    if ((data.visit || 0) > sum.bestVisits) {
      sum.best = day;
      sum.bestVisits = data.visit;
    }
  }
  return sum;
}

function top(title, group, labels) {
  const total = Object.values(group).reduce((a, b) => a + b, 0);
  if (!total) return '';
  const rows = Object.keys(group).sort((a, b) => group[b] - group[a])
    .map(k => `• ${labels[k]}: ${group[k]} (${Math.round(group[k] / total * 100)}%)`);
  return `${title}\n${rows.join('\n')}`;
}

function change(now, before) {
  if (!before || now === before) return '';
  const percent = Math.round((now - before) / before * 100);
  return percent ? ` (${percent > 0 ? '🔼 +' : '🔽 −'}${Math.abs(percent)}%)` : '';
}

function today() {
  return Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd');
}

function addDays(day, n) {
  return new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);
}

function dayName(day) {
  return `${Number(day.slice(8))}-${MONTHS[Number(day.slice(5, 7)) - 1]}`;
}

function period(from, to) {
  return `${dayName(from)} – ${dayName(to)}, ${to.slice(0, 4)}`;
}

// Vaqtinchalik xatoda keyingi daqiqada qayta uriniladi, doimiy xatoda xabar o'tkazib yuboriladi.
function retryOrSkip(what, res) {
  const text = `${what}: ${res.description}`;
  if (res.error_code === 429 || res.error_code >= 500) throw new Error(text);
  console.error(text);
}

function tg(method, params) {
  const res = UrlFetchApp.fetch(`https://api.telegram.org/bot${prop('BOT_TOKEN')}/${method}`, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(params),
    muteHttpExceptions: true,
  });
  return JSON.parse(res.getContentText());
}

function prop(name) {
  const value = PropertiesService.getScriptProperties().getProperty(name);
  if (!value) throw new Error(`Script Properties'da ${name} kiritilmagan`);
  return value.trim();
}

function esc(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
