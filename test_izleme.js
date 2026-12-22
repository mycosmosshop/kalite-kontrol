// İzlenebilirlik v2 — geriye izleme özeti, parti/kütle denkliği kuralları.
//   node test_izleme.js
const fs = require('fs'), assert = require('assert');
const html = fs.readFileSync(__dirname + '/kalite_kontrol.html', 'utf8').replace(/\r\n/g, '\n');
const blok = html.slice(html.indexOf('const IZN='), html.indexOf('// -- iz v2 sonu'));
const { izV2mi, izV2Kutle, izV2PartiOk, izV2Ozet, izSonSevk, izV2Olcum, izV2Sayfalar, izV2Sonuc, izV2Dokum, izGercek, izV2Tamamla, izIleriMi, izIleriSonuc, izSonLot, izUretimSuz, izUretimKey, izSevkGun } = new Function(blok + '\nreturn {izV2mi,izV2Kutle,izV2PartiOk,izV2Ozet,izSonSevk,izV2Olcum,izV2Sayfalar,izV2Sonuc,izV2Dokum,izGercek,izV2Tamamla,izIleriMi,izIleriSonuc,izSonLot,izUretimSuz,izUretimKey,izSevkGun};')();

const iz = () => [
  { node_no: 1, parent_no: null, tur: 'sevk', tarih: '2026-10-14', ek: { v: 2, kanit: 'kesin' } },
  { node_no: 2, parent_no: 1, tur: 'uretim', stok_kodu: 'A', work_order: '9', miktar: 720, ek: { v: 2, kanit: 'kesin', bit: '2026-10-09 08:51', ops: [{ op: 2, seri_basi: 3, proses: 0, son: 1, ret: 1 }, { op: 3, seri_basi: 0, proses: 0, son: 0, ret: 0 }],
    denk: { cikti: 720, giren_kg: 500, cikti_kg: null, kalemler: [{ kod: 'H', ihtiyac: 100, cikan: 120 }, { kod: 'K', ihtiyac: 100, cikan: 50 }, { kod: 'Y', ihtiyac: 5, cikan: null }], parti: { yuzde: 100 } } } },
  { node_no: 3, parent_no: 2, tur: 'hammadde', stok_kodu: 'H', ek: { v: 2, kanit: 'olasi' } },
  { node_no: 4, parent_no: 3, tur: 'giris', stok_kodu: 'H', irsaliye: 'X/1', tarih: '2026-10-09', ek: { v: 2, kanit: 'olasi' } }];

assert(izV2mi(iz())); assert(!izV2mi([{ tur: 'sevk', ek: {} }, { tur: 'uretim' }]), 'eski izler v2 sayılmamalı');
let o = izV2Ozet(iz());
assert.deepStrictEqual([o.kesin, o.olasi, o.yok, o.lot, o.red], [2, 2, 0, 1, 1]);
assert.deepStrictEqual(o.gecLot, [], 'aynı gün gelen lot geç değildir');
assert.deepStrictEqual(o.kontrolsuz, ['A Op3']);
assert.deepStrictEqual(izV2Ozet(iz(), { uretim: { '9|3': { son: 1 } }, giris: {} }).kontrolsuz, [], 'web ERP kaydı da kontroldür');
const gec = iz(); gec[3].tarih = '2026-10-10';
assert.deepStrictEqual(izV2Ozet(gec).gecLot, ['H X/1'], 'üretimden SONRA gelen lot yakalanmalı');

assert(izV2PartiOk({ yuzde: 98.5 }) && !izV2PartiOk({ yuzde: 97 }) && !izV2PartiOk(null));
const u = iz()[1]; assert.strictEqual(izV2Kutle(u).fire, null, 'ürün kg yoksa kütle farkı uydurulmaz');
u.ek.tartim = { kg: 0.625 }; assert.strictEqual(izV2Kutle(u).cikan, 450); assert.strictEqual(izV2Kutle(u).fire, 10);

