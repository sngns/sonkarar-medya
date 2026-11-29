// Bölüm 6 "Adın Neydi?" — 2. hikâye, 3. bölüm (final kararı). A kazandı: zarfı aç.
export const DUR = 75;
export const EP = 6, TITLE = 'Adın Neydi?';
export const SHOTS = [
  { id: 'recap', a: 0, b: 5.5 },        // masa: "bunu seçmemi istediniz" + kanca
  { id: 'sepia', a: 5.5, b: 12.0 },     // B'yi seçseydin… (kapıda Cem)
  { id: 'read', a: 12.0, b: 34.0 },     // mektup okunur
  { id: 'huseyin', a: 34.0, b: 64.0 },  // öğleden sonra: Hüseyin Bey, Ali Bey, imza
  { id: 'choice', a: 64.0, b: 75.0 },   // seçim
];
export const T = { vote: 0.15, voteEnd: 5.2, open: 12.6, paperIn: 45.2, pen: 50.0, menu: 65.5, cta: 69.0 };
export const CARD = { a: -10, b: -9, pre: '', sub: '' };
export const SEPIA = { a: 5.5, b: 12.0, text: 'B’yi seçseydin…' };
export const ITEM = { a: 14.4, b: 33.6, title: 'MURAT’IN MEKTUBU', lines: ['“Cem’e —', '   Hüseyin Bey’e gösterme.”', '— Murat Demir'] };
export const FADES = [[5.5, .3, .35], [12.0, .3, .45], [34.0, .5, .6], [64.0, .3, .4]];
export const VO = [
  { id: 'n0', t: 0.4, sub: 'Zarfı açtım… ve bu şirketteki en büyük yalanı öğrendim.' },
  { id: 'na', t: 6.0, sub: 'Zarfı Cem’e verseydim… okuduktan sonra bir daha kimseye güvenmeyecekti.', inner: true },
  { id: 'm1', t: 15.0, who: 'Mektup · Murat Demir', sub: 'Cem… babanın unutkanlığı başladı. Durakta düşmesi de ondan.' },
  { id: 'm2', t: 20.2, who: 'Mektup · Murat Demir', sub: 'Ali Bey bunu kullanıyor. Babana imzalattığı kâğıtları gördüm.' },
  { id: 'm3', t: 25.4, who: 'Mektup · Murat Demir', sub: 'Beni bu yüzden çıkardı. Babana değil sana yazıyorum… çünkü o hatırlamayacak.' },
  { id: 'p1', t: 31.0, sub: 'Durakta düştüğü gün… adımı iki kez sormuştu.', inner: true },
  { id: 'n1', t: 34.8, sub: 'Öğleden sonra Hüseyin Bey beni odasına çağırdı.' },
  { id: 'h1', t: 38.8, who: 'Hüseyin Bey', sub: 'Gel evladım… Adın neydi senin?' },
  { id: 'k1', t: 42.2, who: 'Kerem', sub: 'Kerem, efendim.' },
  { id: 'a1', t: 45.2, who: 'Ali Bey · İK', sub: 'Hüseyin Bey, şunu da imzalarsanız toplantıya yetişiriz.' },
  { id: 'h2', t: 50.4, who: 'Hüseyin Bey', sub: 'Nereye imza atıyorum Ali?' },
  { id: 'a2', t: 53.0, who: 'Ali Bey · İK', sub: 'Her zamanki gibi efendim… en alta.' },
  { id: 'p2', t: 56.4, sub: 'İmzalarsa her şey Ali Bey’e geçecek… ve bunu bir tek ben biliyorum.', inner: true },
  { id: 'n3', t: 69.6, sub: 'Sen olsan ne yapardın? Yorumlara A ya da B yaz!' },
];
export const VOTE = { side: 'A', text: 'Zarfı aç' };
export const CHOICE = [{ k: 'A', t: 'HEMEN SÖYLE', col: '#e0483c' }, { k: 'B', t: 'SUS, CEM’E GÖTÜR', col: '#3c7ae0' }];
export const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
