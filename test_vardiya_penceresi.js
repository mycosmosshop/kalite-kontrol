// Otomatik kontrol üretimi — vardiya penceresi ve kayıt düzenleme (kontrol saati / vardiya).
//   node test_vardiya_penceresi.js
// 1) runBulkAuto'daki pencere bloğu: tek vardiya → kontroller 08:00–18:00, gece → 20:00–08:00
// 2) Kayıt düzenleme modalında saat/vardiya alanı ARTIK her aşamada (yalnız giriş'te değil)
// 3) Sayfanın satır içi betiği sözdizimi hatasız ayrışıyor
const fs = require('fs'), assert = require('assert');
const html = fs.readFileSync(__dirname + '/kalite_kontrol.html', 'utf8');

// --- 1) Kontroller ÜRETİM saatinden: vardiya penceresi sıkıştırması YOK; son kontrol bitişten SONRA
assert(!html.includes('// VARDİYA PENCERESİ:'), 'vardiya sıkıştırması geri gelmiş');
assert(html.includes("const sonWhen=()=>new Date(end.getTime()+Math.round((1+Math.random()*4)*60000));"), 'son kontrol bitişten sonra değil');
const yard = html.slice(html.indexOf('function shiftHoursDef('), html.indexOf('// -- vardiya saatleri sonu'));
assert(yard.length > 100, 'vardiya saatleri bloğu bulunamadı');

// shiftForTime: varsayılan saatlerle eski davranış korunur (08–18 → 1, 21:00 → 2, 03:00 → 2)
let sft = new Function(yard + '\nreturn shiftForTime;')();
assert.strictEqual(sft(new Date('2026-09-24T08:00:00')), 1); assert.strictEqual(sft(new Date('2026-09-24T17:59:00')), 1);
assert.strictEqual(sft(new Date('2026-09-24T21:00:00')), 2); assert.strictEqual(sft(new Date('2026-09-24T03:00:00')), 2);

// KULLANICI TANIMLI saatler (kk_shift_hours): 1: 08–16, 2: 16–24, 3: 00–08 → pencere ve vardiya no buna göre
global.localStorage = { getItem: k => k === 'kk_shift_hours' ? JSON.stringify({ 1: ['08:00', '16:00'], 2: ['16:00', '00:00'], 3: ['00:00', '08:00'] }) : null, setItem() { } };
sft = new Function(yard + '\nreturn shiftForTime;')();
assert.strictEqual(sft(new Date('2026-09-24T17:00:00')), 2, '17:00 tanımlı 2. vardiyaya düşer');
assert.strictEqual(sft(new Date('2026-09-24T03:00:00')), 3, '03:00 tanımlı 3. vardiyaya düşer');
delete global.localStorage;

// seçilen vardiya kayda yazılır; düzenlemede 3. vardiya seçilebilir; saat kutuları var
assert(html.includes("if(shiftMode) recs.forEach(r=>{ r.shift=Number(shiftMode); });"), 'seçilen vardiya kayda yazılmıyor');
assert(html.includes("['3','3. vardiya']"), 'düzenlemede 3. vardiya yok');
assert(html.includes("localStorage.setItem('kk_shift_hours',JSON.stringify(cur))") && html.includes("n+'. vardiya çalışma saati'"), 'vardiya saat kutuları yok');

// --- 2) düzenleme modalı: alan her aşamada + vardiya seçici + saveEdit vardiyayı yazıyor
assert(!/if\(r\.stage==='giris' && canEdit\)\{\s*m\.append\(el\('div',\{class:'field'/.test(html), 'saat alanı hâlâ yalnız giriş aşamasında');
assert(html.includes("id:'er_shift'") && html.includes("if(vs && vs.value) patch.shift=Number(vs.value)"), 'vardiya seçici / kaydı yok');
assert(html.includes("runBulkAuto(scope,plan,cyc,regenCb.checked,fillEmptyCb.checked,status,go,who,allOpsCb.checked,opMap,virtCb.checked,shiftSel.value)"), 'shiftSel runBulkAuto’ya geçmiyor');

// --- 3) satır içi betikler ayrışıyor
[...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); } catch (e) { assert.fail('betik ' + i + ' sözdizimi: ' + e.message); } });
console.log('✔ kontroller üretim saatinden, son bitişten sonra + kontrol saati düzenleme: tüm kontroller geçti');