// kütle dökümü: ara ürün hammaddesine açılır, kg'ı olmayan ayrı listelenir
const kd = [{ node_no: 1, tur: 'sevk', parent_no: null }, { node_no: 2, parent_no: 1, tur: 'uretim', stok_kodu: 'U', miktar: 10, ek: { denk: { giren_kg: 22, cikti_kg: 20, kalemler: [{ kod: 'ARA', ihtiyac: 5, kg: 20, formul: 'alt uretimin recetesi' }, { kod: 'F', ihtiyac: 2, kg: 2 }, { kod: 'KOLI', ihtiyac: 1, kg: null }] } } },
  { node_no: 3, parent_no: 2, tur: 'hammadde', stok_kodu: 'ARA' }, { node_no: 4, parent_no: 3, tur: 'uretim', stok_kodu: 'ARA', miktar: 50, ek: { denk: { giren_kg: 200, kalemler: [{ kod: 'F', ihtiyac: 50, kg: 50 }, { kod: 'S', ihtiyac: 3, kg: 150 }] } } }];
const dk = izV2Dokum(kd, kd[1]);
assert.deepStrictEqual(dk.satir.map(x => [x.kod, x.kg]), [['S', 15], ['F', 7], ['KOLI', null]]);
// bağlayıcının suyu uçar, sevk ambalajı ürün ağırlığına girmez
const ks = izV2Dokum([{ node_no: 1, tur: 'uretim', miktar: 10, ek: { denk: { giren_kg: 130, cikti_kg: 72, kalemler: [{ kod: '910.4.009', ihtiyac: 50, kg: 50, kati: 44 }, { kod: '950.4.041', ihtiyac: 50, kg: 50 }, { kod: '990.4.100', ihtiyac: 1, kg: 30 }, { kod: '952.4.039', ad: 'KOLI BANTI', ihtiyac: 1, kg: null }] } } }], { node_no: 1, miktar: 10, ek: { denk: { giren_kg: 130, cikti_kg: 72, kalemler: [{ kod: '910.4.009', ihtiyac: 50, kg: 50, kati: 44 }, { kod: '950.4.041', ihtiyac: 50, kg: 50 }, { kod: '990.4.100', ihtiyac: 1, kg: 30 }, { kod: '952.4.039', ad: 'KOLI BANTI', ihtiyac: 1, kg: null }] } } });
assert.deepStrictEqual([ks.giren, Math.round(ks.su), Math.round(ks.kalan), Math.round(ks.fark), ks.ambalaj.length, ks.eksik.length], [100, 28, 72, 0, 2, 0]);
assert.deepStrictEqual(izV2Ozet([{ node_no: 1, tur: 'uretim', stok_kodu: 'A', work_order: '9', ek: { ops: [{ op: 1, seri_basi: 4, proses: 2, son: 0, ister: { seri_basi: 1, proses: 1, son: 0 } }, { op: 2, seri_basi: 4, proses: 0, son: 0, ister: { seri_basi: 1, proses: 0, son: 1 } }] } }]).kontrolsuz, ['A Op2 son kontrol'], 'planın istemediği kontrol eksik sayılmaz');
kd[1].ek.denk.cikti_kg = 40; assert.strictEqual(izV2Dokum(kd, kd[1]).fark, null, 'kg bilinmeyen malzeme varken eksi fark yazılmaz');
assert.deepStrictEqual([dk.giren, dk.cikan, dk.fark, dk.birimKg], [22, 20, 2, 2]);

