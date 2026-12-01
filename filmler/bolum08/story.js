// Bölüm 8 "Bip Sesi" — 3. hikâye, 2. bölüm. Oylar berabere (A=B) → önceki kural gibi A: kartı okut.
export const DUR = 70;
export const EP = 8, TITLE = 'Bip Sesi';
export const SHOTS = [
  { id: 'recap', a: 0, b: 5.5 },        // cuma 18:00, kart okuyucu
  { id: 'sepia', a: 5.5, b: 11.5 },     // B'yi seçseydin…
  { id: 'monday', a: 11.5, b: 51.5 },   // pazartesi: Cem, kamera, telefon, Sinan girer
  { id: 'hold', a: 51.5, b: 56.0 },     // sessizlik
  { id: 'choice', a: 56.0, b: 70.0 },   // seçim
];
export const T = { vote: 0.15, voteEnd: 5.2, beep: 3.0, phone: 25.0, sinanIn: 41.6, menu: 57.5, cta: 61.0 };
export const CARD = { a: -10, b: -9, pre: '', sub: '' };
export const SEPIA = { a: 5.5, b: 11.5, text: 'B’yi seçseydin…' };
export const ITEM = { a: 25.6, b: 33.6, title: 'EŞYA: Cem’in telefonu', lines: ['Sinan’ın hikâyesi · Cuma 18:20', 'Stadyum tribünü, elinde atkı', '“Bu akşam bizim gecemiz!”'] };
export const FADES = [[5.5, .3, .35], [11.5, .4, .5], [56.0, .3, .4]];
export const VO = [
  { id: 'n0', t: 0.4, sub: 'Kartı okuttum. O bip sesi… hiç bu kadar uzun gelmemişti.' },
  { id: 'nb', t: 6.0, sub: 'Okutmasaydım, Sinan’ın bir günlük yevmiyesi kesilecekti. Hepsi bu kadar sanıyordum.', inner: true },
  { id: 'n1', t: 12.2, sub: 'Pazartesi sabahı. Cem masamın başındaydı.' },
  { id: 'c1', t: 15.6, who: 'Cem', sub: 'Cuma akşamı kamera kayıtlarına baktım. Sinan’ın kartını sen okutmuşsun.' },
  { id: 'k1', t: 21.4, who: 'Kerem', sub: 'Annesi hastanedeydi Cem…' },
  { id: 'c2', t: 24.0, who: 'Cem', sub: 'Öyle mi?' },
  { id: 'c3', t: 34.0, who: 'Cem', sub: 'Annesi hastanede değilmiş Kerem. Maçtaymış.' },
  { id: 'c4', t: 38.2, who: 'Cem', sub: 'Kimin fikriydi? Söyle, sen kurtul.' },
  { id: 's1', t: 43.0, who: 'Sinan', sub: 'Günaydın…' },
  { id: 'p1', t: 47.4, sub: 'Beni kandırdı… ama söylersem işini kaybeder.', inner: true },
  { id: 'n3', t: 62.2, sub: 'Sen olsan ne yapardın? Yorumlara A ya da B yaz!' },
];
export const VOTE = { side: 'A', text: 'Kartı okut' };
export const CHOICE = [{ k: 'A', t: 'SİNAN’I SÖYLE', col: '#e0483c' }, { k: 'B', t: 'SUÇU ÜSTLEN', col: '#3c7ae0' }];
export const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
