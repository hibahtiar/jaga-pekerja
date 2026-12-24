/* =====================================================================
   PROGRAM & SEGMEN PESERTA — halaman Klaim & manfaat (program.html), matriks
   "Siapa ikut program apa?", dan status konten. Halaman per segmen sudah dihapus
   (Des 2026); informasinya ada di Klaim & manfaat, simulator, dan kartu jawaban pencarian.
   Status: 'draf' (kuning) → 'terverifikasi' (hijau) + isi diperiksa: 'YYYY-MM-DD'.
   Tautan: page = kunci SITE_CONFIG.pages · ext = kunci SITE_CONFIG.links · url = langsung
   Keikutsertaan: 'wajib' | 'skala' (wajib/boleh ditambah menurut skala usaha) | 'pilihan' | 'otomatis' | '' (tidak tersedia)
   ===================================================================== */
window.PROGRAM_BPJSTK = {
  version: '1.2.0',
  diperbarui: '2026-12-24',   // teks klaim & manfaat disetujui Hafidz 24 Des 2026

  /* ---------------- Program ---------------- */
  program: [
    { id:'jkk', kode:'JKK', nama:'Jaminan Kecelakaan Kerja', ikon:'shield', status:'terverifikasi', diperiksa:'2026-12-24',
      singkat:'Perlindungan ketika peserta mengalami kecelakaan kerja atau penyakit akibat kerja.',
      manfaat:[
        'Perawatan dan pengobatan sesuai kebutuhan medis.',
        'Santunan selama tidak mampu bekerja dan santunan cacat; persentase cacat ditetapkan dokter.',
        'Bila meninggal karena kecelakaan kerja: santunan 48 × upah, biaya pemakaman Rp10.000.000, dan santunan berkala Rp12.000.000.',
        'Program kembali bekerja.',
        'Beasiswa pendidikan anak sesuai ketentuan.'
      ],
      iuran:{ pu:'0,24%–1,74% dari upah sebulan sesuai kelompok risiko usaha, dibayar pemberi kerja.',
              bpu:'1% dari penghasilan yang dilaporkan.',
              jakon:'Dihitung per proyek dari nilai kontrak atau total upah.',
              pmi:'Termasuk dalam paket JKK + JKM.' },
      klaim:{ q:'klaim jkk' },   // tombol "Cara klaim" membuka kartu jawaban pencarian
      sumber:[ {label:'Manfaat Penerima Upah (resmi)', url:'https://www.bpjsketenagakerjaan.go.id/penerima-upah.html'},
               {label:'Manfaat BPU (resmi)', url:'https://www.bpjsketenagakerjaan.go.id/bukan-penerima-upah.html'} ] },

    { id:'jkm', kode:'JKM', nama:'Jaminan Kematian', ikon:'heart', status:'terverifikasi', diperiksa:'2026-12-24',
      singkat:'Uang tunai bagi ahli waris ketika peserta meninggal dunia bukan karena kecelakaan kerja.',
      manfaat:[
        'Santunan kematian Rp20.000.000.',
        'Santunan berkala Rp12.000.000 (dibayar sekaligus).',
        'Biaya pemakaman Rp10.000.000.',
        'Beasiswa untuk paling banyak 2 anak bila masa iur minimal 3 tahun.',
        'Pekerja Mandiri/Informal: berlaku setelah iuran dibayar 3 bulan berturut-turut.'
      ],
      iuran:{ pu:'0,30% dari upah sebulan, dibayar pemberi kerja.',
              bpu:'Rp6.800 per bulan.',
              jakon:'Termasuk dalam iuran proyek.',
              pmi:'Termasuk dalam paket JKK + JKM.' },
      klaim:{ q:'klaim jkm' },
      sumber:[ {label:'Manfaat Penerima Upah (resmi)', url:'https://www.bpjsketenagakerjaan.go.id/penerima-upah.html'} ] },

    { id:'jht', kode:'JHT', nama:'Jaminan Hari Tua', ikon:'coins', status:'terverifikasi', diperiksa:'2026-12-24',
      singkat:'Tabungan hari tua berupa akumulasi iuran ditambah hasil pengembangannya, dibayar tunai.',
      manfaat:[
        'Dibayar saat usia pensiun (56 tahun), cacat total tetap, atau meninggal dunia.',
        'Dapat diajukan saat berhenti bekerja, terkena PHK, kontrak kerja berakhir, atau berhenti usaha (BPU), sesuai syarat klaim.',
        'Dapat diambil sebagian satu kali setelah kepesertaan minimal 10 tahun: maksimal 10%, atau maksimal 30% untuk kepemilikan rumah.'
      ],
      iuran:{ pu:'5,7% dari upah: 3,7% pemberi kerja + 2% pekerja. Wajib untuk usaha kecil, menengah, dan besar; usaha mikro boleh menambahkan.',
              bpu:'2% dari penghasilan yang dilaporkan (pilihan).',
              pmi:'Pilihan; nominal iuran tertentu dipilih peserta, mulai Rp50.000 per bulan.' },
      klaim:{ q:'klaim jht' },
      sumber:[ {label:'Kriteria klaim JHT (resmi)', url:'https://www.bpjsketenagakerjaan.go.id/artikel/18927/artikel-kriteria-pengajuan-klaim-jht-(jaminan-hari-tua)-dan-dokumen-pendukung.bpjs'},
               {label:'Manfaat Penerima Upah (resmi)', url:'https://www.bpjsketenagakerjaan.go.id/penerima-upah.html'} ] },

    { id:'jp', kode:'JP', nama:'Jaminan Pensiun', ikon:'calendar', status:'terverifikasi', diperiksa:'2026-12-24',
      singkat:'Uang tunai bulanan untuk menjaga penghasilan ketika peserta memasuki usia pensiun.',
      manfaat:[
        'Pensiun hari tua, pensiun cacat, pensiun janda/duda, pensiun anak, atau pensiun orang tua.',
        'Dibayar bulanan bila masa iur minimal 15 tahun; bila kurang, dibayar sekaligus.'
      ],
      iuran:{ pu:'3% dari upah: 2% pemberi kerja + 1% pekerja, dengan batas upah tertinggi. Wajib untuk usaha menengah dan besar; usaha mikro dan kecil boleh menambahkan.' },
      klaim:{ q:'klaim jp' },
      sumber:[ {label:'Manfaat Penerima Upah (resmi)', url:'https://www.bpjsketenagakerjaan.go.id/penerima-upah.html'} ] },

    { id:'jkp', kode:'JKP', nama:'Jaminan Kehilangan Pekerjaan', ikon:'briefcase', status:'terverifikasi', diperiksa:'2026-12-24',
      singkat:'Bantuan bagi pekerja yang terkena PHK agar bisa bertahan dan kembali bekerja.',
      manfaat:[
        'Uang tunai 60% dari upah, paling lama 6 bulan (upah dihitung paling tinggi Rp5.000.000).',
        'Akses informasi pasar kerja.',
        'Pelatihan kerja.',
        'Syarat utama: masa iur minimal 12 bulan dalam 24 bulan terakhir.',
        'Peserta: pekerja WNI yang didaftarkan sebelum berusia 54 tahun, terdaftar di program sesuai skala usaha, dan terdaftar di JKN.'
      ],
      iuran:{ pu:'Tidak ada tagihan tambahan: dibiayai pemerintah (0,22%) dan rekomposisi iuran JKK (0,14%).' },
      klaim:{ q:'klaim jkp' },
      sumber:[ {label:'Jaminan Kehilangan Pekerjaan (resmi)', url:'https://www.bpjsketenagakerjaan.go.id/jaminan-kehilangan-pekerjaan.html'},
               {label:'Manfaat Penerima Upah (resmi)', url:'https://www.bpjsketenagakerjaan.go.id/penerima-upah.html'} ] }
  ],

  /* ---------------- Segmen peserta ---------------- */
  segmen: [
    { id:'pu', kode:'PU', nama:'Pekerja Badan Usaha', ikon:'building', status:'terverifikasi', diperiksa:'2026-12-24',
      singkat:'Pekerja yang menerima gaji atau upah dari pemberi kerja, misalnya perusahaan, toko, pabrik, atau usaha lain. Pendaftaran dilakukan oleh pemberi kerja.',
      /* JHT & JP bukan wajib untuk semua: mengikuti skala usaha pemberi kerja (Perpres 109/2013 Pasal 6) */
      program:{ jkk:'wajib', jkm:'wajib', jht:'skala', jp:'skala', jkp:'otomatis' },
      catatan:{ jht:'Wajib untuk usaha kecil, menengah, dan besar. Usaha mikro: boleh ditambahkan.',
                jp:'Wajib untuk usaha menengah dan besar. Usaha mikro dan kecil: boleh ditambahkan.',
                jkp:'Tanpa iuran tambahan, bagi pekerja yang memenuhi syarat.' },
      sumber:[ {label:'Manfaat Penerima Upah (resmi)', url:'https://www.bpjsketenagakerjaan.go.id/penerima-upah.html'} ] },

    { id:'bpu', kode:'BPU', nama:'Pekerja Mandiri/Informal', ikon:'user', status:'terverifikasi', diperiksa:'2026-12-24',
      singkat:'Pekerja mandiri yang bekerja atau berusaha sendiri tanpa menerima upah dari pemberi kerja. Mendaftarkan dirinya sendiri.',
      program:{ jkk:'wajib', jkm:'wajib', jht:'pilihan', jp:'', jkp:'' },
      catatan:{ jht:'Dapat ditambahkan sesuai pilihan peserta.' },
      sumber:[ {label:'Manfaat BPU (resmi)', url:'https://www.bpjsketenagakerjaan.go.id/bukan-penerima-upah.html'},
               {label:'Iuran mulai Rp16.800 (berita resmi)', url:'https://www.bpjsketenagakerjaan.go.id/berita/28039/Bayar-Iuran-Rp16.800-per-Bulan,-Pekerja-Informal-Terlindungi-BPJAMSOSTEK'} ] },

    { id:'jakon', kode:'Jakon', nama:'Pekerja Proyek', ikon:'helmet', status:'terverifikasi', diperiksa:'2026-12-24',
      singkat:'Tenaga kerja pada proyek konstruksi, seperti pekerja harian lepas, borongan, atau musiman. Didaftarkan oleh pemberi kerja/kontraktor per proyek melalui E-Jakon.',
      program:{ jkk:'wajib', jkm:'wajib', jht:'', jp:'', jkp:'' },
      catatan:{},
      sumber:[ {label:'E-Jakon (resmi)', ext:'ejakon'} ] },

    { id:'pmi', kode:'PMI', nama:'Pekerja Migran', ikon:'plane', status:'terverifikasi', diperiksa:'2026-12-24',
      singkat:'Warga negara Indonesia yang akan, sedang, atau telah bekerja dengan menerima upah di luar negeri, baik calon PMI (CPMI) maupun PMI.',
      program:{ jkk:'wajib', jkm:'wajib', jht:'pilihan', jp:'', jkp:'' },
      catatan:{ jht:'Program tambahan; besar iuran dipilih peserta.' },
      sumber:[ {label:'Portal Perlindungan PMI (resmi)', url:'https://www.bpjsketenagakerjaan.go.id/pekerja-migran-indonesia.html'} ] }
  ],

  /* Penerima Upah: program wajib menurut skala usaha pemberi kerja.
     Dasar: Perpres 109/2013 Pasal 6 ayat (3). Acuan skala usaha: PP 7/2021 (modal usaha / hasil penjualan tahunan). */
  skalaUsaha: {
    judul:'Program wajib menurut ukuran usaha',
    judulPendek:'Wajib menurut skala usaha pemberi kerja',
    sub:'JKK dan JKM wajib untuk semua. JHT dan JP mengikuti ukuran usaha pemberi kerja.',
    status:'terverifikasi', diperiksa:'2026-12-24',
    program:['jkk','jkm','jht','jp'],
    baris:[
      { skala:'Usaha mikro', wajib:['jkk','jkm'],
        acuan:'Modal usaha sampai Rp1 miliar (di luar tanah & bangunan) atau hasil penjualan sampai Rp2 miliar per tahun.' },
      { skala:'Usaha kecil', wajib:['jkk','jkm','jht'],
        acuan:'Modal usaha di atas Rp1–5 miliar atau hasil penjualan di atas Rp2–15 miliar per tahun.' },
      { skala:'Usaha menengah & besar', wajib:['jkk','jkm','jht','jp'],
        acuan:'Modal usaha di atas Rp5 miliar atau hasil penjualan di atas Rp15 miliar per tahun.' }
    ],
    catatan:'Program di luar kewajiban minimum boleh diikutkan. JKP diperoleh pekerja yang memenuhi syarat tanpa iuran tambahan. Skala usaha dipastikan petugas saat pendaftaran.',
    sumber:[ {label:'Perpres 109/2013 Pasal 6 (PDF resmi)', url:'https://www.bpjsketenagakerjaan.go.id/assets/uploads/peraturan/09012015_111102_Perpres_1092013_Penahapan.pdf'},
             {label:'Kriteria skala usaha: PP 7/2021', url:'https://peraturan.bpk.go.id/Details/161837/pp-no-7-tahun-2021'} ]
  }

};