// LeanSys'te yoksa web ERP'deki gerçek ölçüm; rastgele üretilen kayıt ölçüm sayılmaz
const kr = (ek, sx) => ({ stage: 'son', note: null, checked_at: '2026-10-09T08:00:00Z', gun: '2026-10-09', operator: 'K', vals: [{ measure_name: 'Boy', target: 95, lower_limit: 92, upper_limit: 98, unit: 'mm', samples: [{ value: '96.5', ok: true, by: 'K', ...sx }] }], ...ek });
assert(izGercek(kr({}, { note: null }))); assert(!izGercek(kr({}, {})), 'toplu otomatik üretilen'); assert(!izGercek(kr({ note: 'izleme-türet' }, { note: null })));
const tz = [{ node_no: 1, tur: 'uretim', work_order: '9', ek: { ops: [{ op: 2, bas: '2026-10-05 20:04', bit: '2026-10-09 08:51', seri_basi: 3, proses: 0, son: 0, ret: 0, olcum: [] }] } }];
izV2Tamamla(tz, { kayit: { '9|2': [kr({}, { note: null }), kr({ gun: '2026-11-20' }, { note: null }), kr({ stage: 'seri_basi' }, { note: null })] }, gkk: {} });
const to = tz[0].ek.ops[0]; assert.deepStrictEqual([to.seri_basi, to.son, to.web, to.olcum.length, to.olcum[0].d[0][1], to.olcum[0].k], [3, 1, ['son'], 1, 96.5, 'Web ERP'], 'LeanSys ölçümü ezilmez, başka tarihin kaydı alınmaz');

// akış: ölçüm partinin gününe ayrılır, bağ ortak numarayı yazar
{ const { izPartiOlcum, izBag, izGunler, izRetSay } = new Function(blok + '\nreturn {izPartiOlcum,izBag,izGunler,izRetSay};')(), L = [{ tip: 2, o: 'En', d: [['2025-06-19 12:00', 1, 0], ['2026-07-20 10:00', 2, 1], ['2026-08-01 10:00', 3, 1]] }];
  let p = izPartiOlcum(L, ['2026-07-20']); assert.deepStrictEqual([p.tam, p.bu[0].d.length, p.diger[0].d.length, izRetSay(p.bu), izRetSay(p.diger)], [true, 1, 2, 0, 1]);
  p = izPartiOlcum(L, ['2026-07-25']); assert.deepStrictEqual([p.tam, p.gun], [false, ['2026-07-20']], 'o gün ölçüm yoksa önceki en yakın gün'); assert.deepStrictEqual(izPartiOlcum([], ['2026-07-25']).bu, []);
  assert.deepStrictEqual(izGunler({ tarih: '2026-08-20', ek: { barkodlar: [{ t: '2026-08-19 13:51' }] } }), ['2026-08-19']);
  assert.strictEqual(izBag({ tur: 'sevk' }, { tur: 'uretim', work_order: '9', ek: { barkodlar: [{ b: '1' }, { b: '2' }, { b: '3' }] } }), 'etiket barkodu 1, 2 … +1');
  assert.strictEqual(izBag({ tur: 'uretim', work_order: '9', node_no: 1 }, { tur: 'uretim', work_order: '9', node_no: 2 }), 'iş emri 9'); }
