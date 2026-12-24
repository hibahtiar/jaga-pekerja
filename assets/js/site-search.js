/* =====================================================================
   PENCARIAN GABUNGAN (Beranda, panel Cari di semua halaman, Hitung iuran, 404)
   Satu kotak pencarian untuk:
   1. Layanan & panduan        → data/layanan.js
   2. Pekerjaan BPU            → data/bpu-pekerjaan.js  (deep link ?pekerjaan=)
   3. Jenis usaha PU / Jakon   → data/kamus-usaha-pu.js + finder-engine.js (?q=)
   4. Arahan segmen (BPU/PMI/Jakon) dari lexicon kamus
   Kamus & mesin dimuat otomatis bila belum ada di halaman.

   Cara kerja singkat:
   - Kata layanan ("klaim", "daftar", "formulir"…) dicocokkan dulu ke indeks layanan.
   - Sisa kata (entitas) dicari sebagai pekerjaan BPU dan jenis usaha PU.
   - Niat + entitas digabung: "daftar ojol" → Daftar BPU; "iuran bengkel" → Simulasi PU.
   - Panduan SIPP (sipp/data/sipp-data.js) ikut dicari: tutorial, langkah, masalah umum, dan istilah.
   - Kalimat berangka ("warung kopi 3 orang gaji 2,5 juta") dibaca: jumlah pekerja dan upah dibawa
     ke simulator yang sudah terisi.
   - V8: hasil teratas tampil sebagai satu JAWABAN di blok hijau, sisanya baris biasa.
     Usaha + upah  → angka iuran ketiga ukuran usaha (tarif: assets/js/tarif.js)
     Usaha/pekerjaan yang bisa dua jalur → "Siapa yang akan dihitung?" (karyawan / bekerja sendiri)
     Layanan & Panduan SIPP → judul, kalimat jawaban (hanya bila terverifikasi), dan tombolnya.
     Entri layanan ber-"tombol" di urutan bawah berupa tautan index.html?q=<kunci> yang membuka kartunya.
   ===================================================================== */
