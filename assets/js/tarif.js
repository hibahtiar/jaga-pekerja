/* =====================================================================
   TARIF IURAN — satu sumber angka untuk simulator Pekerja Badan Usaha (PU),
   simulator Pekerja Mandiri/Informal (BPU), dan pencarian (kartu iuran).
   Ubah tarif cukup di berkas ini. Rumusnya sama dengan V7.4; hanya
   dipindahkan dari halaman simulator.
   Tarif PMI ada di simulasi-pmi.html (CFG), Jasa Konstruksi di simulasi-pu.html.
   ===================================================================== */
(function(){
  'use strict';
  var T = window.TARIF = {};

  /* ---------- Pekerja Badan Usaha (Penerima Upah) ---------- */
  T.pu = {
    jpCeiling:11086300,                 // batas upah JP 2026
    jkpCeiling:5000000,
    riskRates:{
      1:{ label:'Sangat rendah', rate:0.0024 },
      2:{ label:'Rendah',        rate:0.0054 },
      3:{ label:'Sedang',        rate:0.0089 },
      4:{ label:'Tinggi',        rate:0.0127 },
      5:{ label:'Sangat tinggi', rate:0.0174 }
    },
    rates:{ jkm:0.003, jhtEmployer:0.037, jhtWorker:0.02, jpEmployer:0.02, jpWorker:0.01, jkpGov:0.0022, jkpJkkRecomp:0.0014 }
  };
  /* ukuran usaha → program wajib (Perpres 109/2013 Pasal 6); url = nilai ?skala= */
  T.skala = [
    { id:'micro',       url:'mikro', label:'Mikro',          acuan:'Penjualan sampai Rp2 miliar setahun',    jht:false, jp:false },
    { id:'small',       url:'kecil', label:'Kecil',          acuan:'Penjualan Rp2 sampai 15 miliar setahun', jht:true,  jp:false },
    { id:'mediumlarge', url:'besar', label:'Menengah/besar', acuan:'Penjualan di atas Rp15 miliar setahun',  jht:true,  jp:true }
  ];
  /* iuran satu orang: opt {jht, jp} */
  T.puHitung = function(riskGroup, wage, opt){
    var C = T.pu, risk = C.riskRates[riskGroup], per = [];
    var jkk = wage * risk.rate;
    per.push(['JKK', jkk, 0, jkk, (risk.rate * 100).toFixed(2).replace('.', ',') + '%']);
    var jkm = wage * C.rates.jkm;
    per.push(['JKM', jkm, 0, jkm, '0,30%']);
    if(opt.jht){
      var e = wage * C.rates.jhtEmployer, w = wage * C.rates.jhtWorker;
      per.push(['JHT', e, w, e + w, '3,70% + 2,00%']);
    }
    var jpBase = Math.min(wage, C.jpCeiling);
    if(opt.jp){
      var e2 = jpBase * C.rates.jpEmployer, w2 = jpBase * C.rates.jpWorker;
      per.push(['JP', e2, w2, e2 + w2, '2,00% + 1,00%']);
    }
    var jkpBase = Math.min(wage, C.jkpCeiling);
    return { wage:wage, per:per,
      employerPerPerson:per.reduce(function(s, x){ return s + x[1]; }, 0),
      workerPerPerson:per.reduce(function(s, x){ return s + x[2]; }, 0),
      risk:risk, riskGroup:riskGroup, useJp:!!opt.jp,
      jkpGov:jkpBase * C.rates.jkpGov, jkpRecomp:jkpBase * C.rates.jkpJkkRecomp };
  };
  /* total sebulan untuk ketiga ukuran usaha (program wajib saja) */
  T.puBanding = function(riskGroup, wage, n){
    return T.skala.map(function(s){
      var c = T.puHitung(riskGroup, wage, s);
      return { id:s.id, url:s.url, label:s.label, total:(c.employerPerPerson + c.workerPerPerson) * (n || 1) };
    });
  };

  /* ---------- Pekerja Mandiri/Informal (Bukan Penerima Upah) ---------- */
  T.bpu = {
    jkm:6800, jkkRate:0.01, jhtRate:0.02,
    /* PP 44/2015 Lampiran II: rentang penghasilan → dasar penghasilan */
    tiers:[
      {min:0,max:1099000,base:1000000}, {min:1100000,max:1299000,base:1200000}, {min:1300000,max:1499000,base:1400000},
      {min:1500000,max:1699000,base:1600000}, {min:1700000,max:1899000,base:1800000}, {min:1900000,max:2099000,base:2000000},
      {min:2100000,max:2299000,base:2200000}, {min:2300000,max:2499000,base:2400000}, {min:2500000,max:2699000,base:2600000},
      {min:2700000,max:3199000,base:2950000}, {min:3200000,max:3699000,base:3450000}, {min:3700000,max:4199000,base:3950000},
      {min:4200000,max:4699000,base:4450000}, {min:4700000,max:5199000,base:4950000}, {min:5200000,max:5699000,base:5450000},
      {min:5700000,max:6199000,base:5950000}, {min:6200000,max:6699000,base:6450000}, {min:6700000,max:7199000,base:6950000},
      {min:7200000,max:7699000,base:7450000}, {min:7700000,max:8199000,base:7950000}, {min:8200000,max:9199000,base:8700000},
      {min:9200000,max:10199000,base:9700000}, {min:10200000,max:11199000,base:10700000}, {min:11200000,max:12199000,base:11700000},
      {min:12200000,max:13199000,base:12700000}, {min:13200000,max:14199000,base:13700000}, {min:14200000,max:15199000,base:14700000},
      {min:15200000,max:16199000,base:15700000}, {min:16200000,max:17199000,base:16700000}, {min:17200000,max:18199000,base:17700000},
      {min:18200000,max:19199000,base:18700000}, {min:19200000,max:20199000,base:19700000}, {min:20200000,max:null,base:20700000}
    ],
    /* keringanan iuran sementara; berganti sendiri menurut tanggal */
    kebijakan:{
     "metadata": {
      "schema_version": "1.0",
      "segment": "BPU",
      "last_verified": "2026-09-24",
      "note": "Registry kebijakan penyesuaian iuran. Tambahkan rule baru ketika regulasi baru terbit."
     },
     "policies": [
      {
       "id": "PP50-2025-BPU-TRANSPORT",
       "status": "active_rule",
       "regulation": "PP Nomor 50 Tahun 2025",
       "title": "Penyesuaian Iuran Jaminan Kecelakaan Kerja dan Jaminan Kematian bagi Peserta Bukan Penerima Upah",
       "segment": "BPU",
       "sector": "transport",
       "valid_from": "2026-01-01",
       "valid_to": "2027-03-31",
       "programs": {
        "JKK": {
         "type": "multiplier",
         "value": 0.5
        },
        "JKM": {
         "type": "multiplier",
         "value": 0.5
        }
       },
       "source_pdf": "https://peraturan.bpk.go.id/Download/402226/PP%20Nomor%2050%20Tahun%202025.pdf",
       "source_page": "https://peraturan.bpk.go.id/Details/339151/pp-no-50-tahun-2025",
       "eligibility": {
        "government_paid": false
       }
      },
      {
       "id": "PP50-2025-BPU-NONTRANSPORT",
       "status": "active_rule",
       "regulation": "PP Nomor 50 Tahun 2025",
       "title": "Penyesuaian Iuran Jaminan Kecelakaan Kerja dan Jaminan Kematian bagi Peserta Bukan Penerima Upah",
       "segment": "BPU",
       "sector": "other",
       "valid_from": "2026-04-01",
       "valid_to": "2026-12-31",
       "programs": {
        "JKK": {
         "type": "multiplier",
         "value": 0.5
        },
        "JKM": {
         "type": "multiplier",
         "value": 0.5
        }
       },
       "source_pdf": "https://peraturan.bpk.go.id/Download/402226/PP%20Nomor%2050%20Tahun%202025.pdf",
       "source_page": "https://peraturan.bpk.go.id/Details/339151/pp-no-50-tahun-2025",
       "eligibility": {
        "government_paid": false
       }
      }
     ]
    }
  };
  T.bpuTier = function(income){ return T.bpu.tiers.filter(function(t){ return income >= t.min && (t.max === null || income <= t.max); })[0]; };
  function tgl(s){ var a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); }
  T.hariIni = function(){ var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  T.bpuKebijakan = function(o){
    var t = T.hariIni();
    return T.bpu.kebijakan.policies.filter(function(p){
      if(p.status !== 'active_rule' || p.segment !== 'BPU' || p.sector !== o.sektor) return false;
      if(!(t >= tgl(p.valid_from) && t <= tgl(p.valid_to))) return false;
      if(p.eligibility && typeof p.eligibility.government_paid === 'boolean' && !!o.govPaid !== p.eligibility.government_paid) return false;
      return true;
    })[0] || null;
  };
  function sesuaikan(n, r){
    if(!r) return n;
    if(r.type === 'multiplier') return n * r.value;
    if(r.type === 'fixed') return r.value;
    if(r.type === 'subtract') return Math.max(0, n - r.value);
    return n;
  }
  /* iuran satu orang: o {sektor:'transport'|'other'|null, govPaid, jht} */
  T.bpuHitung = function(income, o){
    var tier = T.bpuTier(income); if(!tier) return null;
    var B = T.bpu, jkk = tier.base * B.jkkRate, jkm = B.jkm, p = o.sektor ? T.bpuKebijakan(o) : null;
    return { income:income, tier:tier, normalJkk:jkk, normalJkm:jkm, jht:o.jht ? tier.base * B.jhtRate : 0,
      activePolicy:p, adjustedJkk:p ? sesuaikan(jkk, p.programs.JKK) : jkk, adjustedJkm:p ? sesuaikan(jkm, p.programs.JKM) : jkm };
  };
})();