// otomatik izleme: önce müşteriye giden son sevk (Saniteks); yoksa Sanifoam → Saniteks sevki
const V = (sira, tarih, musteri) => ({ seri: 'X', sira, tarih, musteri }), ST = 'SANITEKS SÜNGER SANAYI TURIZM';
assert.strictEqual(izSonSevk([V(1564, '2026-11-20', ST), V(4560, '2026-11-13', 'F.H.P. · Saniteks'), V(4541, '2026-11-09', 'F.H.P. · Saniteks')]).sira, 4560);
assert.strictEqual(izSonSevk([V(1, '2026-11-01', ST), V(2, '2026-11-07', ST)]).sira, 2, 'Saniteks çıkışı yoksa Sanifoam sevki');
assert.strictEqual(izSonSevk([V(8, '2026-12-17', 'OSKAR'), V(5032, '2026-12-16', 'A101 · Saniteks')]).sira, 5032, 'Saniteks varsa Sanifoam daha yeni olsa da Saniteks');
assert.strictEqual(izSonSevk([]), null);
// Excel: ölçümler tek tek, tekrar eden operasyon bir kez
const x = iz(); x.forEach((n, i) => { n.seviye = i; }); x[1].ek.bas = '2026-10-05 20:04'; x[1].ek.ops = [{ op: 2, bas: 'a', bit: 'b', seri_basi: 1, proses: 1, son: 0, ret: 1, olcum: [{ tip: 5, o: 'Boy', h: 95, al: 92, us: 98, hn: 'mm', d: [['2026-10-05 20:10', 95, 1, 'K']] }, { tip: 2, o: 'Koku', h: null, hn: 'olmayacak', d: [['2026-10-06 08:00', null, 0, 'K']] }] }];
x.push({ ...x[1], node_no: 5, ek: { ...x[1].ek, denk: null, ops: [{ ...x[1].ek.ops[0], olcum: null }] } });
x[3].ek.gkk = { n: 1, ret: 0, detay: 7, olcum: [{ tip: 4, o: 'En', h: 45, al: 44, us: 46, hn: 'mm', d: [['2026-09-23 15:05', 45, 1, 'K']] }] }; x.push({ ...x[3], node_no: 6 });
const sy = Object.fromEntries(izV2Sayfalar(x).map(p => [p.ad, p]));
assert.deepStrictEqual([sy['Seri Başı'], sy['Proses'], sy['Son Kontrol'], sy['GKK Ölçümleri']].map(p => p.satir.length), [1, 1, 0, 1]);
assert.strictEqual(sy['Proses'].satir[0].at(-3), 'RET'); assert.strictEqual(sy['Geriye İzleme'].satir.length, x.length);
for (const p of Object.values(sy)) p.satir.forEach(r => { assert.strictEqual(r.length, p.baslik.length, p.ad + ' sütun sayısı'); assert(!r.some(c => c === undefined || Number.isNaN(c) || /undefined|NaN/.test(String(c))), p.ad); });
assert.strictEqual(izV2Olcum(x, x[4], x[4].ek.ops[0]).length, 2, 'tekrar eden operasyon ölçümü ilkinden bulunur');

// v2 izde otomatik türetme çalışmaz (return, otomatik türet satırından ÖNCE)
const lt = html.slice(html.indexOf('  async function loadTrace('), html.indexOf('  function _shippedLots('));
assert(lt.indexOf('if(v2)return;') > 0 && lt.indexOf('if(v2)return;') < lt.indexOf('turetTrace(nodes,key,irs,s,true)'), 'v2 izde otomatik türet kapalı olmalı');
assert(!/genSamples|Math\.random|turetEksikQC/.test(blok), 'v2 bloğu ölçüm uydurmaz');
for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1]);
// ileri izleme: lot → üretim → sevk → Saniteks → müşteri; aynı irsaliye toplanır, şube transferi ve tekrar açılan üretim sayılmaz
const il = [{ node_no: 1, parent_no: null, seviye: 0, tur: 'giris', stok_kodu: '910', irsaliye: 'A/1', tarih: '2026-09-22', miktar: 100, birim: 'Kg', ek: { v: 2, yon: 'ileri', kanit: 'kesin', lot: { giren: 100, kalan: 10 }, dagilim: { uretim: 70, sevk: 20 } } },
  { node_no: 2, parent_no: 1, seviye: 1, tur: 'uretim', stok_kodu: 'P', work_order: '7', miktar: 50, ek: { v: 2, kanit: 'olasi', ops: [], dagilim: { uretilen: 50, sevk: 45, uretim: 0, kalan: 5 } } },
  { node_no: 3, parent_no: 2, seviye: 2, tur: 'sevk', stok_kodu: 'P', irsaliye: 'V26/9', tarih: '2026-10-01', musteri: 'SANITEKS', miktar: 30, ek: { v: 2, kanit: 'kesin', gecis: { yon: 'ileri', giris: { irs: 'V2626SA/9', tarih: '2026-10-01', miktar: 30, kalan: 4 }, cikis: [{ irs: 'IR6/1', tarih: '2026-10-05', musteri: 'M1', miktar: 26 }] } } },
  { node_no: 4, parent_no: 2, seviye: 2, tur: 'sevk', stok_kodu: 'P', irsaliye: 'C26/5', tarih: '2026-10-02', musteri: 'M2', miktar: 10, ek: { v: 2, kanit: 'kesin' } },
  { node_no: 5, parent_no: 1, seviye: 1, tur: 'uretim', stok_kodu: 'P', work_order: '7', miktar: 5, ek: { v: 2, kanit: 'olasi', tekrar: 1 } },
  { node_no: 6, parent_no: 2, seviye: 2, tur: 'sevk', stok_kodu: 'P', irsaliye: 'C26/5', tarih: '2026-10-02', musteri: 'M2', miktar: 5, ek: { v: 2, kanit: 'kesin' } },
  { node_no: 7, parent_no: 1, seviye: 1, tur: 'sevk', stok_kodu: '910', irsaliye: 'V26/3', notu: 'şubeler arası transfer', miktar: 20, ek: { v: 2, kanit: 'kesin' } }, { node_no: 8, parent_no: 7, seviye: 2, tur: 'uretim', stok_kodu: 'R', work_order: '8', miktar: 1, ek: { v: 2, kanit: 'olasi', ops: [] } }];