(function(){
  'use strict';
  var SH = window.SH;
  var ROMAN = ['','I','II','III','IV','V'];
  var engPromise = null, eng = null, prepared = false;

  function toSet(a){ var o = {}; a.forEach(function(x){ o[x] = 1; }); return o; }
  /* kata sambung/sapaan yang diabaikan saat mencocokkan layanan dan entitas */
  var SERVICE_STOP = toSet(['saya','aku','kami','kita','anda','mau','ingin','cara','bagaimana','gimana','yang','di','ke','dari','pada','untuk','bagi','dengan','dan','atau','apa','apakah','bisa','bisakah','tolong','dong','nya','info','informasi','tentang','bpjs','ketenagakerjaan','bpjstk','jamsostek','kerja','bekerja','sebagai','jadi','ini','itu','ada','agar','supaya','sudah','belum','mohon','minta','gak','nggak','tidak','kalau','kalo','bagaimanakah','dimana','mana','setelah','sesudah','sebelum','saat','ketika','telah','akan','harus','perlu','boleh','dapat','lagi','masih',
    /* bahasa obrolan */ 'sy','gmn','gmana','bgmn','sih','deh','ya','kak','pak','bu','min','pake','pakai','ga','tdk','udah','blm','gw','gue','pengen','nih','tuh','kah','utk','dgn','yg','sm','aja','saja']);
  /* niat: mendaftar, menghitung iuran, klaim */
  var INTENT_DAFTAR = toSet(['daftar','pendaftaran','mendaftar','daftarkan','didaftarkan','registrasi','gabung','ikut']);
  var INTENT_HITUNG = toSet(['iuran','simulasi','hitung','menghitung','berapa','biaya','tarif','kalkulator','premi','bayar']);
  var INTENT_KLAIM = toSet(['klaim','cair','cairkan','pencairan','mencairkan','santunan']);
  var DAFTAR_DOC = { pu:'daftar-pu', bpu:'daftar-bpu', jakon:'daftar-jakon', pmi:'daftar-pmi' };
  var KAT_ICON = { 'Simulasi':'calculator', 'Hitung iuran':'calculator', 'Pendaftaran':'userplus', 'Klaim':'wallet', 'Administrasi':'users', 'SIPP':'monitor', 'Panduan SIPP':'monitor', 'JMO':'smartphone',
    'Formulir':'file', 'Peraturan':'scale', 'Kontak':'headset', 'Kanal resmi':'external', 'Program':'shield', 'Segmen peserta':'layers', 'Pengelola':'settings' };

  function load(src){ return SH.loadScript ? SH.loadScript(src) : new Promise(function(res, rej){ var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function(){ rej(new Error('Gagal memuat ' + src)); }; document.head.appendChild(s); }); }
  function ensureEngine(){
    if(eng) return Promise.resolve(eng);
    if(!engPromise){
      var form = window.FORMULIR ? Promise.resolve() : load('data/formulir.js').catch(function(){});                              // tanpa daftar formulir: kartu umum tetap ada
      var tarif = window.TARIF ? Promise.resolve() : load('assets/js/tarif.js').catch(function(){});                                // tanpa tarif: kartu tampil tanpa angka
      var sipp = (window.SIPP && window.SIPP.tutorial) ? Promise.resolve() : load('sipp/data/sipp-data.js').then(function(){ return Promise.all([ load('sipp/data/sipp-peta.js'), load('sipp/data/sipp-video.js') ]); }).catch(function(){});   // tanpa Panduan SIPP pun pencarian tetap jalan
      engPromise = Promise.all([
        (window.KAMUS_USAHA_PU ? Promise.resolve() : load('data/kamus-usaha-pu.js'))
          .then(function(){ return window.createFinderEngine ? null : load('assets/js/finder-engine.js'); }),
        sipp, tarif, form
      ]).then(function(){ eng = window.createFinderEngine(window.KAMUS_USAHA_PU); SH.isi.pasang(); prepare(); return eng; });
      engPromise.catch(function(){ engPromise = null; });
    }
    return engPromise;
  }
  function containsSeq(hay, needle){
    if(!needle.length || needle.length > hay.length) return false;
    outer: for(var i = 0; i <= hay.length - needle.length; i++){
      for(var j = 0; j < needle.length; j++) if(hay[i+j] !== needle[j]) continue outer;
      return true;
    }
    return false;
  }
  /* beda satu huruf (tambah, hapus, atau ganti) */
  function mirip(a, b){
    if(a === b) return true;
    var la = a.length, lb = b.length; if(Math.abs(la - lb) > 1 || lb < 5) return false;
    var i = 0, j = 0, beda = 0;
    while(i < la && j < lb){
      if(a[i] === b[j]){ i++; j++; continue; }
      if(++beda > 1) return false;
      if(la > lb) i++; else if(lb > la) j++; else { i++; j++; }
    }
    return beda + (la - i) + (lb - j) <= 1;
  }
  function stemSet(tokens){ var s = new Set(); tokens.forEach(function(t){ eng.stems(t).forEach(function(x){ s.add(x); }); }); return s; }
  function clean(tokens){ return tokens.filter(function(t){ return !SERVICE_STOP[t]; }); }

  /* ---------- formulir resmi: satu kartu untuk setiap berkas di data/formulir.js ---------- */
  function formulirDocs(){
    var F = window.FORMULIR, o = []; if(!F) return o;
    F.kelompok.forEach(function(g){ g.isi.forEach(function(x){
      if(x.isi){ o.push({ id:'form-' + x.id, formulir:true, kat:'Formulir', judul:x.judul + ' (' + x.nomor + ')', kunci:x.kata[0], status:'terverifikasi', diperiksa:F.diperiksa, desc:'Dapat diisi di sini, lalu dicetak.', kata:x.kata.concat(x.kata.slice(0, 4).map(function(k){ return 'isi ' + k; })),
        jawab:'Silakan isi di sini, unduh sebagai PDF, lalu cetak dan serahkan ke petugas. Isian Anda tidak disimpan.',
        tombol:[ { label:'Isi formulirnya', page:'isi', hash:x.id }, { label:'Unduh yang kosong', url:SH.tautanFormulir(x) } ] }); return; }
      o.push({ id:'form-' + x.id, formulir:true, kat:'Formulir', judul:x.judul + ' (' + x.nomor + ')', kunci:x.kata[0], status:'terverifikasi', diperiksa:F.diperiksa, desc:'Dari situs resmi BPJS Ketenagakerjaan.', kata:x.kata,
        jawab:'Berkasnya dibuka dari situs resmi BPJS Ketenagakerjaan. Setelah diisi, mohon diserahkan ke kantor cabang.',
        tombol:[ { label:'Unduh formulir', url:SH.tautanFormulir(x) }, x.ke ? { label:'Syarat dan dokumen', page:'program', hash:x.ke } : { label:'Formulir lain', page:'formulir' } ] });
    }); });
    return o;
  }

  /* ---------- persiapan indeks ---------- */
  var SERVICES = [], BYID = {}, JOBS = [], SITE_TOK = new Set(), SIPP_IDX = [], SIPP_SYN = {}, SIPP_STAT = null;
  function prepare(){
    if(prepared) return; prepared = true;
    prepSipp();
    ((window.LAYANAN_INDEX || {}).docs || []).concat(formulirDocs()).forEach(function(d){
      var kata = (d.kata || []).map(function(k){ return eng.canon(k); }).filter(function(k){ return k.length; });
      var title = d.formulir ? [] : eng.canon(d.judul);   // kartu formulir hanya dicocokkan lewat katanya
      var toks = new Set(); kata.forEach(function(k){ k.forEach(function(t){ toks.add(t); }); }); title.forEach(function(t){ toks.add(t); });
      toks.forEach(function(t){ SITE_TOK.add(t); });
      var x = { d: d, kata: kata, toks: toks, stems: stemSet(Array.from(toks)) };
      SERVICES.push(x); BYID[d.id] = x;
    });
    ((window.BPU_PEKERJAAN || {}).groups || []).forEach(function(g){
      g.jobs.forEach(function(j){
        var kata = (j.kata || []).concat([j.label]).map(function(k){ return clean(eng.canon(k)); }).filter(function(k){ return k.length; });
        kata.forEach(function(k){ k.forEach(function(t){ SITE_TOK.add(t); }); });
        JOBS.push({ g: g, j: j, kata: kata });
      });
    });
  }

  /* ---------- Panduan SIPP: tutorial, langkah, masalah umum, istilah ----------
     Dibaca dari window.SIPP (sipp/data/sipp-data.js). Pengaturan kata ada di LAYANAN_INDEX.sipp. */
  function prepSipp(){
    var S = window.SIPP, cfg = (window.LAYANAN_INDEX || {}).sipp || {};
    if(!S || !S.tutorial) return;
    var ok = toSet(((S.verifikasi || {}).tutorial) || []), tambah = cfg.tambahKata || {}, ic = cfg.istilah || {};
    var key = function(k){ return eng.canon(k).join(' '); };
    var buang = toSet((cfg.buangKata || []).map(key));
    var lewati = toSet((ic.lewati || []).map(key));
    var svcKata = {}; ((window.LAYANAN_INDEX || {}).docs || []).forEach(function(d){ (d.kata || []).forEach(function(k){ svcKata[key(k)] = 1; }); });
    Object.keys(S.sinonim || {}).forEach(function(k){ SIPP_SYN[key(k)] = (S.sinonim[k] || []).map(key); });
    function mk(kind, t, kata, extra){
      var kk = kata.map(function(k){ return eng.canon(k); }).filter(function(k){ return k.length && !buang[k.join(' ')]; });
      var toks = new Set(); kk.forEach(function(k){ k.forEach(function(x){ toks.add(x); SITE_TOK.add(x); }); });
      return Object.assign({ kind:kind, t:t, kata:kk, toks:toks, stems:stemSet(Array.from(toks)), ok: !!ok[t.id] }, extra || {});
    }
    var n = { tutorial:0, langkah:0, gagal:0, istilah:0, video:0, menu:0 };
    S.tutorial.forEach(function(t){
      SIPP_IDX.push(mk('tutorial', t, [t.judul].concat(t.kata || [], tambah[t.id] || []))); n.tutorial++;
      (t.langkah || []).forEach(function(l, i){ SIPP_IDX.push(mk('langkah', t, [l.judul], { n:i + 1, l:l })); n.langkah++; });
      if(ok[t.id]) (t.gagal || []).forEach(function(g){ SIPP_IDX.push(mk('gagal', t, [g[0]], { g:g })); n.gagal++; });
    });
    (S.video || []).forEach(function(v){
      var kk = ['video ' + v.judul].concat((v.kata || []).map(function(k){ return 'video ' + k; }));
      SIPP_IDX.push(mk('video', { id:'' }, kk, { v:v })); n.video++;
    });
    ((S.peta || {}).menu || []).forEach(function(m){
      if(svcKata[key(m.nama)]) return;      // "Klaim" dan "Laporan" tetap milik layanan situs utama
      SIPP_IDX.push(mk('menu', { id:'' }, ['menu ' + m.nama + ' sipp', 'menu ' + m.nama, m.nama + ' sipp', m.nama], { m:m })); n.menu++;
    });
    (S.istilah || []).forEach(function(it){
      var term = it[0]; if(lewati[key(term)]) return;
      var kata = [term, 'apa itu ' + term, 'arti ' + term, 'istilah ' + term];
      if(term.indexOf('/') >= 0) term.split('/').forEach(function(p){ p = p.trim(); if(p.length >= 3 && !svcKata[key(p)] && /[A-Z0-9]{2}/.test(p)) kata.push(p); });
      SIPP_IDX.push(mk('istilah', { id:'' }, kata, { term:term, def:it[1], ke:(ic.tutorial || {})[term] })); n.istilah++;
    });
    SIPP_STAT = n;
  }

  /* ---------- skor layanan ----------
     frasa: 100 bila sama persis; 30–75 bila frasa kata kunci terkandung di kueri; 25 bila kueri awalan frasa.
     cakupan: porsi kata kueri (tanpa kata sambung) yang dikenal dokumen, dikuadratkan agar cakupan penuh unggul. */
  function scoreService(x, q, o){
    var phrase = 0, used = [];
    x.kata.forEach(function(k){
      var kt = k.join(' ');
      if(kt === q.text){ phrase = 100; used.push(k); }
      else if(k.length <= q.toks.length && containsSeq(q.toks, k)){
        phrase = Math.max(phrase, 30 + 15 * Math.min(k.length, 3) * Math.min(1, k.length / q.n)); used.push(k);
      }
      // Panduan SIPP: kueri utuh terkandung di judul langkah/masalah ("otp tidak masuk" di "Kode OTP tidak masuk")
      else if(o && o.rev && q.n >= 2 && containsSeq(k, q.toks)) phrase = Math.max(phrase, 40 + 15 * Math.min(q.toks.length, 3) * q.toks.length / k.length);
      else if(q.text.length >= 3 && kt.indexOf(q.text) === 0) phrase = Math.max(phrase, 25);
    });
    var hit = 0, n = 0;
    q.toks.forEach(function(t){
      if(SERVICE_STOP[t]) return; n++;
      if(x.toks.has(t)) hit++;
      else if(o && o.syn && (SIPP_SYN[t] || []).some(function(s){ return x.toks.has(s); })) hit += 0.9;
      else if(o && o.syn && t.length >= 5 && Array.from(x.toks).some(function(s){ return mirip(t, s); })) hit += 0.8;   // salah ketik ringan: "pasword"
      else { var ok = false; eng.stems(t).forEach(function(s){ if(x.stems.has(s)) ok = true; }); if(ok) hit += 0.8; }
    });
    var cov = n ? hit / n : 0;
    if(phrase === 0 && cov < 0.85) return null;
    return { score: phrase + 80 * cov * cov, exact: phrase === 100, used: used, phrase: phrase };
  }

  /* ---------- jenis usaha PU (mesin Business Finder) ----------
     Koreksi ejaan mesin PU diabaikan bila kata itu sebenarnya kata layanan/pekerjaan
     (mis. "sipp" jangan dikoreksi menjadi "siap"). */
  function puSearch(text){
    var res = eng.search(text), guard = 0;
    while(res.corrected && res.corrected.length && guard++ < 3){
      var bad = res.corrected.filter(function(c){ return SITE_TOK.has(c.from); }).map(function(c){ return c.from; });
      if(!bad.length) break;
      var rest = eng.canon(text).filter(function(t){ return bad.indexOf(t) < 0; });
      if(!rest.length) return null;
      text = rest.join(' '); res = eng.search(text);
    }
    res.text = text;
    return res;
  }

  /* ---------- pekerjaan BPU ---------- */
  function scoreJob(x, toks){
    var text = toks.join(' '), best = 0;
    x.kata.forEach(function(k){
      var kt = k.join(' '), s = 0;
      if(kt === text) s = 95;
      else if(k.length >= 2 && containsSeq(toks, k)) s = Math.min(90, 60 + 10 * k.length);
      else if(k.length === 1 && toks.indexOf(k[0]) >= 0) s = 58;
      if(s > best) best = s;
    });
    return best;
  }
  function matchJobs(toks, res){
    var hits = [];
    JOBS.forEach(function(x){
      var s = scoreJob(x, toks);
      if(!s && res && res.analysis && res.analysis.corrected.length) s = Math.max(0, scoreJob(x, clean(res.analysis.mean)) - 5);
      if(s > 0) hits.push({ x: x, s: s });
    });
    return hits.sort(function(a, b){ return b.s - a.s || a.x.j.label.length - b.x.j.label.length; });
  }

  /* skor & hasil Panduan SIPP. Langkah dan masalah hanya muncul bila kuerinya cukup spesifik (≥ 2 kata). */
  var HRD_TOK = toSet(['sipp','tk','karyawan','pegawai','perusahaan','hrd','personalia']);
  function sippItems(q, exactSvc, usedTok){
    if(!SIPP_IDX.length) return [];
    var hrd = q.toks.some(function(t){ return HRD_TOK[t]; }), jmo = q.toks.indexOf('jmo') >= 0, out = [];
    SIPP_IDX.forEach(function(x){
      var sub = x.kind === 'langkah' || x.kind === 'gagal';
      if(sub && q.n < 2) return;
      var r = scoreService(x, q, { syn:true, rev:sub });
      if(!r) return;
      if((x.kind === 'istilah' || x.kind === 'menu') && !r.exact) return;
      if(x.kind === 'video' && q.toks.indexOf('video') < 0) return;      // video tersendiri hanya bila memang dicari; panduan terkait tetap menampilkan videonya
      var sc = r.score + (hrd ? 20 : 0) - (jmo ? 60 : 0) + (x.kind === 'istilah' ? 5 : 0);
      if(sub){ if(r.score < 80) return; sc += x.kind === 'gagal' ? 40 : 25; if(!r.phrase) sc -= 20; }
      // kata yang sama persis dengan layanan situs utama ("hitung iuran") tetap dimenangkan layanan itu
      if(exactSvc && !r.exact) sc = Math.min(sc, sub ? 90 : 150);
      // kata yang sudah dijawab Panduan SIPP tidak ditebak lagi sebagai jenis usaha ("otp tidak masuk")
      if(sc >= 140 && usedTok) q.toks.forEach(function(t){ if(x.toks.has(t)) usedTok[t] = 1; });
      out.push(sippItem(x, sc, r.exact));
    });
    return out;
  }
  function plain(t){ return String(t || '').replace(/\[\[|\]\]/g, ''); }
  /* Panduan SIPP V8: nomor langkah sama dengan urutan di sipp-data.js; langkah tambahan (SIPP.peta.tambahan) tidak ikut dihitung */
  function sippTambahan(t){ return (((window.SIPP || {}).peta || {}).tambahan || {})[t.id] || []; }
  function sippJumlah(t){ return t.langkah.length - sippTambahan(t).length; }
  function sippVideo(id){ return ((window.SIPP || {}).video || []).filter(function(v){ return (v.panduan || []).indexOf(id) >= 0; })[0] || null; }
  function videoUrl(v){ return 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + (v.mulai ? '&t=' + v.mulai + 's' : ''); }
  function sippItem(x, score, exact){
    var t = x.t, P = function(h){ return { page:'sipp', hash:h }; };
    var full = { label:'Semua langkah', page:'sipp', hash:'s-' + t.id };
    var it = { type:'sipp', card:true, icon:'monitor', score:score, exact:exact, sipp:x.kind };
    if(x.kind === 'tutorial') return Object.assign(it, { id:'sipp-' + t.id, kat:'Panduan SIPP', judul:t.judul, href:SH.url('sipp', null, 't-' + t.id),
      desc:t.ringkas, teks:t.ringkas + ' ' + sippJumlah(t) + ' langkah' + (t.menit ? ', sekitar ' + t.menit + ' menit' : '') + '.',
      tombol:[ Object.assign({ label:'Mulai langkah 1' }, P('t-' + t.id + '/1')), full ], video:sippVideo(t.id) });
    if(x.kind === 'video') return Object.assign(it, { id:'sipp-video-' + x.v.id, kat:'Video tutorial SIPP', judul:x.v.judul, icon:'play', href:videoUrl(x.v), ext:true, desc:'Video, dibuka di YouTube.', teks:'',
      tombol:[ { label:'Tonton videonya', url:videoUrl(x.v) } ].concat((x.v.panduan || []).slice(0, 1).map(function(id){ return Object.assign({ label:'Panduan bergambar' }, P('t-' + id)); })), video:x.v });
    if(x.kind === 'menu') return Object.assign(it, { id:'sipp-menu-' + x.m.id, kat:'Panduan SIPP · Peta menu', judul:'Menu ' + x.m.nama, href:SH.url('sipp', null, 'peta/' + x.m.id), desc:x.m.guna || 'Letaknya di menu kiri SIPP.', teks:x.m.guna || 'Letaknya di menu kiri SIPP. Keterangannya menyusul.',
      tombol:[ Object.assign({ label:'Lihat letaknya' }, P('peta/' + x.m.id)) ].concat((x.m.panduan || []).slice(0, 1).map(function(id){ return Object.assign({ label:'Buka panduannya' }, P('t-' + id)); })) });
    if(x.kind === 'langkah'){
      var ekstra = sippTambahan(t).indexOf(x.n) >= 0;
      return Object.assign(it, { id:'sipp-' + t.id + '-' + x.n, kat:'Panduan SIPP · ' + t.judul, judul:(ekstra ? '' : 'Langkah ' + x.n + ': ') + x.l.judul,
        href:SH.url('sipp', null, 't-' + t.id + '/' + x.n), desc:plain(x.l.teks), teks:plain(x.l.teks),
        tombol:[ Object.assign({ label:ekstra ? 'Lihat caranya' : 'Buka langkah ' + x.n }, P('t-' + t.id + '/' + x.n)), full ] });
    }
    var kunci = x.kata.length ? x.kata[0].join(' ') : '';
    if(x.kind === 'gagal') return Object.assign(it, { id:'sipp-' + t.id + '-masalah', kat:'Panduan SIPP · Masalah', judul:x.g[0], icon:'alert',
      href:SH.url('home', { q:kunci }), desc:x.g[1], teks:x.g[1],
      tombol:[ Object.assign({ label:'Panduan: ' + t.judul }, P('t-' + t.id)) ].concat(x.g[2] ? [ Object.assign({ label:'Hubungi pembina' }, P('pembina')) ] : []) });
    var ke = x.ke, T = ke && ke.charAt(0) !== '#' ? (window.SIPP.tutorial || []).filter(function(y){ return y.id === ke; })[0] : null;
    return Object.assign(it, { id:'sipp-istilah', kat:'Istilah SIPP', judul:x.term, icon:'book', href:SH.url('home', { q:kunci }), desc:x.def, teks:x.def,
      tombol:(T ? [ Object.assign({ label:'Panduan: ' + T.judul }, P('t-' + T.id)) ] : ke ? [ Object.assign({ label:'Buka di Panduan SIPP' }, P(ke.slice(1))) ] : [])
        .concat([ Object.assign({ label:'Kamus istilah SIPP' }, P('istilah')) ]) });
  }

  /* ---------- kalimat berangka: jumlah pekerja & upah/penghasilan ----------
     "warung kopi 3 orang gaji 2,5 juta" → { tk:3, upah:2500000, sisa:'warung kopi' } */
  var SATUAN = { juta:1e6, jt:1e6, ribu:1e3, rb:1e3, k:1e3 };
  function bacaAngka(raw){
    var r = { tk:0, upah:0, harian:false, ada:false }, s = ' ' + String(raw).toLowerCase().replace(/\s+/g, ' ') + ' ';
    s = s.replace(/(\d{1,4})\s*(orang|org|pekerja|karyawan|pegawai|buruh|tenaga kerja|tk)\b/g, function(m, n){ r.tk = +n; r.ada = true; return ' '; });
    s = s.replace(/\b(karyawan|pekerja|pegawai|buruh)(nya)?\s*(ada\s*)?(\d{1,4})(?![\d.,]|\s*(juta|jt|ribu|rb|k)\b)/g, function(m, w, a, b, n){ r.tk = +n; r.ada = true; return ' '; });
    s = s.replace(/(gaji|upah|penghasilan|pendapatan|gajinya|upahnya|penghasilannya)?\s*(rp\.?\s*)?(\d+(?:[.,]\d+)*)\s*(juta|jt|ribu|rb|k)?\b(\s*(per|\/|se)\s*(bulan|bln|hari)\b|\s*(sebulan|sehari|perbulan|perhari)\b)?/g,
      function(m, w, rp, num, unit, per){
        var v = unit ? parseFloat(num.replace(',', '.')) * SATUAN[unit] : parseInt(num.replace(/[.,]/g, ''), 10);
        var harian = !!(per && /hari/.test(per));
        if(!(unit || rp || w || v >= 10000) || !(v >= (harian ? 20000 : 100000))) return m;   // "rp16.800" (nominal iuran) bukan upah
        r.upah = Math.round(v); r.ada = true; r.harian = harian;
        return ' ';
      });
    r.sisa = s.replace(/\b(gaji|upah|penghasilan|pendapatan|umr|umk|ump|sebulan|per bulan|perbulan|dengan|dan|jumlah|sebanyak|total)\b/g, ' ').replace(/[,;]/g, ' ').replace(/\s+/g, ' ').trim();
    return r;
  }
  function rp(n){ return 'Rp' + Math.round(n).toLocaleString('id-ID'); }
  function besar(t){ t = String(t || '').trim(); return t.charAt(0).toUpperCase() + t.slice(1); }
  function minUpah(){ return ((SH.config.simulasi || {}).minUpahPU) || 0; }
  function hitungKartu(out, ang){
    var u = out.usaha, j = out.job, upah = ang.harian ? 0 : ang.upah, T = window.TARIF;
    var isi = function(o){ if(upah) o.upah = upah; if(ang.tk) o.tk = ang.tk; return o; };
    var rinci = [ ang.tk ? ang.tk + ' pekerja' : '', upah ? 'upah ' + rp(upah) : '' ].filter(Boolean).join(', ');
    if(j && (!u || u.bpuFirst || out.jobScore >= 95)){
      var qb = { pekerjaan:j.id }; if(upah) qb.penghasilan = upah;
      var it = { type:'hitung', card:true, kat:'Pekerja Mandiri/Informal', judul:j.label, icon:'calculator', score:400, href:SH.url('bpu', qb), desc:'',
        teks:ang.harian ? 'Mohon isi penghasilan sebulan, bukan harian.' : '', tombol:[ { label:upah ? 'Lihat rinciannya' : 'Hitung iurannya', page:'bpu', query:qb }, { label:'Ganti pekerjaan', page:'bpu' } ] };
      var h = upah && T ? T.bpuHitung(upah, { sektor:(j.policySector || (out.jobGrup || {}).policySector), govPaid:false, jht:false }) : null;
      if(h){ it.angka = { satu:h.adjustedJkk + h.adjustedJkm, coret:h.activePolicy ? h.normalJkk + h.normalJkm : 0, sampai:h.activePolicy ? h.activePolicy.valid_to : '' }; it.teks = 'Penghasilan ' + rp(upah) + ' sebulan'; }
      return it;
    }
    if(!u && out.usahaRagu){
      var qr = isi({ q:out.usahaRagu.text });
      return { type:'hitung', card:true, kat:'Pekerja Badan Usaha', judul:besar(out.usahaRagu.text), icon:'calculator', score:400, href:SH.url('pu', qr), desc:'', tanya:true,
        teks:(rinci ? besar(rinci) + ' sudah kami catat. ' : '') + 'Mohon pilih kegiatan usahanya.', tombol:[ { label:'Pilih kegiatan usaha', page:'pu', query:qr } ] };
    }
    if(u){
      var e = u.e, qp = isi({ id:e.id }), nama = u.klaster ? u.klaster.label : besar(u.text), rendah = upah && upah < minUpah();
      var kartu = { type:'hitung', card:true, kat:'Pekerja Badan Usaha', judul:nama, icon:'calculator', score:400, href:SH.url('pu', qp), desc:'',
        teks:ang.harian ? 'Mohon isi upah sebulan, bukan harian.' : rendah ? 'Upah di bawah ' + rp(minUpah()) + ' sebulan mohon dikonsultasikan dengan petugas kami.' : rinci ? besar(rinci) : '',
        tombol:[ { label:upah ? 'Lihat rinciannya' : 'Isi upahnya', page:'pu', query:qp }, { label:'Ganti jenis usaha', page:'pu', query:{ q:u.text } } ] };
      if(upah && !rendah && T) kartu.angka = { baris:T.puBanding(e.group, upah, ang.tk || 1).map(function(x){ return { label:x.id === 'mediumlarge' ? 'Menengah/besar' : 'Usaha ' + x.label.toLowerCase(), total:x.total, href:SH.url('pu', Object.assign({}, qp, { skala:x.url })) }; }), ragu:u.viaInferred };
      return kartu;
    }
    return null;
  }
  function hitungUmum(ang, score){
    var upah = ang.harian ? 0 : ang.upah, qp = {}, qb = {};
    if(upah){ qp.upah = upah; qb.penghasilan = upah; } if(ang.tk) qp.tk = ang.tk;
    var t = [ ang.tk ? ang.tk + ' pekerja' : '', ang.upah ? (ang.harian ? 'upah harian ' : 'upah ') + rp(ang.upah) : '' ].filter(Boolean).join(', ');
    return { type:'hitung', card:true, kat:'Hitung iuran', judul:'Untuk pekerjaan atau usaha apa?', icon:'calculator', score:score || 50, href:SH.url('simulasi'), desc:'',
      teks:(t ? besar(t) + ' sudah kami catat. ' : '') + 'Contoh: warung kopi 3 orang upah 2,5 juta.',
      tombol:[ { label:'Pekerja Badan Usaha', page:'pu', query:qp } ].concat(ang.tk ? [] : [ { label:'Pekerja Mandiri/Informal', page:'bpu', query:qb } ]).concat([ { label:'Proyek atau migran', page:'simulasi' } ]) };
  }
  /* tombol kartu yang menuju simulator diberi pilihan yang sudah dikenali (pekerjaan BPU / jenis usaha PU) dan dipindah ke depan */
  function konteks(out, ang){
    var j = out.job, u = out.usaha, upah = ang.harian ? 0 : ang.upah;
    if(!j && !u && !upah) return;
    out.items.forEach(function(i){
      if(!i.card || i.type !== 'layanan' || !i.d.tombol) return;
      var lead = -1, tb = i.d.tombol.map(function(t, k){
        if(t.page === 'bpu' && (j || upah)){ if(j) lead = k; return Object.assign({}, t, { query:Object.assign(j ? { pekerjaan:j.id } : {}, upah ? { penghasilan:upah } : {}) }); }
        if(t.page === 'pu' && !t.query && u && !u.bpuFirst){ lead = k; return Object.assign({}, t, { query:Object.assign({ id:u.e.id }, upah ? { upah:upah } : {}, ang.tk ? { tk:ang.tk } : {}) }); }
        return t;
      });
      if(lead > 0) tb.unshift(tb.splice(lead, 1)[0]);
      i.tombol = tb;
    });
  }

  /* entri indeks layanan → hasil. Entri ber-"tombol" adalah kartu jawaban (tautannya membuka kartu itu di beranda). */
  function svcItem(d, score, exact){
    var card = !!(d.tombol && d.tombol.length);
    return { type:'layanan', id:d.id, kat:d.kat, judul:d.judul, desc:d.desc, score:score, exact:exact, d:d, card:card,
      icon: d.ikon || KAT_ICON[d.kat] || 'chevron', ext: !card && !!d.ext,
      href: card ? SH.url('home', { q:d.kunci || d.judul.toLowerCase() }) : d.ext ? SH.link(d.ext) : SH.url(d.page, d.query, d.hash) };
  }

  /* ---------- pencarian ---------- */
  function search(raw){
    var out = { query: raw, items: [], hints: [], tips: [] };
    raw = SH.isi.arahkan(raw);
    var ang = bacaAngka(raw);
    if(ang.ada){ out.angka = ang; raw = ang.sisa; }
    var toks = eng.canon(raw);
    if(!toks.length){
      if(ang.ada) out.items.push(hitungUmum(ang));
      return out;
    }
    var q = { toks: toks, text: toks.join(' '), n: clean(toks).length || 1 };
    var hasDaftar = toks.some(function(t){ return INTENT_DAFTAR[t]; });
    var hasHitung = toks.some(function(t){ return INTENT_HITUNG[t]; });
    var hasKlaim = toks.some(function(t){ return INTENT_KLAIM[t]; });
    var usedTok = {}, exactService = false;

    // 1) layanan & panduan
    SERVICES.forEach(function(x){
      var r = scoreService(x, q);
      if(!r) return;
      var d = x.d;
      if(r.exact) exactService = true;
      r.used.forEach(function(k){ k.forEach(function(t){ usedTok[t] = 1; }); });
      out.items.push(svcItem(d, r.score, r.exact));
    });

    // 1b) Panduan SIPP
    sippItems(q, exactService, usedTok).forEach(function(i){ out.items.push(i); if(i.exact) exactService = true; });

    // 2) arahan segmen dari kueri utuh
    var full = eng.search(raw);
    out.hints = full.hints || []; out.tips = full.tips || [];
    var hint = {}; out.hints.forEach(function(h){ hint[h.id] = h; });

    // 3) entitas: kata yang tersisa setelah kata layanan, niat, dan kata sambung dibuang
    var etoks = toks.filter(function(t){ return !SERVICE_STOP[t] && !INTENT_DAFTAR[t] && !INTENT_HITUNG[t] && !usedTok[t]; });
    var res = etoks.length ? puSearch(etoks.join(' ')) : null;
    var jobHits = etoks.length ? matchJobs(etoks, res) : [];
    var seg = {}, segScore = {};   // segmen yang terdeteksi → keyakinan 0..1 & skor entitas utamanya

    jobHits.slice(0, 2).forEach(function(h, k){
      out.items.push({ type:'bpu', kat:'Pekerja Mandiri/Informal', judul:h.x.j.label, entity:true, icon:'user',
        desc:'Hitung iuran untuk yang bekerja sendiri',
        score:h.s, href:SH.url('bpu', {pekerjaan:h.x.j.id}) });
      if(k === 0){ seg.bpu = h.s >= 95 ? 1 : 0.7; segScore.bpu = h.s; out.job = h.x.j; out.jobGrup = h.x.g; out.jobScore = h.s; }
    });

    if(res && res.status === 'generic' && res.generic){
      out.umum = res.generic;
      out.items.push({ type:'pu', kat:'Pekerja Badan Usaha', judul:'Mohon sebutkan jenis usahanya', entity:true, icon:'building',
        desc:res.generic.message.replace(/\s*Contohnya:?$/, '') + ' Contoh: ' + res.generic.examples.slice(0, 4).join(', ') + '.', score:50, href:SH.url('pu', {q:res.text}) });
    } else if(res && res.status === 'route'){
      out.items.push({ type:'pu', kat:'Pekerja Proyek', judul:'Hitung iuran proyek konstruksi', entity:true, icon:'helmet', jakon:true,
        desc:'Dari nilai proyek atau total upah pekerja', score:90, href:SH.url('pu', {view:'konstruksi'}) });
      seg.jakon = 1; segScore.jakon = 90;
    } else if(res && ['strong','consensus','weak','question'].indexOf(res.status) >= 0 && (res.candidates.length || res.question)){
      var top = res.candidates[0] || {}, e = top.e, pu;
      var fix = (res.corrected || []).length ? ' Ejaan disesuaikan: ' + res.corrected.map(function(c){ return c.from + ' → ' + c.to; }).join(', ') + '.' : '';
      out.res = res;
      var base = { type:'pu', kat:'Pekerja Badan Usaha', href:SH.url('pu', {q:res.text}), entity:true, status:res.status, icon:'building' };
      var kerja = /^occupation_/.test((res.question || {}).rule || '');
      if(res.status === 'question'){
        pu = Object.assign(base, { judul:besar(res.text) + (kerja ? ': pilih tempat bekerjanya' : ': pilih kegiatan usahanya'),
          desc:res.question.title + fix, score:74, tanya:true });
      } else {
        var sameAll = res.candidates.length > 1 && res.candidates.every(function(c){ return c.e.group === e.group; });
        var kl = top.cluster;   // klaster inferensi, mis. "Jasa pendidikan" → kategori terdekat di Lampiran I
        pu = Object.assign(base, { judul:kl ? kl.label : besar(res.text),
          desc:'Hitung iuran karyawan · risiko kerja ' + String(e.risk_label || '').toLowerCase() + ' (' + String(e.jkk_percent).replace('.', ',') + ')' + fix,
          score: res.status === 'strong' ? 88 : res.status === 'consensus' ? 82 : 52 });
      }
      var bpuFirst = !!(hint.bpu && jobHits.length);   // kueri bernuansa pekerja mandiri: PU jadi alternatif
      if(bpuFirst) pu.score = Math.min(pu.score, jobHits[0].s - 1);
      // kueri campuran ("lupa kata sandi jmo", "beasiswa anak sekolah"): kata layanan (bukan niat) sudah terpakai,
      // jadi tebakan jenis usaha yang masih ragu (question/weak) hanya jadi alternatif di bawah
      var svcUsed = Object.keys(usedTok).some(function(t){ return !INTENT_DAFTAR[t] && !INTENT_HITUNG[t] && !INTENT_KLAIM[t]; });
      var mixedWeak = svcUsed && (res.status === 'question' || res.status === 'weak');
      if(mixedWeak) pu.score = Math.min(pu.score, 40);
      var weak = res.status === 'weak';
      if((pu.score >= 50 || mixedWeak) && !(weak && (exactService || (bpuFirst && jobHits[0].s >= 95)))){
        out.items.push(pu);
        if(res.status === 'strong' || res.status === 'consensus') out.usaha = { e:e, text:res.text, bpuFirst:bpuFirst, viaInferred:!!top.viaInferred, klaster:kl || null };
        else if(!bpuFirst && !mixedWeak) out.usahaRagu = { text:res.text };
        if(!bpuFirst && !mixedWeak){ seg.pu = { strong:0.9, consensus:0.8, question:0.6, weak:0.4 }[res.status]; segScore.pu = pu.score; }
      }
    }

    // 3b) pekerjaan yang juga bisa dijalani mandiri (mis. guru → guru les privat): tawarkan simulasi BPU sebagai alternatif
    var occ = res && res.occupation;
    if(occ && occ.bpu && !jobHits.some(function(h){ return h.x.j.id === occ.bpu; })){
      var bj = JOBS.filter(function(x){ return x.j.id === occ.bpu; })[0];
      var puTop = out.items.filter(function(i){ return i.type === 'pu'; })[0];
      if(bj) out.jobAlt = bj;
      if(bj) out.items.push({ type:'bpu', kat:'Pekerja Mandiri/Informal', judul:bj.j.label, entity:true, icon:'user',
        desc:'Hitung iuran untuk yang bekerja sendiri',
        score:puTop ? puTop.score - 8 : 56, href:SH.url('bpu', {pekerjaan:bj.j.id}) });
    }

    // 4) arahan segmen sebagai hasil bila belum terwakili
    if(hint.pmi){
      seg.pmi = 1; segScore.pmi = 80;
      if(!out.items.some(function(i){ return i.href.indexOf(SH.url('pmi')) === 0; }))
        out.items.push({ type:'hint', kat:'Pekerja Migran', judul:'Hitung iuran pekerja migran', desc:'Untuk yang akan atau sedang bekerja di luar negeri', score:80, href:SH.url('pmi'), entity:true, icon:'plane' });
    }
    if(hint.bpu && !jobHits.length){
      seg.bpu = seg.bpu || 0.6; segScore.bpu = segScore.bpu || 66;
      out.items.push({ type:'hint', kat:'Pekerja Mandiri/Informal', judul:'Hitung iuran pekerja mandiri/informal', desc:'Untuk yang bekerja atau berusaha sendiri', score:66, href:SH.url('bpu'), entity:true, icon:'user' });
    }
    if(hint.jakon){
      seg.jakon = seg.jakon || 0.6; segScore.jakon = segScore.jakon || 64;
      if(!out.items.some(function(i){ return i.href.indexOf('view=konstruksi') >= 0; }))
        out.items.push({ type:'hint', kat:'Pekerja Proyek', judul:'Hitung iuran proyek konstruksi', desc:'Dari nilai proyek atau total upah pekerja', score:64, href:SH.url('pu', {view:'konstruksi'}), entity:true, icon:'helmet' });
    }

    // 5) niat + entitas
    if(hasDaftar){
      Object.keys(seg).forEach(function(s){
        var x = BYID[DAFTAR_DOC[s]]; if(!x) return;
        var d = x.d, sc = 120 + 30 * seg[s], it = svcItem(d, sc, false);
        var cur = out.items.filter(function(i){ return i.href === it.href; })[0];
        if(cur) cur.score = Math.max(cur.score, sc);
        else out.items.push(it);
      });
    }
    if(hasHitung) out.items.forEach(function(i){ if(i.entity) i.score += 60; });
    // "klaim ojol": panduan klaim tetap di atas; entitas hanya memperjelas segmen
    if(hasKlaim) out.items.forEach(function(i){ if(i.kat === 'Klaim') i.score += 45; });
    // 6) kalimat berangka: kartu "Perkiraan iuran" dengan simulator yang sudah terisi
    if(ang.ada && (ang.upah || ang.tk)) out.items.push(hitungKartu(out, ang) || hitungUmum(ang, out.items.length ? 300 : 50));
    // 7) kartu jawaban memakai konteks pencarian: "daftar ojol" → tombol Hitung iuran BPU dengan ojol terpilih
    konteks(out, ang);
    // urutkan & buang duplikat tautan
    var seen = {};
    out.items = out.items.sort(function(a, b){ return b.score - a.score; }).filter(function(i){
      if(!i.href || seen[i.href]) return false; seen[i.href] = 1; return true;
    }).slice(0, 6);
    return out;
  }

  /* ---------- tampilan V8: satu jawaban di blok hijau, sisanya baris ---------- */
  var E = function(x){ return SH.esc(x); };
  function aksi(tb){
    if(!tb || !tb.length) return '';
    return '<div class="sh-aksi">' + tb.map(function(t, k){
      var cls = k ? 'sh-kedua' : 'sh-utama is-putih';
      if(t.aksi === 'konsul') return '<button type="button" class="' + cls + '" data-ask="1">' + E(t.label) + '</button>';
      return '<a class="' + cls + '"' + SH.aAttrs(t) + '>' + E(t.label) + (SH.isExternal(t) ? ' ' + SH.icon('external', 'xs') : '') + '</a>';
    }).join('') + '</div>';
  }
  function opsi(list){
    return '<div class="sh-opsi">' + list.map(function(o){
      return '<a href="' + E(o.href) + '"><span class="t">' + E(o.label) + (o.ket ? '<small>' + E(o.ket) + '</small>' : '') + '</span>' + (o.nilai ? '<b>' + E(o.nilai) + '</b>' : '') + SH.icon('chevron', 'sm') + '</a>';
    }).join('') + '</div>';
  }
  function blokJawab(o){
    return '<section class="sh-blok sh-jawab">' + (o.atas ? '<p class="ket">' + E(o.atas) + '</p>' : '') + '<h2' + (o.angka ? ' class="is-angka"' : '') + '>' + o.judul + '</h2>' +
      (o.ket ? '<p class="ket">' + o.ket + '</p>' : '') + (o.isi || '') + aksi(o.tombol) + '</section>' + (o.kaki ? '<p class="sh-kecil">' + E(o.kaki) + '</p>' : '');
  }
  function risiko(e){ return 'risiko kerja ' + String(e.risk_label || '').toLowerCase() + ', ' + String(e.jkk_percent).replace('.', ','); }
  function mulaiBpu(j, grup){
    var T = window.TARIF; if(!T) return null;
    var h = T.bpuHitung(0, { sektor:j.policySector || (grup || {}).policySector, govPaid:false, jht:false });
    return h ? { n:h.adjustedJkk + h.adjustedJkm, p:h.activePolicy } : null;
  }
  function jalurProyek(){ return [ { label:'Tenaga kerja proyek', ket:'Harian, borongan, atau musiman', href:SH.url('pu', { view:'konstruksi' }) }, { label:'Karyawan tetap perusahaan konstruksi', ket:'Dihitung sebagai Pekerja Badan Usaha', href:SH.url('pu', { id:'G5-005' }) } ]; }
  /* usaha/pekerjaan yang bisa dua jalur: punya karyawan yang digaji, atau bekerja sendiri */
  function duaJalur(out){
    var u = out.usaha, j = out.job || (out.jobAlt && out.jobAlt.j), gr = out.jobGrup || (out.jobAlt && out.jobAlt.g);
    if(u && !j){   // usaha kecil yang lazim dijalankan sendiri (LAYANAN_INDEX.mandiri): tawarkan juga jalur mandiri
      var id = ((window.LAYANAN_INDEX || {}).mandiri || {})[u.e.id], x = id && JOBS.filter(function(z){ return z.j.id === id; })[0];
      if(x){ j = x.j; gr = x.g; }
    }
    if(!u || !j) return null;
    var occ = (out.res || {}).occupation, m = mulaiBpu(j, gr), nama = u.klaster ? u.klaster.label : besar(u.text);
    return { judul:E(nama), ket:'Siapa yang akan dihitung iurannya?', isi:opsi([
      { label:'Karyawan yang menerima upah', ket:(occ && occ.tempat ? 'Bekerja di ' + occ.tempat : 'Pekerja Badan Usaha') + ' · ' + risiko(u.e), href:SH.url('pu', { id:u.e.id }) },
      { label:'Saya yang bekerja sendiri', ket:'Pekerja Mandiri/Informal' + (m ? ' · mulai ' + rp(m.n) + ' sebulan' : ''), href:SH.url('bpu', { pekerjaan:j.id }) }
    ]), pakai:['pu', 'bpu'] };
  }
  function tanyaKartu(out){
    var r = out.res; if(!r || !r.question || r.question.type === 'pick') return null;
    var list = r.question.options.map(function(o){
      var z = eng.resolveOption(r, o.index) || {}, q = { q:r.text, jawab:o.index };
      if(z.entry) q = { id:z.entry };
      else if(z.action === 'route_to_jasa_konstruksi_review') q = { view:'konstruksi' };
      if(out.angka){ if(out.angka.upah && !out.angka.harian) q.upah = out.angka.upah; if(out.angka.tk) q.tk = out.angka.tk; }
      return { label:o.label, ket:o.example ? 'Misalnya ' + o.example : '', href:SH.url('pu', q) };
    });
    var j = out.job || (out.jobAlt && out.jobAlt.j);
    if(j) list.push({ label:'Bekerja sendiri, tanpa pemberi kerja', ket:'Pekerja Mandiri/Informal', href:SH.url('bpu', { pekerjaan:j.id }) });
    return { judul:E(besar(r.text)), ket:E(r.question.title), isi:opsi(list), pakai:['pu', 'bpu'] };
  }
  function kartu(out){
    var i = out.items[0], d = i.d, a = i.angka;
    if(i.type === 'hitung'){
      if(a && a.baris) return { judul:'Mulai ' + rp(a.baris[0].total) + ' per bulan', ket:E(i.judul + ', ' + i.teks.charAt(0).toLowerCase() + i.teks.slice(1)), isi:opsi(a.baris.map(function(b){ return { label:b.label, nilai:rp(b.total), href:b.href }; })),
        kaki:'Silakan pilih ukuran usahanya untuk melihat rincian. Angka ini perkiraan, bukan tagihan.' + (a.ragu ? ' Kategori usaha ini akan dipastikan petugas kami.' : '') };
      if(a) return { atas:i.judul, angka:true, judul:rp(a.satu) + ' <small>per bulan</small>', ket:(a.coret ? 'Sudah termasuk keringanan 50% sampai ' + E(SH.fmtDate(a.sampai)) + '. ' : '') + E(i.teks), tombol:i.tombol, kaki:'Angka ini perkiraan, bukan tagihan.' };
      if(i.tanya){ var t = tanyaKartu(out); if(t){ t.ket = E(i.teks); return t; } }
      return { judul:E(i.judul), ket:E(i.teks), tombol:i.tombol };
    }
    if(i.type === 'pu' || i.type === 'bpu'){
      if(out.umum && i.type === 'pu') return { judul:'Mohon sebutkan jenis usahanya', ket:E(out.umum.message.replace(/\s*Contohnya:?$/, '')), isi:'<div class="sh-contoh">' + out.umum.examples.slice(0, 5).map(function(x){ return '<button type="button" data-q="' + E(x) + '">' + E(x) + '</button>'; }).join('') + '</div>' };
      if(i.jakon) return { judul:'Proyek konstruksi', ket:'Siapa yang akan dihitung iurannya?', isi:opsi(jalurProyek()) };
      if(i.type === 'pu' && !i.tanya){ var dua = duaJalur(out); if(dua) return dua; }
      if(i.tanya || (out.res && out.res.status === 'question')){ var k = tanyaKartu(out); if(k) return k; }
      if(i.type === 'bpu' && out.job){
        var m = mulaiBpu(out.job, out.jobGrup);
        return { atas:out.job.label, angka:!!m, judul:m ? 'Mulai ' + rp(m.n) + ' <small>per bulan</small>' : E(out.job.label), ket:'Pekerja Mandiri/Informal. ' + (m && m.p ? 'Sudah termasuk keringanan 50% sampai ' + E(SH.fmtDate(m.p.valid_to)) + '.' : 'Besarnya mengikuti penghasilan.'),
          tombol:[ { label:'Hitung iurannya', page:'bpu', query:{ pekerjaan:out.job.id } }, out.usaha ? { label:'Untuk karyawan saya', page:'pu', query:{ id:out.usaha.e.id } } : { label:'Cara daftar', page:'home', query:{ q:'daftar bpu' } } ], pakai:out.usaha ? ['pu'] : [] };
      }
      if(out.usaha) return { judul:E(out.usaha.klaster ? out.usaha.klaster.label : besar(out.usaha.text)), ket:E((out.usaha.viaInferred ? 'Kategori terdekat: ' : '') + out.usaha.e.official_name + '. ' + besar(risiko(out.usaha.e)) + ' dari upah.'),
        tombol:[ { label:'Hitung iuran karyawan', page:'pu', query:{ id:out.usaha.e.id } }, { label:'Pilih usaha lain', page:'pu', query:{ q:out.usaha.text } } ], kaki:out.usaha.viaInferred ? 'Kategori usaha ini akan dipastikan petugas kami saat pendaftaran.' : '' };
      return { judul:E(i.judul), ket:E(i.desc), tombol:[ { label:'Hitung iurannya', url:i.href } ] };
    }
    if(i.card){
      var ok = !d || d.status === 'terverifikasi', teks = d ? (d.jawab && (ok || SH.pengelola) ? E(d.jawab) + (ok ? '' : ' ' + SH.statusBadge(d.status, d.diperiksa)) : E(d.desc || '')) : E(i.teks || '');
      return { atas:i.type === 'sipp' ? i.kat : '', judul:E(i.judul), ket:teks, isi:i.video ? videoHtml(i.video) : d && d.id === 'sipp-video' ? ((window.SIPP || {}).video || []).map(videoHtml).join('') : '', tombol:i.tombol || d.tombol };
    }
    return { judul:E(i.judul), ket:E(i.desc || ''), tombol:[ i.ext ? { label:'Buka situs resmi', url:i.href } : { label:'Buka halaman', url:i.href } ] };
  }
  /* video tutorial SIPP: sampul dari YouTube dan judulnya */
  function videoHtml(v){
    return '<a class="sh-video" href="' + E(videoUrl(v)) + '" target="_blank" rel="noopener noreferrer"><span class="sampul"><img src="https://i.ytimg.com/vi/' + encodeURIComponent(v.id) + '/hqdefault.jpg" width="480" height="360" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><i>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></i></span><span class="t"><b>' + E(v.judul) + '</b><small>Video' + (v.kanal ? ' dari ' + E(v.kanal) : '') + ', di YouTube</small></span></a>';
  }
  function barisHtml(i){
    return '<a href="' + E(i.href) + '"' + (i.ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '><span class="t">' + E(i.judul) + '<small>' + E(i.type === 'layanan' ? (i.desc || i.kat) : i.kat) + '</small></span>' + SH.icon(i.ext ? 'external' : 'chevron', 'sm') + '</a>';
  }
  function render(box, out, opts){
    if(!out.query || !out.query.trim()){ box.innerHTML = ''; box.classList.remove('show'); if(opts && opts.onRender) opts.onRender(out); return; }
    var h = '';
    if(out.items.length){
      var k = kartu(out), sisa = out.items.slice(1).filter(function(i){ return !(k.pakai && k.pakai.indexOf(i.type) >= 0) && !(out.items[0].type === 'hitung' && (i.type === 'pu' || i.type === 'bpu')); }).slice(0, 4);
      h = blokJawab(k) + (sisa.length ? '<h3 class="sh-hasil-judul">Mungkin juga yang Anda cari</h3><div class="sh-baris sh-hasil">' + sisa.map(barisHtml).join('') + '</div>' : '');
    } else {
      h = '<section class="sh-kosong"><h2>Mohon maaf, “' + E(out.query) + '” belum kami temukan</h2><p>Silakan coba kata lain, misalnya jenis usaha, pekerjaan, atau nama layanannya.</p></section>';
    }
    if(!out.items.length || out.items[0].type !== 'bpu') (out.tips || []).forEach(function(t){ h += '<p class="sh-kecil">' + E(t.message) + '</p>'; });
    h += '<button type="button" class="sh-tautan" data-ask="1">' + SH.icon('headset', 'sm') + (out.items.length ? 'Belum sesuai? Tanya petugas kami' : 'Minta dibantu petugas') + '</button>';
    box.innerHTML = h; box.classList.add('show');
    if(opts && opts.onRender) opts.onRender(out);
  }

  SH.initSiteSearch = function(opts){
    var form = document.getElementById(opts.form), input = document.getElementById(opts.input), box = document.getElementById(opts.results);
    if(!input || !box) return;
    var root = opts.root || (form ? form.parentNode : document);
    var timer = null, seq = 0;
    function run(q, fromSubmit){
      q = (q == null ? input.value : q);
      var my = ++seq;
      if(!q.trim()){ render(box, {query:''}, opts); return; }
      if(!eng){ box.innerHTML = '<p class="sh-kecil">Mohon tunggu sebentar…</p>'; box.classList.add('show'); if(opts.onRender) opts.onRender({ query:q, items:[] }); }
      ensureEngine().then(function(){
        if(my !== seq) return;               // hasil ketikan lama tidak menimpa yang baru
        render(box, search(q), opts);
        if(fromSubmit && opts.updateUrl !== false){
          try{ var u = new URL(location.href); u.searchParams.set('q', q); history.replaceState(null, '', u.toString()); }catch(e){}
        }
      }).catch(function(err){ box.innerHTML = '<p>Pencarian belum dapat dimuat. Mohon periksa sambungan internet, lalu coba lagi.</p>'; if(window.console) console.error(err); box.classList.add('show'); });
    }
    input.addEventListener('input', function(){ clearTimeout(timer); timer = setTimeout(function(){ run(); }, 120); });
    if(form) form.addEventListener('submit', function(e){
      e.preventDefault(); clearTimeout(timer); run(null, true);
      input.blur();   // tutup papan ketik HP agar jawabannya terlihat
    });
    /* panah bawah/atas: berpindah di antara hasil */
    function links(){ return Array.prototype.slice.call(box.querySelectorAll('a[href]')); }
    input.addEventListener('keydown', function(e){
      if(e.key === 'ArrowDown'){ var l = links(); if(l.length){ e.preventDefault(); l[0].focus(); } }
    });
    box.addEventListener('keydown', function(e){
      var l = links(), i = l.indexOf(document.activeElement);
      if(i < 0) return;
      if(e.key === 'ArrowDown'){ e.preventDefault(); (l[i + 1] || l[i]).focus(); }
      else if(e.key === 'ArrowUp'){ e.preventDefault(); if(i === 0) input.focus(); else l[i - 1].focus(); }
    });
    box.addEventListener('click', function(e){
      if(e.target.closest('[data-ask]')){
        e.preventDefault();
        if(SH.hasWhatsApp()) SH.openWhatsApp('Halo Bapak/Ibu, saya mencari informasi tentang "' + input.value + '" di ' + SH.config.brand.name + '. Mohon bantuannya.');
        else SH.konsultasi.open({ konteks:'Mencari "' + input.value + '" di ' + SH.config.brand.name });
      }
    });
    root.addEventListener('click', function(e){
      var c = e.target.closest('[data-q]'); if(!c || !root.contains(c)) return;
      e.preventDefault(); input.value = c.getAttribute('data-q'); input.dispatchEvent(new Event('input', { bubbles:true })); run(null, true); if(!SH.touch) input.focus();
    });
    var q0 = SH.param('q');
    if(q0 && opts.readUrl !== false){ input.value = q0; run(q0); }
    // muat kamus di latar belakang agar pencarian pertama cepat
    (window.requestIdleCallback || function(f){ return setTimeout(f, 300); })(function(){ ensureEngine().catch(function(){}); });
    SH.siteSearch.run = run;
    return { run: run };
  };
  /* dipakai juga oleh status-konten.html (uji pencarian) tanpa kotak pencarian */
  SH.siteSearch = { run: null, engine: ensureEngine, search: function(q){ return ensureEngine().then(function(){ return search(q); }); },
    statSipp: function(){ return SIPP_STAT; }, bacaAngka: bacaAngka };
})();
