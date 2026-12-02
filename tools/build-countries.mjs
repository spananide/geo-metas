// One-off: builds src/data/countries.json from the mledoze cache in ../georaetsel. Hand edits go in the tables below.
import { readFileSync, writeFileSync } from 'node:fs';
const src = JSON.parse(readFileSync(new URL('../../georaetsel/georaetsel/tools/cache/countries.json', import.meta.url)));

const COVERAGE = {
  offiziell: 'al ad at be bg hr cz dk ee fo fi fr de gi gr hu is ie im it je lv li lt lu mt mc me nl mk no pl pt ro ru sm rs sk si es se ch ua gb us ca mx gt cr do pr vi cw bm co ec pe bo cl ar uy br jp kr tw hk mo th kh la my sg id ph bd lk bt mn kz kg il ps jo ae qa au nz as gu mp cx cc za bw ls sz ke ug rw gh sn tn re',
  teilweise: 'tr gl pa in ng',
  'nur-trekker': 'va eg',
  unsicher: 'ba vn lb om mg st',
};
const LEFT = new Set('gb ie im je mt jp th my sg id hk mo in bd lk bt au nz za bw ls sz ke ug vi bm cx cc'.split(' '));
const BOTH = new Set('ec br co id ke ug'.split(' '));
const CONTINENT = { Europe: 'europa', Americas: 'amerika', Asia: 'asien', Oceania: 'ozeanien', Africa: 'afrika' };
const REGION = {
  'Southern Europe': 'Südeuropa', 'Western Europe': 'Westeuropa', 'Northern Europe': 'Nordeuropa', 'Eastern Europe': 'Osteuropa',
  'Central Europe': 'Mitteleuropa', 'Southeast Europe': 'Südosteuropa', 'North America': 'Nordamerika', 'Central America': 'Mittelamerika',
  Caribbean: 'Karibik', 'South America': 'Südamerika', 'Eastern Asia': 'Ostasien', 'South-Eastern Asia': 'Südostasien',
  'Southern Asia': 'Südasien', 'Central Asia': 'Zentralasien', 'Western Asia': 'Naher Osten', 'Australia and New Zealand': 'Australien/Neuseeland',
  Polynesia: 'Polynesien', Micronesia: 'Mikronesien', 'Southern Africa': 'Südliches Afrika', 'Eastern Africa': 'Ostafrika',
  'Western Africa': 'Westafrika', 'Northern Africa': 'Nordafrika', 'Middle Africa': 'Zentralafrika',
};
const LANG = {
  Albanian: 'Albanisch', Catalan: 'Katalanisch', German: 'Deutsch', French: 'Französisch', Dutch: 'Niederländisch', Bulgarian: 'Bulgarisch',
  Croatian: 'Kroatisch', Czech: 'Tschechisch', Slovak: 'Slowakisch', Danish: 'Dänisch', Estonian: 'Estnisch', Faroese: 'Färöisch',
  Finnish: 'Finnisch', Swedish: 'Schwedisch', English: 'Englisch', Greek: 'Griechisch', Hungarian: 'Ungarisch', Icelandic: 'Isländisch',
  Irish: 'Irisch', Manx: 'Manx', Italian: 'Italienisch', 'Jèrriais': 'Jèrriais', Latvian: 'Lettisch', Lithuanian: 'Litauisch',
  Luxembourgish: 'Luxemburgisch', Maltese: 'Maltesisch', Montenegrin: 'Montenegrinisch', Macedonian: 'Mazedonisch',
  'Norwegian Nynorsk': 'Norwegisch', 'Norwegian Bokmål': 'Norwegisch', Sami: 'Samisch', Polish: 'Polnisch', Portuguese: 'Portugiesisch',
  Romanian: 'Rumänisch', Russian: 'Russisch', Serbian: 'Serbisch', Slovene: 'Slowenisch', Spanish: 'Spanisch', 'Swiss German': 'Deutsch',
  Romansh: 'Rätoromanisch', Ukrainian: 'Ukrainisch', Turkish: 'Türkisch', Bosnian: 'Bosnisch', Latin: 'Latein', Papiamento: 'Papiamentu',
  Aymara: 'Aymara', Quechua: 'Quechua', 'Guaraní': 'Guaraní', Greenlandic: 'Grönländisch', Japanese: 'Japanisch', Korean: 'Koreanisch',
  Chinese: 'Chinesisch', Thai: 'Thai', Khmer: 'Khmer', Lao: 'Laotisch', Malay: 'Malaiisch', Tamil: 'Tamil', Indonesian: 'Indonesisch',
  Filipino: 'Filipino', Hindi: 'Hindi', Bengali: 'Bengalisch', Sinhala: 'Singhalesisch', Dzongkha: 'Dzongkha', Mongolian: 'Mongolisch',
  Kazakh: 'Kasachisch', Kyrgyz: 'Kirgisisch', Arabic: 'Arabisch', Hebrew: 'Hebräisch', Vietnamese: 'Vietnamesisch', 'Māori': 'Māori',
  Samoan: 'Samoanisch', Chamorro: 'Chamorro', Carolinian: 'Karolinisch', Afrikaans: 'Afrikaans', 'Northern Sotho': 'Nord-Sotho',
  'Southern Sotho': 'Sesotho', Sotho: 'Sesotho', Swazi: 'Swazi', Tswana: 'Tswana', Tsonga: 'Tsonga', Venda: 'Venda', Xhosa: 'Xhosa',
  Zulu: 'Zulu', Swahili: 'Swahili', Kinyarwanda: 'Kinyarwanda', Malagasy: 'Malagasy', 'Southern Ndebele': 'Süd-Ndebele',
};
const LANG_FIX = {
  at: ['Deutsch'], ch: ['Deutsch', 'Französisch', 'Italienisch', 'Rätoromanisch'], va: ['Italienisch', 'Latein'],
  in: ['Hindi', 'Englisch', 'regionale Sprachen'], nz: ['Englisch', 'Māori'], za: ['Englisch', 'Afrikaans', 'Zulu', 'Xhosa', '7 weitere'],
  ng: ['Englisch', 'Hausa', 'Yoruba', 'Igbo'], gh: ['Englisch', 'Twi u. a.'], sn: ['Französisch', 'Wolof'], ke: ['Swahili', 'Englisch'],
  ug: ['Englisch', 'Swahili', 'Luganda'], ph: ['Filipino', 'Englisch'], ca: ['Englisch', 'Französisch'], us: ['Englisch', 'Spanisch (verbreitet)'],
  re: ['Französisch', 'Réunion-Kreolisch'], ps: ['Arabisch'], lb: ['Arabisch', 'Französisch (verbreitet)'], tn: ['Arabisch', 'Französisch (verbreitet)'],
  mt: ['Maltesisch', 'Englisch'], lu: ['Luxemburgisch', 'Französisch', 'Deutsch'], be: ['Niederländisch', 'Französisch', 'Deutsch'],
  no: ['Norwegisch', 'Samisch'], fi: ['Finnisch', 'Schwedisch'], ie: ['Englisch', 'Irisch'], hk: ['Chinesisch (Kantonesisch)', 'Englisch'],
  mo: ['Chinesisch (Kantonesisch)', 'Portugiesisch'], tw: ['Chinesisch (Mandarin)'], eg: ['Arabisch'], sg: ['Englisch', 'Malaiisch', 'Chinesisch', 'Tamil'],
};
const SCRIPT = {
  ru: 'Kyrillisch', ua: 'Kyrillisch', bg: 'Kyrillisch', mk: 'Kyrillisch', rs: 'Kyrillisch / Latein', me: 'Latein / Kyrillisch',
  ba: 'Latein / Kyrillisch', kz: 'Kyrillisch', kg: 'Kyrillisch', mn: 'Kyrillisch', gr: 'Griechisch', il: 'Hebräisch', ps: 'Arabisch',
  jo: 'Arabisch', ae: 'Arabisch', qa: 'Arabisch', lb: 'Arabisch', om: 'Arabisch', eg: 'Arabisch', tn: 'Arabisch / Latein', jp: 'Japanisch',
  kr: 'Hangul', tw: 'Chinesisch (traditionell)', hk: 'Chinesisch (traditionell) / Latein', mo: 'Chinesisch (traditionell) / Latein',
  th: 'Thai', kh: 'Khmer', la: 'Laotisch', in: 'Devanagari u. a. / Latein', bd: 'Bengalisch', lk: 'Singhalesisch / Tamil', bt: 'Tibetisch',
};
const CHARS = {
  pl: 'ą ć ę ł ń ó ś ź ż', cz: 'á č ď é ě í ň ó ř š ť ú ů ý ž', sk: 'á ä č ď é í ĺ ľ ň ó ô ŕ š ť ú ý ž', hu: 'á é í ó ö ő ú ü ű',
  ro: 'ă â î ș ț', hr: 'č ć đ š ž', ba: 'č ć đ š ž', me: 'č ć đ š ž ś ź', rs: 'ћ ђ љ њ џ ј č ć đ', si: 'č š ž',
  lv: 'ā č ē ģ ī ķ ļ ņ š ū ž', lt: 'ą č ę ė į š ų ū ž', ee: 'ä õ ö ü š ž', fi: 'ä ö å', se: 'å ä ö', no: 'æ ø å', dk: 'æ ø å',
  is: 'á ð é í ó ú ý þ æ ö', fo: 'á ð í ó ú ý æ ø', de: 'ä ö ü ß', at: 'ä ö ü ß', ch: 'ä ö ü é è', li: 'ä ö ü', lu: 'ä ë é',
  fr: 'é è ê à ç ë ï ô û œ', be: 'é è ë ç', mc: 'é è à ç', es: 'ñ á é í ó ú ü', ad: 'à ç è é í ï l·l ò ó ú', pt: 'ã õ ç á â ê é í ó ô ú',
  it: 'à è é ì ò ù', sm: 'à è é ì ò ù', va: 'à è é ì ò ù', nl: 'ij ë', al: 'ë ç', mt: 'ċ ġ ħ ż', tr: 'ç ğ ı İ ö ş ü', ie: 'á é í ó ú',
  gl: 'æ ø å', mk: 'ѓ ќ ѕ љ њ џ ј', ua: 'і ї є ґ', ru: 'ы э ъ ё', bg: 'ъ щ ь ю я', kz: 'ә ғ қ ң ө ұ ү һ і', kg: 'ң ө ү', mn: 'ө ү',
  vn: 'ă â đ ê ô ơ ư', br: 'ã õ ç', mx: 'ñ', ar: 'ñ', cl: 'ñ', co: 'ñ', pe: 'ñ', ec: 'ñ', bo: 'ñ', uy: 'ñ', gt: 'ñ', cr: 'ñ',
  pa: 'ñ', do: 'ñ', pr: 'ñ', cw: 'è ò ù', re: 'é è ê à ç', sn: 'é è ë ñ', ph: 'ñ', za: 'ê ë ô',
};