assert(izV2mi(il) && izIleriMi(il) && !izIleriMi(iz()));
const ir = izIleriSonuc(il); assert.deepStrictEqual(ir.sevk.map(s => [s.irs, s.musteri, s.miktar]), [['V2626SA/9', 'Saniteks stokta', 4], ['C26/5', 'M2', 15], ['IR6/1', 'M1', 26]]);
assert.deepStrictEqual([ir.musteri, ir.isEmri, ir.uretim.length], [['M2', 'M1'], ['7', '8'], 2]);
const ip = izV2Sayfalar(il); assert.deepStrictEqual(ip.slice(0, 3).map(p => p.ad), ['Özet', 'Ulaştığı Sevkler', 'İleri İzleme']);
assert.deepStrictEqual(ip.at(-1).satir.map(r => r[8]), [0, 0], 'giren = üretime + sevk + kalan');
for (const p of ip) p.satir.forEach(r => { assert.strictEqual(r.length, p.baslik.length, p.ad); assert(!r.some(c => c === undefined || /undefined|NaN/.test(String(c))), p.ad); });
assert.strictEqual(izSonLot([{ sira: 1, tarih: '2026-12-01', musteri: 'X · henüz kullanılmadı' }, { sira: 2, tarih: '2026-11-01', musteri: 'X' }]).sira, 2);

// üretim tarihi + makine (inkjet): süzgeç yazım farkını kabul eder, anahtar üretim gününü ve yükleme gününü taşır
const us = [{ urun_kodu: 'URETIM:P', stok_adi: 'MP8 PAKETLEME|77|2026-08-17', seri: 'V26', sira: 1137, tarih: '2026-08-11' }, { urun_kodu: 'URETIM:P', stok_adi: 'OKP-2  KESME|78|', seri: null, tarih: '2026-08-11' }];
assert.deepStrictEqual([izUretimSuz(us, 'mp 8').length, izUretimSuz(us, 'okp2')[0].stok_adi.slice(0, 5), izUretimSuz(us, '').length, izUretimSuz(us, 'MP4').length], [1, 'OKP-2', 2, 0]);
assert.strictEqual(izUretimSuz([{ stok_adi: 'EIÇ EL ISÇILIGI|1|' }], 'eiç').length + izUretimSuz([{ stok_adi: 'EIÇ EL ISÇILIGI|1|' }], 'EİÇ').length, 2, 'İ/I farkı süzgeci bozmaz');
assert.deepStrictEqual([izSevkGun({ ek: { uretim: { yukleme: '2026-12-16' }, gecis: { cikis: [{ tarih: '2026-12-15' }] } } }), izSevkGun({ ek: { uretim: { yukleme: '2026-10-13' } } })], [['2026-12-15'], ['2026-10-13']]);
assert.strictEqual(izUretimKey('P', us[0]), 'uretim:P:V26:1137:77:2026-08-11:MP8 PAKETLEME:2026-08-17');
// aynı Sanifoam irsaliyesi, iki ayrı yükleme günü: iki müşteri sevki de sayılır, tekrar toplanmaz
const G = (p, c) => ({ node_no: p, parent_no: 1, tur: 'sevk', stok_kodu: 'P', irsaliye: 'V26/1', miktar: 5, ek: { v: 2, gecis: { yon: 'ileri', giris: { irs: 'S/1', kalan: 0 }, cikis: c.map(x => ({ irs: x, tarih: '2026-11-09', musteri: 'M', miktar: 5 })) } } });
assert.deepStrictEqual(izIleriSonuc([G(2, ['IR6/1']), G(3, ['IR6/1', 'IR6/2'])]).sevk.map(s => [s.irs, s.miktar]), [['IR6/1', 5], ['IR6/2', 5]]);

