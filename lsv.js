// Kontrol Planı — LeanSys görünümü (salt okuma). kalite_kontrol.html ve kontrol_plani.html ortak kullanır.
// Gerekenler (sayfada tanımlı): $, el, esc, fmtDate, planSorted, toast, sb, XLSX, ME, PROFILE.
// ====== LeanSys GÖRÜNÜMÜ (salt-okuma) — LeanSys ERP Plus "Kontrol Planı" ekranının benzeri ======
// Yalnız SELECT yapar: ham LeanSys tablosu (leansys_kontrol_plani, LeanSys sırası = id) yoksa control_plan_items.
const _LSV={list:[],sc:'',rows:[],hdr:{},sel:0};
const LSV_COLS=[ // [başlık, alan, tür(n=sayı sağa, c=onay kutusu, d=açılır kutu, t=metin), genişlik]
  ['Sıra No','sira_no','n',88],['Operasyon Kartı','operasyon_karti','d',88],['Operasyon No','op_no','d',88],
  ['Proses Kontrol','proses_kontrol','c',88],['Giriş Kalite','giris','c',88],['Son Kontrol','son_kontrol','c',88],
  ['Ölçülecek Değer','olculecek','t',88],['Nicel Hedef','hedef_nicel','n',88],['Nitel Hedef','hedef_nitel','t',88],
  ['Alt Limit','alt_limit','n',88],['Üst Limit','ust_limit','n',88],
  ['Örneklem Büyüklüğü','ornekleme_buyuklugu','n',88],['Örneklem Sıklığı','ornekleme_sikligi','n',88],['Son Kontrol Örneklem Sayısı','son_ornekleme','n',88],
  ['Üretim Ekipmanı','uretim_ekipman','t',88],['FMEA No','fmea_no','t',88],['Özel Karakteristik','ozel_kar','d',92],
  ['Kontrol Yöntemi','yontem','t',88],['Alternatif Kontrol Yöntemi','alt_yontem','t',88],['Acil Eylem Planı','acil_eylem','t',88],['Döf Planı','dof_plan','t',88]
];
const lsvNum=v=> (v==null||v==='')?'':(typeof v==='number'||/^-?\d+(\.\d+)?$/.test(String(v)))?String(v).replace('.',','):String(v);
function lsvFromItems(items){
  return planSorted(items).map(it=>({ sira_no:it.op_no, operasyon_karti:it.operasyon_karti, op_no:it.op_no,
    proses_kontrol:it.process_control!==false?1:0, giris:it.giris_kalite!==false?1:0, son_kontrol:it.final_control!==false?1:0,
    olculecek:it.measure_name, hedef_nicel:it.is_qualitative?null:it.target, hedef_nitel:it.is_qualitative?it.nitel_hedef:it.unit,
    alt_limit:it.lower_limit, ust_limit:it.upper_limit, ornekleme_buyuklugu:it.sample_size, ornekleme_sikligi:it.sampling_frequency,
    son_ornekleme:it.son_kontrol_ornekleme, uretim_ekipman:it.production_equipment, fmea_no:it.fmea_number, ozel_kar:it.special_characteristic,
    yontem:it.method, alt_yontem:it.backup_method, acil_eylem:it.emergency_action_plan, dof_plan:it.capa_plan, stok_adi:it.stock_name }));
}
function lsvCss(){
  if($('#lsvCss')) return;
  document.head.append(el('style',{id:'lsvCss'},`
#lsvOv{position:fixed;inset:0;z-index:9999;background:#fff;color:#000;font:12.5px "Segoe UI",Tahoma,Arial,sans-serif;display:flex;flex-direction:column}
#lsvOv *{box-sizing:border-box}
.lsv-solo .lsv-x,.lsv-solo .lsv-tab i{display:none}
.lsv-title{background:#2b2b2b;color:#fff;height:28px;display:flex;align-items:center;padding:0 0 0 12px;font-size:13px;flex:none}
.lsv-title .t{flex:1;text-align:center}.lsv-title .t span{color:#8db8ff}
.lsv-x{background:none;border:0;color:#fff;font-size:17px;cursor:pointer;height:28px;width:46px}.lsv-x:hover{background:#e81123}
.lsv-tabs{background:#f0f0f0;border-bottom:1px solid #c9c9c9;display:flex;align-items:flex-end;height:30px;padding-left:24px;flex:none}
.lsv-tab{border:1px solid #c9c9c9;border-bottom:0;padding:5px 12px;margin-bottom:-1px;margin-right:2px;background:#f0f0f0;color:#333;display:flex;gap:10px;align-items:center}
.lsv-tab.on{background:#fff;color:#000}.lsv-tab i{font-style:normal;color:#888;font-size:11px}
.lsv-tb{display:flex;align-items:stretch;background:#fff;border-bottom:1px solid #dadada;padding:4px 6px 3px;flex:none;overflow-x:auto}
.lsv-tb button{background:none;border:1px solid transparent;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;padding:2px 8px;font:14.5px "Segoe UI",Tahoma,sans-serif;color:#1e1e1e;cursor:pointer;white-space:nowrap}
.lsv-tb button .i{height:38px;display:flex;align-items:center}
.lsv-tb button:disabled{color:#1e1e1e;cursor:default}.lsv-tb button.gri{color:#8c8c8c}
.lsv-tb button:not(:disabled):hover{background:#e5f1fb;border-color:#cce4f7}
.lsv-sep{width:1px;background:#dadada;margin:4px 6px}
.lsv-hdr{display:grid;grid-template-columns:auto minmax(120px,190px) auto minmax(130px,215px) auto minmax(150px,245px) auto minmax(110px,150px) auto minmax(110px,150px) minmax(150px,1fr);gap:5px 5px;align-items:center;padding:8px 10px 7px;flex:none;white-space:nowrap}
.lsv-hdr label{color:#1e1e1e}
.lsv-f{position:relative;height:22px;border:1px solid #abadb3;background:#fff;padding:2px 4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:16px}
.lsv-f.dd{padding-right:34px}.lsv-f.dd::after{content:'▾';position:absolute;right:4px;top:1px;color:#666;font-size:12px}
.lsv-f.dd.s{padding-right:44px}.lsv-f.dd.s::before{content:'⌕';position:absolute;right:19px;top:-1px;color:#555;font-size:14px}
.lsv-f input{border:0;outline:0;font:inherit;width:100%;padding:0;background:transparent}
.lsv-rn{grid-row:2/4;grid-column:11;align-self:stretch;border:1px solid #abadb3;padding:2px 4px;font:inherit;resize:none;overflow:auto;background:#fff;color:#000}
.lsv-rnl{grid-column:11;text-align:right}
.lsv-gw{flex:1;overflow:auto;margin:0 10px;border:1px solid #a9a9a9;border-bottom:0;background:#fff;min-height:120px}
#lsvOv table.lsv-g{border-collapse:separate;border-spacing:0;table-layout:fixed;font-size:12.5px}
#lsvOv .lsv-g th.srt{cursor:pointer}#lsvOv .lsv-g th.srt:hover{background:#f0f5fb}#lsvOv .lsv-g th .lsv-ok{color:#3c6fc8;font-size:10px}
#lsvOv .lsv-g th .lsv-rz{position:absolute;top:0;right:-3px;width:7px;height:100%;cursor:col-resize;z-index:3}
#lsvOv .lsv-g th .lsv-rz:hover{background:rgba(60,111,200,.25)}
#lsvOv .lsv-g th{position:sticky;top:0;background:#fff;color:#5f5f5f;font-weight:400;font-size:12.5px;text-transform:none;letter-spacing:0;border-right:1px solid #dcdcdc;border-bottom:1px solid #c6c6c6;padding:2px 4px;height:74px;text-align:center;vertical-align:middle;z-index:2;white-space:normal;line-height:16px}
#lsvOv .lsv-g td{height:25px;vertical-align:middle;text-align:left;border-right:1px solid #e4e4e4;border-bottom:1px solid #e4e4e4;padding:0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:default}
#lsvOv .lsv-g td.n{text-align:right}#lsvOv .lsv-g td.c{text-align:center}
.lsv-g td.d{position:relative;padding-right:18px}.lsv-g td.d::after{content:'';position:absolute;right:6px;top:11px;border:4px solid transparent;border-top-color:#707070}
#lsvOv .lsv-g td.ind{color:#555;text-align:center;font-size:10px;padding:0}
.lsv-g tr.sel td{background:#eaf2fc}.lsv-g tr:hover td{background:#f4f8fd}.lsv-g tr.sel:hover td{background:#eaf2fc}
.lsv-cb{display:inline-block;width:14px;height:14px;border:1px solid #8a8a8a;background:#fff;vertical-align:middle;position:relative}
.lsv-cb.on::after{content:'';position:absolute;left:4px;top:1px;width:4px;height:8px;border:solid #444;border-width:0 1.6px 1.6px 0;transform:rotate(45deg)}
.lsv-nav{display:flex;align-items:center;gap:6px;padding:7px 10px;margin:0 10px 6px;border:1px solid #a9a9a9;color:#333;flex:none}
.lsv-nav button{background:none;border:0;color:#3c6fc8;font-size:13px;cursor:pointer;padding:0 3px}.lsv-nav button:hover{color:#123f8c}
.lsv-nav .k{margin:0 6px}
.lsv-stat{background:#f0f0f0;border-top:1px solid #c9c9c9;padding:5px 12px;display:flex;gap:24px;font-size:12.5px;flex:none}
@media print{
 @page{size:A4 landscape;margin:8mm}
 body.lsv-print>*:not(#lsvOv){display:none!important}
 body.lsv-print #lsvOv{position:static;display:block}
 body.lsv-print .lsv-title,body.lsv-print .lsv-tabs,body.lsv-print .lsv-tb,body.lsv-print .lsv-nav,body.lsv-print .lsv-stat{display:none!important}
 body.lsv-print .lsv-gw{overflow:visible;border:0;margin:0}
 body.lsv-print .lsv-hdr{zoom:.6}
 body.lsv-print table.lsv-g{zoom:.5}
 body.lsv-print .lsv-g th{position:static}
 body.lsv-print .lsv-g tr.sel td{background:#fff}
}`));
}
async function lsvLoad(sc){
  const [r1,r2]=await Promise.all([
    sb.from('leansys_kontrol_plani').select('*').eq('stok_kodu',sc).order('id'),
    sb.from('control_plan_headers').select('*').eq('stock_code',sc).maybeSingle()]);
  if(r1.error) throw r1.error;
  let rows=r1.data||[]; const H=(r2&&r2.data)||{};
  if(!rows.length){ const {data,error}=await sb.from('control_plan_items').select('*').eq('stock_code',sc); if(error) throw error; rows=lsvFromItems(data||[]); }
  const r0=rows[0]||{}; const lp=(_LSV.list||[]).find(p=>p.stock_code===sc)||{};
  rows.forEach((r,i)=>r._i=i);   // LeanSys sırası (sıralamayı kaldırınca geri dönülür)
  _LSV.sc=sc; _LSV.rows=rows; _LSV.sel=0; lsvSirala();
  _LSV.hdr={ 'Stok Kodu':sc, 'Stok Adı':r0.stok_adi||lp.stock_name||'', 'Kontrol Planı No':r0.plan_no||H.plan_no||'',
    'Cari Kartı':r0.cari_adi||H.customer||'', 'Kontrol Tipi':r0.tip||H.control_type||'', 'Revizyon No':r0.rev_no||H.rev_no||'',
    'İlgili Kişi':r0.ilgili_kisi||H.contact||'', 'Çekirdek Takım':r0.cekirdek_takim||H.core_team||'', 'Plan Onay Tarihi':fmtDate(r0.plan_onay||H.plan_approve_date),
    'Mühendislik Onay Tarihi':fmtDate(r0.muh_onay||H.eng_approve_date), 'Kalite Onay Tarihi':fmtDate(r0.klt_onay||H.quality_approve_date), 'Diğer Onay Tarihi':fmtDate(r0.diger_onay||H.other_approve_date),
    'Tolerans Tablosu':H.tolerance_table||'', 'Teknik Resim Rev. No':r0.tr_revno||H.tech_rev_no||'', 'Teknik Resim Rev. Tarihi':fmtDate(r0.tr_revtarih||H.tech_rev_date),
    'Revizyon Nedeni':H.rev_reason||'' };
}
function lsvKapat(){ if(window.LSV_SOLO&&$('#lsvOv')&&$('#lsvOv').querySelector('.lsv-tb')) return; const o=$('#lsvOv'); if(o) o.remove(); document.removeEventListener('keydown',lsvKey); document.body.style.overflow=''; }
function lsvKey(e){
  if(!$('#lsvOv')) return;
  if(e.key==='Escape'){ lsvKapat(); return; }
  if(e.target&&e.target.tagName==='INPUT') return;
  const m={ArrowDown:1,ArrowUp:-1,PageDown:20,PageUp:-20}[e.key]; if(m){ e.preventDefault(); lsvGit(_LSV.sel+m); }
}
function lsvGit(i){
  const n=_LSV.rows.length; if(!n) return; i=Math.max(0,Math.min(n-1,i));
  const trs=document.querySelectorAll('#lsvOv tbody tr'); const old=trs[_LSV.sel];
  if(old){ old.classList.remove('sel'); old.firstChild.textContent=''; }
  _LSV.sel=i; const tr=trs[i]; if(tr){ tr.classList.add('sel'); tr.firstChild.textContent='▶'; tr.scrollIntoView({block:'nearest'}); }
  const k=$('#lsvKayit'); if(k) k.textContent=`Kayıt ${i+1} / ${n}`;
}
function lsvExcel(){
  // Biçimli çıktı: başlık + LeanSys antet (4 satır × 4 alan) + kenarlıklı tablo. Ekranda görünen sırayla aktarır.
  const H=_LSV.hdr, N=LSV_COLS.length, enc=XLSX.utils.encode_cell;
  const ws={}, merges=[], ince={style:'thin',color:{rgb:'A6A6A6'}}, kenar={top:ince,bottom:ince,left:ince,right:ince};
  const font={name:'Calibri',sz:10};
  const yaz=(r,c,v,st,t)=>{ ws[enc({r,c})]={v:v==null?'':v,t:t||(typeof v==='number'?'n':'s'),s:st}; };
  const birlestir=(r,c1,c2,v,st)=>{ for(let c=c1;c<=c2;c++) yaz(r,c,c===c1?v:'',st); if(c2>c1) merges.push({s:{r,c:c1},e:{r,c:c2}}); };
  // 1. satır: başlık
  birlestir(0,0,N-1,'KONTROL PLANI',{font:{name:'Calibri',sz:14,bold:true},alignment:{horizontal:'center',vertical:'center'}});
  // 3–6. satır: antet — her alan: etiket 2 sütun + değer 3 sütun
  const ANTET=[
    ['Stok Kodu','Cari Kartı','İlgili Kişi','Mühendislik Onay Tarihi'],
    ['Stok Adı','Kontrol Tipi','Çekirdek Takım','Kalite Onay Tarihi'],
    ['Kontrol Planı No','Revizyon No','Plan Onay Tarihi','Diğer Onay Tarihi'],
    ['Tolerans Tablosu','Teknik Resim Rev. No','Teknik Resim Rev. Tarihi','Revizyon Nedeni']];
  const etSt={font:{...font,bold:true},fill:{fgColor:{rgb:'F2F2F2'}},border:kenar,alignment:{vertical:'center',wrapText:true}};
  const deSt={font,border:kenar,alignment:{vertical:'center',wrapText:true}};
  ANTET.forEach((satir,i)=>satir.forEach((k,j)=>{ const c=j*5, r=2+i; if(c+4>=N) return;
    birlestir(r,c,c+1,k,etSt); birlestir(r,c+2,j===satir.length-1?N-1:c+4,H[k]||'',deSt); }));   // son alan tablonun sağ kenarına kadar
  // 8. satır: sütun başlıkları, 9. satırdan itibaren veriler
  const R0=7;
  const bSt={font:{...font,bold:true},fill:{fgColor:{rgb:'D9D9D9'}},border:kenar,alignment:{horizontal:'center',vertical:'center',wrapText:true}};
  LSV_COLS.forEach((c,j)=>yaz(R0,j,c[0],bSt));
  _LSV.rows.forEach((r,i)=>LSV_COLS.forEach(([,f,t],j)=>{
    const st={font,border:kenar,alignment:{vertical:'center',horizontal:t==='n'?'right':t==='c'?'center':'left'}};
    let v=r[f];
    if(t==='c') v=(v===1||v===true)?'✓':'';
    else if(t==='n'&&v!=null&&v!==''&&!isNaN(Number(v))) v=Number(v);
    if((f==='op_no')&&v!=null&&v!==''&&!isNaN(Number(v))){ v=Number(v); st.alignment.horizontal='left'; }
    yaz(R0+1+i,j,v==null?'':v,st);
  }));
  const son=R0+_LSV.rows.length;
  ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:{r:son,c:N-1}});
  ws['!merges']=merges;
  ws['!autofilter']={ref:XLSX.utils.encode_range({s:{r:R0,c:0},e:{r:son,c:N-1}})};
  const GEN={olculecek:32,hedef_nitel:24,uretim_ekipman:26,yontem:16,alt_yontem:16,operasyon_karti:11,ozel_kar:11,fmea_no:11};
  ws['!cols']=LSV_COLS.map(c=>({wch:GEN[c[1]]||10}));
  ws['!rows']=[{hpt:24},{hpt:6},{hpt:30},{hpt:30},{hpt:30},{hpt:30},{hpt:8},{hpt:42}];
  const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Kontrol Planı');
  XLSX.writeFile(wb,`Kontrol_Plani_${_LSV.sc}.xlsx`);
}
function lsvYazdir(){ document.body.classList.add('lsv-print'); const off=()=>{ document.body.classList.remove('lsv-print'); window.removeEventListener('afterprint',off); }; window.addEventListener('afterprint',off); window.print(); setTimeout(off,1500); }
async function lsvAc(sc){
  lsvCss(); if(window.LSV_SOLO&&$('#lsvOv')) $('#lsvOv').remove(); lsvKapat(); if(window.LSV_SOLO) document.body.classList.add('lsv-solo');
  const ov=el('div',{id:'lsvOv'},el('div',{style:'padding:40px;color:#555'},'Yükleniyor…'));
  document.body.append(ov); document.body.style.overflow='hidden'; document.addEventListener('keydown',lsvKey);
  try{ await lsvLoad(sc); }catch(e){ ov.innerHTML=''; ov.append(el('div',{class:'lsv-title'},el('div',{class:'t'},'Kontrol Planı'),el('button',{class:'lsv-x',onclick:lsvKapat},'✕')),el('div',{style:'padding:30px;color:#c00'},'Okunamadı: '+(e.message||String(e)))); return; }
  lsvCiz();
}
// araç çubuğu sembolleri (32×32, LeanSys düğmelerine benzer renkli çizimler)
const LSV_IC=(()=>{
  const doc='<path d="M7 3h12l6 6v20H7z" fill="#fff" stroke="#8a9bb0" stroke-width="1.4"/><path d="M19 3v6h6" fill="#e3e9f1" stroke="#8a9bb0" stroke-width="1.4"/>';
  const prn=(x)=>'<rect x="9" y="4" width="14" height="9" fill="#fff" stroke="#7d8796"/><rect x="4" y="12" width="24" height="11" rx="2" fill="#6a63c0"/><rect x="4" y="12" width="24" height="4" rx="2" fill="#8c86d8"/><rect x="9" y="19" width="14" height="10" fill="#fff" stroke="#7d8796"/><path d="M11 22h10M11 25h8" stroke="#9aa3ae"/>'+(x||'');
  const S=b=>'<svg viewBox="0 0 32 32" width="34" height="34">'+b+'</svg>';
  return {
    yeni:S(doc+'<circle cx="21" cy="23" r="6.5" fill="#2f7fd8"/><path d="M21 19.5v7M17.5 23h7" stroke="#fff" stroke-width="2"/>'),
    kaydet:S('<path d="M4 4h20l4 4v20H4z" fill="#3b6fb6"/><rect x="9" y="4" width="13" height="8" fill="#e8eef7"/><rect x="18" y="5.5" width="2.5" height="5" fill="#3b6fb6"/><rect x="8" y="17" width="16" height="11" fill="#fff"/><path d="M10 20h12M10 23h12" stroke="#b9c6d8"/>'),
    sil:S('<path d="M7 7l18 18M25 7L7 25" stroke="#e0352b" stroke-width="5" stroke-linecap="round"/>'),
    kopyala:S('<path d="M4 2h11l4 4v16H4z" fill="#fff" stroke="#8a9bb0" stroke-width="1.3"/><path d="M12 9h11l5 5v16H12z" fill="#fff" stroke="#8a9bb0" stroke-width="1.3"/><path d="M15 17h9M15 20h9M15 23h9M15 26h6" stroke="#b6c1cf"/>'),
    yapistir:S('<rect x="5" y="6" width="20" height="23" rx="2" fill="#c9c9c9"/><rect x="10" y="3" width="10" height="6" rx="1.5" fill="#a9a9a9"/><path d="M13 13h13l3 3v14H13z" fill="#ececec" stroke="#b5b5b5"/>'),
    tolerans:S('<rect x="3" y="5" width="24" height="20" fill="#fff" stroke="#6f8fb8"/><rect x="3" y="5" width="24" height="5" fill="#5b8fd0"/><path d="M3 15h24M3 20h24M11 10v15M19 10v15" stroke="#9fb4cf"/><path d="M18 27l9-11 3 2.5-9 11-4 1z" fill="#f1a33a" stroke="#b56e10" stroke-width=".8"/>'),
    guncelle:S('<path d="M26 16a10 10 0 1 1-3-7.1" fill="none" stroke="#3fa34d" stroke-width="4.5" stroke-linecap="round"/><path d="M20 3l7 1.5-1.5 7z" fill="#3fa34d"/>'),
    yazdir:S(prn()),
    hizli:S(prn('<circle cx="24" cy="8" r="6" fill="#38a84a"/><path d="M21 8l2.2 2.2L27 6" stroke="#fff" stroke-width="2" fill="none"/>')),
    onizleme:S(doc+'<circle cx="17" cy="16" r="6" fill="#d6ecfb" stroke="#2f7fd8" stroke-width="2.5"/><path d="M21.5 20.5l6 6" stroke="#2f7fd8" stroke-width="3.5" stroke-linecap="round"/>'),
    excelIc:S('<path d="M2 8h10l3 3h15v17H2z" fill="#e3a72f"/><path d="M2 13h28v15H2z" fill="#f7c95c"/><path d="M16 4v10M12 10l4 4 4-4" stroke="#2f7fd8" stroke-width="2.4" fill="none"/>'),
    excelDis:S(doc.replace('M7 3h12l6 6v20H7z','M10 3h12l6 6v20H10z').replace('M19 3v6h6','M22 3v6h6')+'<rect x="2" y="5" width="15" height="8" fill="#1f8a45"/><text x="9.5" y="11.6" font-size="6.2" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">XLSX</text><rect x="14" y="20" width="12" height="9" rx="1" fill="#3b6fb6"/><rect x="16.5" y="20" width="7" height="3.5" fill="#e8eef7"/>')
  };
})();
// başlığa tıkla: artan → azalan → LeanSys sırası (sıralama tarayıcıda kalır, veriye dokunmaz)
_LSV.sort=null;
function lsvSirala(){
  const S=_LSV.sort, rows=_LSV.rows;
  if(!S){ rows.sort((a,b)=>a._i-b._i); return; }
  const col=LSV_COLS.find(c=>c[1]===S.f), sayi=col&&(col[2]==='n'||col[2]==='c'||S.f==='op_no');
  const bos=v=>v==null||v==='';
  rows.sort((a,b)=>{ const x=a[S.f], y=b[S.f];
    if(bos(x)||bos(y)) return bos(x)&&bos(y)?a._i-b._i:(bos(x)?1:-1);   // boşlar hep sonda
    const r=sayi&&!isNaN(Number(x))&&!isNaN(Number(y)) ? Number(x)-Number(y) : String(x).localeCompare(String(y),'tr',{numeric:true,sensitivity:'base'});
    return (r*S.dir)||(a._i-b._i); });
}
function lsvBaslikTik(f){
  const S=_LSV.sort; _LSV.sort = !S||S.f!==f ? {f,dir:1} : S.dir===1 ? {f,dir:-1} : null;
  lsvSirala(); const gw=$('#lsvOv .lsv-gw'), sl=gw?gw.scrollLeft:0; lsvCiz(); const g2=$('#lsvOv .lsv-gw'); if(g2) g2.scrollLeft=sl;
}
function lsvCiz(){
  const ov=$('#lsvOv'); if(!ov) return; ov.innerHTML='';
  const H=_LSV.hdr, rows=_LSV.rows, sc=_LSV.sc;
  ov.append(el('div',{class:'lsv-title'},el('span',{},'Kalite Kontrol · salt görünüm'),
    el('div',{class:'t'},`Kontrol Planı (${sc})`),
    el('button',{class:'lsv-x',title:'Kapat (Esc)',onclick:lsvKapat},'✕')));
  ov.append(el('div',{class:'lsv-tabs'},el('div',{class:'lsv-tab on'},`Kontrol Planı (${sc})`,el('i',{style:'cursor:pointer',title:'Kapat',onclick:lsvKapat},'✕'))));
  const B=(i,t,fn)=>el('button',{disabled:!fn,title:fn?t:'Bu görünümde kullanılamaz (salt görünüm)',onclick:fn||null},el('span',{class:'i',html:LSV_IC[i]}),t);
  ov.append(el('div',{class:'lsv-tb'},
    B('yeni','Yeni'),B('kaydet','Kaydet'),B('sil','Sil'),el('div',{class:'lsv-sep'}),
    B('kopyala','Kopyala'),(b=>(b.classList.add('gri'),b))(B('yapistir','Yapıştır')),el('div',{class:'lsv-sep'}),
    B('tolerans','Tolerans Tablosu'),B('guncelle','Toleransları Güncelle'),el('div',{class:'lsv-sep'}),
    B('yazdir','Yazdır',lsvYazdir),B('hizli','Hızlı Yazdır',lsvYazdir),B('onizleme','Önizleme',lsvYazdir),el('div',{class:'lsv-sep'}),
    B('excelIc','Excel’den İçeri Aktar'),B('excelDis','Excel Dışarı Aktar',lsvExcel)));
  // antet: 3 satır × 5 alan + sağda Revizyon Nedeni
  const F=(k,cls)=>el('div',{class:'lsv-f'+(cls?' '+cls:''),title:H[k]||''},H[k]||'');
  const dl=el('datalist',{id:'lsvDl'}); (_LSV.list||[]).slice(0,5000).forEach(p=>dl.append(el('option',{value:p.stock_code},p.stock_name||'')));
  const stokInp=el('input',{value:sc,list:'lsvDl',title:'Başka plan aç: stok kodunu yaz/seç',
    onchange:async e=>{ const v=e.target.value.trim(); if(v&&v!==sc){ try{ await lsvLoad(v); lsvCiz(); }catch(er){ toast(esc(er.message||String(er)),'err'); } } }});
  const L=t=>el('label',{},t+':');
  ov.append(el('div',{class:'lsv-hdr'},
    L('Stok Kodu'),el('div',{class:'lsv-f dd s'},stokInp,dl), L('Cari Kartı'),F('Cari Kartı','dd s'), L('İlgili Kişi'),F('İlgili Kişi'),
      L('Mühendislik Onay Tarihi'),F('Mühendislik Onay Tarihi','dd'), L('Tolerans Tablosu'),F('Tolerans Tablosu','dd'), el('label',{class:'lsv-rnl'},'Revizyon Nedeni:'),
    L('Stok Adı'),F('Stok Adı','dd s'), L('Kontrol Tipi'),F('Kontrol Tipi','dd'), L('Çekirdek Takım'),F('Çekirdek Takım'),
      L('Kalite Onay Tarihi'),F('Kalite Onay Tarihi','dd'), L('Teknik Resim Rev. No'),F('Teknik Resim Rev. No'),
    el('textarea',{class:'lsv-rn',readonly:true},H['Revizyon Nedeni']||''),
    L('Kontrol Planı No'),F('Kontrol Planı No'), L('Revizyon No'),F('Revizyon No'), L('Plan Onay Tarihi'),F('Plan Onay Tarihi','dd'),
      L('Diğer Onay Tarihi'),F('Diğer Onay Tarihi','dd'), L('Teknik Resim Rev. Tarihi'),F('Teknik Resim Rev. Tarihi','dd')));
  // ızgara
  // sütun genişlikleri: başlığın sağ kenarından fareyle sürükle (çift tık = içeriğe sığdır); tarayıcıda hatırlanır
  let W={}; try{ W=JSON.parse(localStorage.getItem('lsv_w')||'{}'); }catch(e){}
  const wOf=c=>W[c[1]]||c[3];
  const cols=LSV_COLS.map(c=>el('col',{style:`width:${wOf(c)}px`}));
  const tb=el('table',{class:'lsv-g'});
  const toplam=()=>{ tb.style.width=(75+LSV_COLS.reduce((a,c)=>a+wOf(c),0))+'px'; };
  const setW=(i,w)=>{ const c=LSV_COLS[i]; W[c[1]]=Math.max(30,Math.round(w)); cols[i].style.width=W[c[1]]+'px'; toplam(); };
  const kaydetW=()=>{ try{ localStorage.setItem('lsv_w',JSON.stringify(W)); }catch(e){} };
  toplam();
  tb.append(el('colgroup',{},el('col',{style:'width:28px'}),el('col',{style:'width:47px'}),...cols));
  tb.append(el('thead',{},el('tr',{},el('th',{}),el('th',{}),...LSV_COLS.map((c,i)=>el('th',{class:'srt',title:'Tıkla: sırala (artan / azalan / LeanSys sırası)',onclick:()=>lsvBaslikTik(c[1])},c[0],
    _LSV.sort&&_LSV.sort.f===c[1]?el('span',{class:'lsv-ok'},_LSV.sort.dir===1?' ▲':' ▼'):'',
    el('span',{class:'lsv-rz',title:'Sürükle: genişlet/daralt · Çift tık: içeriğe sığdır',onclick:e=>e.stopPropagation(),
      onmousedown:e=>{ e.preventDefault(); e.stopPropagation(); const x0=e.clientX, w0=wOf(c); document.body.style.cursor='col-resize';
        const mv=ev=>setW(i,w0+ev.clientX-x0);
        const up=()=>{ document.removeEventListener('mousemove',mv); document.removeEventListener('mouseup',up); document.body.style.cursor=''; kaydetW(); };
        document.addEventListener('mousemove',mv); document.addEventListener('mouseup',up); },
      ondblclick:e=>{ e.stopPropagation(); const cv=document.createElement('canvas').getContext('2d'); cv.font='12.5px "Segoe UI",Tahoma,Arial,sans-serif';
        let m=0; _LSV.rows.forEach(r=>{ const v=r[c[1]]; if(v!=null) m=Math.max(m,cv.measureText(c[2]==='n'?lsvNum(v):String(v)).width); });
        setW(i,Math.max(60,m+(c[2]==='d'?28:14))); kaydetW(); }}))))));
  const body=el('tbody');
  rows.forEach((r,i)=>{
    const tds=LSV_COLS.map(([,f,t])=>{
      if(t==='c') return el('td',{class:'c'},el('span',{class:'lsv-cb'+(r[f]===1||r[f]===true?' on':'')}));
      const v=t==='n'?lsvNum(r[f]):(r[f]==null?'':String(r[f]));
      return el('td',{class:t==='n'?'n':t==='d'?'d':'',title:v},v);
    });
    body.append(el('tr',{onclick:()=>lsvGit(i)},el('td',{class:'ind'},''),el('td',{class:'c'},el('span',{class:'lsv-cb'})),...tds));
  });
  if(!rows.length) body.append(el('tr',{},el('td',{colspan:String(LSV_COLS.length+2),style:'text-align:center;color:#777;height:40px'},'Bu stok için kontrol planı satırı yok.')));
  tb.append(body);
  ov.append(el('div',{class:'lsv-gw'},tb));
  const N=(t,ti,fn)=>el('button',{title:ti,onclick:fn},t);
  ov.append(el('div',{class:'lsv-nav'},
    N('⏮','İlk kayıt',()=>lsvGit(0)),N('⏪','Önceki sayfa',()=>lsvGit(_LSV.sel-20)),N('◀','Önceki kayıt',()=>lsvGit(_LSV.sel-1)),
    el('span',{class:'k',id:'lsvKayit'},`Kayıt ${rows.length?1:0} / ${rows.length}`),
    N('▶','Sonraki kayıt',()=>lsvGit(_LSV.sel+1)),N('⏩','Sonraki sayfa',()=>lsvGit(_LSV.sel+20)),N('⏭','Son kayıt',()=>lsvGit(rows.length-1))));
  ov.append(el('div',{class:'lsv-stat'},el('span',{},'Hoşgeldiniz; '+((PROFILE&&(PROFILE.full_name||PROFILE.email))||(ME&&ME.email)||'')),
    el('span',{},'Salt görünüm — bu ekrandan değişiklik yapılamaz'),el('span',{style:'margin-left:auto'},`${rows.length} kayıt`)));
  lsvGit(0);
}
