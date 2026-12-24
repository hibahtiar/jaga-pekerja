/* =====================================================================
   LANGKAH SIMULATOR (V8) — dipakai simulasi-pu.html, simulasi-bpu.html, simulasi-pmi.html
   HP    : satu pertanyaan per layar; tombol utama di bawah; tombol kembali HP mengikuti langkah.
   Laptop: semua isian di kiri, hasil langsung di kanan.

   Markup tiap langkah : <section class="sim-l" data-l="upah">…</section>
   Dua kolom (laptop)  : <div class="sim-dua"><div class="sim-kiri">langkah isian…</div>
                         <section class="sim-l sim-kanan" data-l="hasil">…</section></div>

   SIM.mulai({
     jenis  : function(){ return 'pu'; },              // tab yang aktif di laptop
     alur   : { pu:['usaha','upah','skala','hasil'] }, // urutan langkah; yang terakhir = hasil
     tombol : { upah:{ label:'Lanjut', tekan:fn } },   // tombol bawah di HP; tanpa isian = tanpa tombol
     judul  : function(id){ return { judul, sub }; },  // kepala layar hasil di HP
     alamat : function(id){ return { id:'G2-024' }; }, // isi alamat (?…) agar langkah bisa dimuat ulang dan dibagikan
     tampil : function(id){}                           // dijalankan setiap kali langkah tampil
   });
   SIM.ke('upah') · SIM.ke('upah', { ganti:true }) · SIM.kembali() · SIM.catat() · SIM.kini() · SIM.lebar()
   ===================================================================== */