// kg: reçeteden alınan ürün ağırlığında fark yazılmaz; hammaddesinin kg'ı bilinmeyen ara plaka kendi kg'ıyla sayılır
const rk = [{ node_no: 1, tur: 'uretim', miktar: 10, stok_kodu: 'P', ek: { denk: { cikti: 10, giren_kg: 20, cikti_kg: 20, cikti_recete: 1, cikti_kaynak: 'reçeteden', kalemler: [{ kod: '142.30', ihtiyac: 1, kg: 20 , formul: 'alt uretimin girdi toplami' }] } } },
  { node_no: 2, parent_no: 1, tur: 'hammadde', stok_kodu: '142.30' }, { node_no: 3, parent_no: 2, tur: 'uretim', stok_kodu: '142.30', miktar: 1, ek: { denk: { giren_kg: 0, kalemler: [{ kod: '908', ihtiyac: 1, kg: null }] } } }];
const rd = izV2Dokum(rk, rk[0]); assert.deepStrictEqual([rd.giren, rd.cikan, rd.fark, rd.eksik.length], [20, 20, null, 0]);
rk[0].ek.denk.cikti_recete = null; rk[0].ek.denk.cikti_kg = 18; assert.deepStrictEqual([izV2Dokum(rk, rk[0]).fark, izV2Dokum(rk, rk[0]).kaynak], [2, 'reçeteden']);

// kapak: hedef (miktar %100 ±2, süre 24 saat), sonuç, CAPA
{ const kp = (y, bit, kanit) => izV2Sonuc([{ node_no: 1, tur: 'sevk', parent_no: null, ek: { v: 2, kapsam: { yuzde: y }, sure: { bas: '2026-01-01 10:00:00', bit } } }, { node_no: 2, parent_no: 1, tur: 'hammadde', stok_kodu: 'M', ek: { kanit } }]);
  let s = kp(98, '2026-01-01 10:00:35', 'olasi'); assert.deepStrictEqual([s.sonuc, s.capa, s.sure], ['BAŞARILI', 'HAYIR', '35 sn']);
  s = kp(97.9, '2026-01-01 10:00:35', 'olasi'); assert.deepStrictEqual([s.sonuc, s.capa], ['BAŞARISIZ', 'EVET']);
  s = kp(100, '2026-01-02 10:00:01', 'olasi'); assert.deepStrictEqual([s.sonuc, s.capa], ['BAŞARISIZ', 'EVET'], '24 saat aşımı');
  s = kp(100, '2026-01-01 10:00:35', 'yok'); assert.deepStrictEqual([s.sonuc, s.capa], ['KISMEN BAŞARILI', 'HAYIR']); assert(s.neden[0].includes('M')); }
// kesim/kenar payı: 2,04 m² levhadan 108 adet 110x150 mm → %12,6; farktan ayrı gösterilir
{ const u = { node_no: 1, parent_no: null, tur: 'uretim', stok_kodu: 'F', miktar: 108, ek: { v: 2, denk: { cikti_kg: 87, giren_kg: 100, parca: { en: 110, boy: 150, adet: 1, m2: 2.04 }, kalemler: [{ kod: 'X', ihtiyac: 1, birim: 'Kg', kg: 100 }] } } };
  const d = izV2Dokum([u], u); assert.strictEqual(d.kesimYuzde.toFixed(1), '12.6'); assert.strictEqual(d.fark, 13); assert(Math.abs(d.kesim + d.acik - 13) < 1e-9 && d.acik < 0.4); }