// Equal Earth, same constants as georaetsel/tools/build-geo.mjs, so dots line up with the world.json shapes
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, S = 1000 / 5.4132;
function project(lon, lat) {
  const lam = lon * Math.PI / 180, th = Math.asin(Math.sqrt(3) / 2 * Math.sin(lat * Math.PI / 180));
  const th2 = th * th, th6 = th2 * th2 * th2, th8 = th6 * th2;
  const x = 2 * Math.sqrt(3) * lam * Math.cos(th) / (3 * (9 * A4 * th8 + 7 * A3 * th6 + 3 * A2 * th2 + A1));
  const y = th * (A1 + A2 * th2 + th6 * (A3 + A4 * th2));
  return [Math.round((x + 2.7066) * S * 10) / 10, Math.round((1.3173 - y) * S * 10) / 10];
}
// better dot positions where the mledoze centroid is off
const POS_FIX = { us: [39, -98], ca: [52, -100], ru: [56, 45], no: [61, 9], cl: [-33.5, -70.7], hr: [45.4, 16], gl: [64.2, -51.7], fr: [46.5, 2.5] };

const out = [];
for (const [coverage, ids] of Object.entries(COVERAGE)) for (const id of ids.split(' ')) {
  const m = src.find((c) => c.cca2.toLowerCase() === id);
  if (!m) throw new Error('missing ' + id);
  const continent = id === 'ru' ? 'europa' : CONTINENT[m.region];
  const phone = id === 'va' ? '+39' : m.idd.suffixes.length === 1 ? m.idd.root + m.idd.suffixes[0] : m.idd.root;
  const natives = Object.values(m.name.nativeName || {}).map((n) => n.common);
  const aliases = [...new Set([m.name.common, ...natives, ...m.altSpellings.filter((a) => a.length > 3)])]
    .filter((a) => a !== m.translations.deu.common).slice(0, 6);
  const [lat, lng] = POS_FIX[id] || m.latlng;
  out.push({
    id, name: m.translations.deu.common, aliases, continent, region: REGION[m.subregion] || m.subregion,
    coverage, phone, tld: m.tld[0], drivingSide: LEFT.has(id) ? 'links' : 'rechts',
    hemisphere: BOTH.has(id) ? 'beide' : lat >= 0 ? 'N' : 'S',
    languages: LANG_FIX[id] || [...new Set(Object.values(m.languages).map((l) => LANG[l] || l))],
    script: SCRIPT[id] || 'Latein', specialChars: CHARS[id] ? CHARS[id].split(' ') : [], pos: project(lng, lat),
  });
}
out.sort((a, b) => a.name.localeCompare(b.name, 'de'));
writeFileSync(new URL('../src/data/countries.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(out.length, 'countries');
