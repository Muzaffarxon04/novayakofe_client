// index.html + texts.mjs dan til sahifalari va sitemap.xml yasaydi. Ishga tushirish: node i18n/build.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { TEXT } from './texts.mjs';

const SITE = 'https://ozdiruvchikofe.uz/';
const LANGS = ['uz-Cyrl', 'ru', 'en', 'kk'];
const root = new URL('../', import.meta.url);
const source = readFileSync(new URL('index.html', root), 'utf8');
const attrSafe = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

function text(key, column) {
  const value = TEXT[key]?.[column];
  if (!value) throw new Error(`Tarjima yo'q: ${key} (${LANGS[column]})`);
  return value;
}

LANGS.forEach((lang, column) => {
  const url = `${SITE}${lang.toLowerCase()}/`;
  let html = source
    .replace(/<(\w+)([^>]*\sdata-i18n="([^"]+)"[^>]*)>[\s\S]*?<\/\1>/g, (_, tag, attrs, key) => `<${tag}${attrs}>${text(key, column)}</${tag}>`)
    .replace(/<[^>]*\sdata-i18n-attr="([^":]+):([^"]+)"[^>]*>/g, (tag, attr, key) => tag.replace(new RegExp(`(\\s${attr}=")[^"]*"`), (_, start) => `${start}${attrSafe(text(key, column))}"`))
    .replace('<html lang="uz">', `<html lang="${lang}">`)
    .replace(`rel="canonical" href="${SITE}"`, `rel="canonical" href="${url}"`)
    .replace(`property="og:url" content="${SITE}"`, `property="og:url" content="${url}"`)
    // Saqlangan tilga o'tkazish faqat bosh sahifada kerak.
    .replace(/  <script>\s*\/\/ Oldin boshqa til[\s\S]*?<\/script>\n/, '')
    .replace(/(src|href)="((?:css|js|img|fonts)\/)/g, '$1="../$2')
    .replace(/href="([^"]*)" hreflang="([^"]+)" data-lang/g, (_, href, code) => `href="${code === 'uz' ? '../' : `../${href}`}" hreflang="${code}" data-lang`);
  if (lang !== 'en') html = html.replace('fonts/vollkorn-latin.woff2" as', 'fonts/vollkorn-cyrillic.woff2" as');
  const dir = new URL(`${lang.toLowerCase()}/`, root);
  mkdirSync(dir, { recursive: true });
  writeFileSync(new URL('index.html', dir), html.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Bu fayl avtomatik yasalgan. Uni emas, index.html yoki i18n/texts.mjs ni o\'zgartiring. -->'));
});

const pages = [['uz', SITE], ...LANGS.map((l) => [l, `${SITE}${l.toLowerCase()}/`])];
const links = [...pages, ['x-default', SITE]].map(([l, u]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${u}"/>`).join('\n');
const today = new Date().toISOString().slice(0, 10);
writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map(([, u]) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n${links}\n  </url>`).join('\n')}
</urlset>
`);