// üretim listesi: aynı üretimin sevkleri tek satırda toplanır
{ const [kg, kk] = new Function(blok + '\nreturn [izUretimGrup, izKalan];')(); const g = kg([{ tarih: '2026-11-09', stok_adi: 'MP4|1|2026-11-10', seri: 'V26', sira: 1, miktar: 1728 }, { tarih: '2026-11-09', stok_adi: 'MP4|1|2026-12-16', seri: 'V26', sira: 2, miktar: 576 }, { tarih: '2026-11-09', stok_adi: 'MP4|1|', seri: null, miktar: 100 }])[0];
  assert.deepStrictEqual(g.sevk.map(s => kk(g, s)), [676, 100]); }
{ const g = new Function(blok + '\nreturn izUretimGrup;')()([{ tarih: '2026-11-09', stok_adi: 'MP4|1|2026-11-10', seri: 'V26', sira: 1, miktar: 1728 }, { tarih: '2026-11-09', stok_adi: 'MP4|1|2026-12-16', seri: 'V26', sira: 2, miktar: 576 }, { tarih: '2026-11-09', stok_adi: 'MP4|1|', seri: null, miktar: 100 }, { tarih: '2026-11-09', stok_adi: 'MP8|1|', seri: null, miktar: 5 }]);
  assert.deepStrictEqual(g.map(x => [x.uretilen, x.sevkEdilen, x.stokta, x.sevk.length]), [[2404, 2304, 100, 2], [5, 0, 5, 0]]); }
// aynı numaralı web ERP kayıtları: sentetik üretim, izleme-türet ve "Otomatik Üret" kayıtları listeye girmez
(async () => {
  const i = html.indexOf('  async function izNoErp('), kod = html.slice(i, html.indexOf('\n  }\n', i) + 4), g = html.match(/const izGercek=.*/)[0], olc = [{ samples: [{ value: 1, note: '' }] }];
  const V = { productions: [{ id: 1, work_order: '2091160902', op_no: 3, stock_code: 'A' }, { id: 2, work_order: '2091160902', op_no: 2, stock_code: 'A', sentetik: true }], mal_kabul: [{ rec_id: 7, seri: 'GEA26SA', sira: 11595, stok_kodu: 'S' }, { rec_id: 8, seri: 'GEA26SA', sira: 1, stok_kodu: 'S' }],
    control_records: [{ id: 1, stage: 'son', production_id: 1, vals: olc }, { id: 2, stage: 'son', production_id: 1, note: 'izleme-türet', vals: olc }, { id: 3, stage: 'son', production_id: 1, vals: [{ samples: [{ value: 1 }] }] }, { id: 4, stage: 'giris', mal_kabul_rec_id: 7, vals: olc }, { id: 5, stage: 'giris', mal_kabul_rec_id: 7, note: 'izleme-türet', vals: olc }] };
  const sb = { from: t => { let d = V[t]; const q = { select: () => q, limit: () => q, in: (k, a) => { d = d.filter(x => a.includes(x[k])); return q; }, then: r => r({ data: d }) }; return q; } };
  const metin = [], el = (t, a, ...c) => { c.forEach(x => typeof x === 'string' && metin.push(x)); return { append() {} }; };
  await new Function('sb', 'el', 'esc', 'fmtDate', 'izNo', 'STAGES', 'izNoOut', 'kayitAc', 'openGirisRecord', g + '\n' + kod + '\nreturn izNoErp;')(sb, el, x => x, x => x, { urt: () => 'U', lot: () => 'L' }, { son: 'Son Kontrol' }, { append() {} }, () => { }, () => { })('GEA26SA/11595', [{ tur: 'uretim', work_order: '2091160902' }]);
  const say = x => metin.filter(m => m === x).length; assert.deepStrictEqual([say('Üretim'), say('Son Kontrol'), say('Mal kabul'), say('GKK (giriş kalite)')], [1, 1, 1, 1]);
  console.log('izleme v2: tamam');
})().catch(e => { console.error(e); process.exit(1); });
