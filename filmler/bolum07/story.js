// Bölüm 7 "Sekiz Dakika" — 2. hikâyenin sonu (A kazandı: hemen söyle) + 3. hikâyenin başlangıcı
export const DUR = 85;
export const EP = 7, TITLE = 'Sekiz Dakika';
export const SHOTS = [
  { id: 'recap', a: 0, b: 5.0 },        // kalem havada: "bunu seçmemi istediniz" + kanca
  { id: 'resolve', a: 5.0, b: 32.0 },   // Kerem araya girer, Hüseyin Bey Murat'ı hatırlar
  { id: 'sepia', a: 32.0, b: 38.0 },    // B'yi seçseydin…
  { id: 'card', a: 38.0, b: 41.5 },     // Hikâye 2 sona erdi → Sekiz Dakika
  { id: 'evening', a: 41.5, b: 72.0 },  // Cuma akşamı, Sinan'ın kartı
  { id: 'choice', a: 72.0, b: 85.0 },   // seçim
];
export const T = { vote: 0.15, voteEnd: 4.7, handOver: 12.6, aliOut: 24.6, cardDown: 57.8, sinanOut: 59.0, menu: 73.5, cta: 77.0 };
export const CARD = { a: 38.0, b: 41.5, pre: '— Hikâye 2 sona erdi —', sub: 'Bir hafta sonra…' };
export const SEPIA = { a: 32.0, b: 38.0, text: 'B’yi seçseydin…' };
export const ITEM = { a: 60.2, b: 67.6, title: 'EŞYA: Sinan’ın giriş kartı', lines: ['Okutma saati: 18:00', 'Saat şu an: 17:52'] };
export const FADES = [[5.0, .25, .3], [32.0, .3, .35], [38.0, .3, .3], [41.5, .35, .5], [72.0, .3, .4]];
export const VO = [
  { id: 'n0', t: 0.4, sub: 'Kalem kâğıda değmeden… sesim çıktı.' },
  { id: 'k1', t: 5.6, who: 'Kerem', sub: 'Hüseyin Bey… imzalamayın.' },
  { id: 'a1', t: 8.4, who: 'Ali Bey · İK', sub: 'Kerem, sen karışma.' },
  { id: 'k2', t: 10.8, who: 'Kerem', sub: 'Murat Demir yazmış. Yirmi yıl şoförünüzmüş.' },
  { id: 'h1', t: 19.2, who: 'Hüseyin Bey', sub: 'Murat… Murat’ı hatırlıyorum.' },
  { id: 'h2', t: 23.0, who: 'Hüseyin Bey', sub: 'Ali. Çık dışarı.' },
  { id: 'h3', t: 27.8, who: 'Hüseyin Bey', sub: 'Cem’i çağır evladım… ve Murat’ı geri istiyorum.' },
  { id: 'nb', t: 32.5, sub: 'İmzayı atsaydı… ertesi sabah kapıda Cem olmayacaktı.', inner: true },
  { id: 'n1', t: 42.0, sub: 'Cuma akşamı. Ofis boşalıyordu.' },
  { id: 's1', t: 45.4, who: 'Sinan', sub: 'Kerem, bir iyilik yapar mısın? Kartımı altıda okutur musun?' },
  { id: 's2', t: 50.2, who: 'Sinan', sub: 'Annem hastanede. Erken çıkmam lazım.' },
  { id: 'k3', t: 53.4, who: 'Kerem', sub: 'Sinan… kameralar var.' },
  { id: 's3', t: 55.6, who: 'Sinan', sub: 'Kimse bakmaz. Sen olsan ben yapardım.' },
  { id: 'p1', t: 63.4, sub: 'Sekiz dakika… Ya annesi gerçekten hastaysa? Ya yakalanırsam?', inner: true },
  { id: 'n3', t: 78.2, sub: 'Sen olsan ne yapardın? Yorumlara A ya da B yaz!' },
];
export const VOTE = { side: 'A', text: 'Hemen söyle' };
export const CHOICE = [{ k: 'A', t: 'KARTI OKUT', col: '#e0483c' }, { k: 'B', t: 'OKUTMA', col: '#3c7ae0' }];
export const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