(function(){
  'use strict';
  var SH = window.SH, I = SH.icon, E = SH.esc, SIM = window.SIM = {};
  var MQ = window.matchMedia ? window.matchMedia('(min-width:960px)') : { matches:false };
  var TAB = [ ['pu', 'Pekerja Badan Usaha', { page:'pu' }], ['bpu', 'Pekerja Mandiri/Informal', { page:'bpu' }],
              ['jakon', 'Pekerja Proyek', { page:'pu', query:{ view:'konstruksi' } }], ['pmi', 'Pekerja Migran', { page:'pmi' }] ];
  var o = null, main = null, tab = null, bilah = null, bawah = null, kini = '', dalam = 0, jam = null;

  SIM.lebar = function(){ return !!MQ.matches; };
  SIM.kini = function(){ return kini; };

  function posisi(id){
    for(var k in o.alur){ var i = o.alur[k].indexOf(id); if(i >= 0) return { urut:o.alur[k], i:i }; }
    return { urut:[id], i:0 };
  }
  function alamat(id){
    var q = (o.alamat && o.alamat(id)) || {};
    var s = Object.keys(q).filter(function(k){ return q[k] !== '' && q[k] != null && q[k] !== 0; })
      .map(function(k){ return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]).replace(/%2C/gi, ','); }).join('&');
    return location.pathname + (s ? '?' + s : '');
  }
  function gambar(id){
    var p = posisi(id), n = p.urut.length - 1, hasil = n > 0 && p.i === n, t = (o.tombol || {})[id], j = hasil && o.judul ? o.judul(id) : null;
    kini = id; main.setAttribute('data-l', id);
    [].forEach.call(main.querySelectorAll('.sim-l'), function(el){ el.classList.toggle('is-kini', el.getAttribute('data-l') === id); });
    [].forEach.call(main.querySelectorAll('.sim-dua'), function(el){ el.classList.toggle('is-kini', !!el.querySelector('.sim-l[data-l="' + id + '"]')); });
    bilah.innerHTML = '<button type="button" class="sh-bulat" data-sim-balik aria-label="Kembali">' + I('back') + '</button>' +
      (j ? '<div class="sh-judul"><b>' + E(j.judul) + '</b>' + (j.sub ? '<small>' + E(j.sub) + '</small>' : '') + '</div>'
         : '<div class="sh-maju" role="img" aria-label="Pertanyaan ' + (p.i + 1) + ' dari ' + n + '">' + p.urut.slice(0, n).map(function(_, i){ return '<i' + (i <= p.i ? ' class="ya"' : '') + '></i>'; }).join('') + '</div>') +
      '<a class="sh-bulat" href="' + SH.url('simulasi') + '" aria-label="Tutup">' + I('close') + '</a>';
    bawah.hidden = !t;
    if(t) bawah.firstChild.textContent = t.label;
    var jenis = o.jenis ? o.jenis() : '';
    tab.innerHTML = TAB.map(function(x){ return '<a href="' + E(SH.href(x[2])) + '"' + (x[0] === jenis ? ' aria-current="page"' : '') + '>' + x[1] + '</a>'; }).join('');
  }
  function tampilkan(id, diam){
    gambar(id);
    if(o.tampil) o.tampil(id);
    window.scrollTo(0, 0);
    if(diam) return;
    var h = main.querySelector('.sim-l.is-kini h1, .sim-l.is-kini h2');
    if(h){ h.tabIndex = -1; h.focus({ preventScroll:true }); }
  }
  SIM.ke = function(id, opt){
    opt = opt || {};
    if(opt.ganti || !kini) history.replaceState({ sim:id, n:dalam }, '', alamat(id));
    else if(id !== kini){ dalam++; history.pushState({ sim:id, n:dalam }, '', alamat(id)); }
    tampilkan(id, opt.diam);
  };
  function tulis(){ var p = posisi(kini); if(p.i > 0) history.replaceState({ sim:kini, n:dalam }, '', alamat(p.urut[p.urut.length - 1])); }
  /* isian berubah tanpa berpindah langkah (laptop, atau sakelar di hasil) → alamat ikut diperbarui */
  SIM.catat = function(paksa){
    if(!(SIM.lebar() || paksa) || !kini) return;
    clearTimeout(jam);
    /* sakelar (paksa) langsung dicatat; angka yang sedang diketik menunggu sebentar */
    if(paksa) tulis(); else jam = setTimeout(tulis, 400);
  };
  SIM.kembali = function(){
    var dariSitus = document.referrer && document.referrer.indexOf(location.origin) === 0 && history.length > 1;
    if(dalam > 0 || dariSitus){ history.back(); return; }
    var p = posisi(kini);
    if(p.i > 0) SIM.ke(p.urut[p.i - 1], { ganti:true }); else location.href = SH.url('simulasi');
  };
  SIM.mulai = function(opsi){
    o = opsi; main = document.getElementById('main');
    tab = document.createElement('nav'); tab.className = 'sim-tab'; tab.setAttribute('aria-label', 'Jenis peserta');
    bilah = document.createElement('div'); bilah.className = 'sh-bilah';
    bawah = document.createElement('div'); bawah.className = 'sh-bawah'; bawah.hidden = true;
    bawah.innerHTML = '<button type="button" class="sh-utama"></button>';
    main.insertBefore(bilah, main.firstChild); main.insertBefore(tab, bilah); main.appendChild(bawah);
    document.body.classList.add('sh-modefokus');
    dalam = (history.state && history.state.n) || 0;
    main.addEventListener('click', function(e){
      if(e.target.closest('[data-sim-balik]')) SIM.kembali();
      else if(bawah.contains(e.target) && e.target.closest('button')) o.tombol[kini].tekan();
    });
    /* tombol "Berikutnya" di papan ketik HP = tombol utama */
    main.addEventListener('keydown', function(e){
      if(e.key !== 'Enter' || SIM.lebar() || !e.target.matches('.sim-l input[inputmode="numeric"]')) return;
      var t = (o.tombol || {})[kini]; if(t){ e.preventDefault(); t.tekan(); }
    });
    window.addEventListener('popstate', function(e){
      if(!e.state || !e.state.sim) return;
      dalam = e.state.n || 0; tampilkan(e.state.sim);
    });
  };

  /* ---------- isian bersama ---------- */
  /* jumlah: − [3] + */
  SIM.jumlah = function(id, satuan, nilai, min){
    return '<div class="sim-jumlah"><button type="button" class="sim-pm" data-pm="-1" aria-label="Kurangi">' + I('minus') + '</button>' +
      '<label><input id="' + id + '" type="number" inputmode="numeric" min="' + (min || 0) + '" step="1" value="' + nilai + '" enterkeyhint="next"><small>' + E(satuan) + '</small></label>' +
      '<button type="button" class="sim-pm is-plus" data-pm="1" aria-label="Tambah">' + I('plus') + '</button></div>';
  };
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-pm]'); if(!b) return;
    var i = b.closest('.sim-jumlah').querySelector('input'), min = +i.min || 0;
    i.value = Math.max(min, Math.min(9999, (parseInt(i.value || '0', 10) || 0) + Number(b.getAttribute('data-pm'))));
    i.dispatchEvent(new Event('input', { bubbles:true }));
  });
  /* angka uang dirapikan saat diketik; kursor tetap di tempatnya */
  SIM.angka = function(v){ return Number(String(v).replace(/[^\d]/g, '')) || 0; };
  SIM.rapikan = function(el){
    var kanan = el.value.length - (el.selectionEnd == null ? el.value.length : el.selectionEnd), n = SIM.angka(el.value);
    el.value = n ? new Intl.NumberFormat('id-ID').format(n) : '';
    if(document.activeElement === el){ var p = Math.max(0, el.value.length - kanan); try{ el.setSelectionRange(p, p); }catch(e){} }
  };
  SIM.galat = function(id, teks){
    var el = document.getElementById(id), g = document.getElementById(id + 'Galat'), k = el && el.closest('.sim-uang, .sim-jumlah');
    if(k) k.classList.toggle('is-galat', !!teks);
    if(g){ g.textContent = teks || ''; g.hidden = !teks; }
    if(el){ if(teks){ el.setAttribute('aria-invalid', 'true'); el.focus(); } else el.removeAttribute('aria-invalid'); }
  };
  /* nilai di bawah batas yang bisa dihitung → arahkan ke petugas atau kantor */
  SIM.catatanBatas = function(box, o2){
    if(!o2){ box.hidden = true; box.innerHTML = ''; return; }
    box.innerHTML = '<p><b>' + E(o2.nama) + ' di bawah ' + SH.rupiah(o2.min) + ' belum dapat dihitung di sini.</b></p>' +
      (o2.nilai < 500000 ? '<p>Angka ini tampaknya ' + E(o2.nama.toLowerCase().replace(/ sebulan$/, '')) + ' harian. Mohon isi nilai sebulan: nilai per hari dikalikan jumlah hari kerja.</p>' : '<p>Petugas kami siap membantu menghitungnya.</p>') +
      '<div class="sh-btn-row"><button type="button" class="sh-btn is-primary" data-sh-konsul="' + E(o2.konteks) + '">Tanya petugas</button><a class="sh-btn" href="' + SH.url('kontak', null, 'kantor') + '">Alamat kantor</a></div>';
    box.hidden = false;
  };
})();
