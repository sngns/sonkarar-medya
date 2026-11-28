// Bölüm 5 "Mühürlü Zarf" (v2, yavaş tempo) — 2. hikâye, 2. bölüm. B kazandı: cüzdanı sahibine götür.
export const DUR = 75;
export const EP = 5, TITLE = 'Mühürlü Zarf';
export const SHOTS = [
  { id: 'recap', a: 0, b: 5.5 },       // durak: "bunu seçmemi istediniz" + kanca
  { id: 'sepia', a: 5.5, b: 12.0 },    // A'yı seçseydin…
  { id: 'street', a: 12.0, b: 40.0 },  // Lale Sk. 7: kapı, Murat Demir, zarf
  { id: 'office', a: 40.0, b: 64.0 },  // ofis: Ali Bey, yalnız kalış, zarf
  { id: 'choice', a: 64.0, b: 75.0 },  // seçim
];
export const T = { vote: 0.15, voteEnd: 5.2, knock: 17.6, doorOpen: 19.4, envelope: 38.0, aliOut: 51.0, menu: 65.5, cta: 69.0 };
export const CARD = { a: -10, b: -9, pre: '', sub: '' };
export const SEPIA = { a: 5.5, b: 12.0, text: 'A’yı seçseydin…' };
export const ITEM = { a: 56.6, b: 63.6, title: 'EŞYA: Mühürlü zarf', lines: ['Üzerinde el yazısı:', '“Hüseyin Bey’e değil…', '   Cem’e ver.”'] };
export const FADES = [[5.5, .3, .35], [12.0, .3, .45], [40.0, .4, .5], [64.0, .3, .4]];
export const VO = [
  { id: 'n0', t: 0.4, sub: 'O kapıyı çalmasaydım… bu hikâye bambaşka olurdu.' },
  { id: 'na', t: 6.0, sub: 'Parayı alsaydım, kimliği bir çöp kutusuna atacaktım. O yüz aklımdan hiç çıkmayacaktı.', inner: true },
  { id: 'p1', t: 12.8, sub: 'Lale Sokak… beş… yedi.', inner: true },
  { id: 'k1', t: 20.4, who: 'Kerem', sub: 'Murat Demir? Cüzdanınızı durakta buldum.' },
  { id: 'm1', t: 23.8, who: 'Murat Demir', sub: '…Hepsi duruyor mu?' },
  { id: 'k2', t: 26.4, who: 'Kerem', sub: 'Duruyor. Sadece adres için kimliğe baktım.' },
  { id: 'm2', t: 29.6, who: 'Murat Demir', sub: 'Boynundaki kart… Atlas’ta mı çalışıyorsun?' },
  { id: 'm3', t: 32.6, who: 'Murat Demir', sub: 'Yirmi yıl Hüseyin Bey’in şoförüydüm. Geçen ay çıkardılar… bir şey gördüm diye.' },
  { id: 'm4', t: 38.0, who: 'Murat Demir', sub: 'Al bunu. Kimseye gösterme.' },
  { id: 'a1', t: 41.2, who: 'Ali Bey · İK', sub: 'İlk gün, kırk dakika. Bir daha olmasın Kerem.' },
  { id: 'k3', t: 45.8, who: 'Kerem', sub: 'Olmaz Ali Bey, söz.' },
  { id: 'a2', t: 47.8, who: 'Ali Bey · İK', sub: 'Otur. Hüseyin Bey seni sordu, öğleden sonra görüşeceksin.' },
  { id: 'p2', t: 53.0, sub: 'Bir şey gördüm demişti… Neyi?', inner: true },
  { id: 'n3', t: 69.6, sub: 'Sen olsan ne yapardın? Yorumlara A ya da B yaz!' },
];
export const VOTE = { side: 'B', text: 'Cüzdanı sahibine götür' };
export const CHOICE = [{ k: 'A', t: 'ZARFI AÇ', col: '#e0483c' }, { k: 'B', t: 'CEM’E GÖTÜR', col: '#3c7ae0' }];
export const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
