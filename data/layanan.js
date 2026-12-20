/* =====================================================================
   INDEKS LAYANAN — kata kunci pencarian beranda untuk layanan & panduan
   Setiap entri mengarah ke halaman situs (page + query/hash) atau kanal
   resmi (ext = kunci di SITE_CONFIG.links). Tambah kata kunci di "kata".
   Jenis usaha PU dan pekerjaan BPU dicari dari kamus masing-masing.
   ===================================================================== */
window.LAYANAN_INDEX = {
  version: '1.4.0',
  docs: [
    /* ---- Kenali dulu: program ---- */
    { id:'program', kat:'Program', judul:'Program BPJS Ketenagakerjaan', desc:'JKK, JKM, JHT, JP, dan JKP: manfaat dan siapa yang bisa ikut.', page:'program',
      kata:['program','program bpjs','program bpjs ketenagakerjaan','manfaat bpjs','manfaat bpjs ketenagakerjaan','jaminan apa saja','perlindungan apa saja','jenis program','jenis jaminan','apa itu bpjs ketenagakerjaan','bpjs ketenagakerjaan itu apa','jamsostek','bpjamsostek'] },
    { id:'skala-usaha', kat:'Program', judul:'Program wajib menurut skala usaha', desc:'Penerima Upah: program wajib untuk usaha mikro, kecil, dan menengah/besar.', page:'program', hash:'skala-usaha', ikon:'layers',
      kata:['skala usaha','usaha mikro','usaha kecil','usaha menengah','mikro kecil menengah','program wajib','program wajib perusahaan','wajib jp','wajib jht','jp wajib','jht wajib'] },
    { id:'prog-jkk', kat:'Program', judul:'JKK — Jaminan Kecelakaan Kerja', desc:'Manfaat, siapa yang bisa ikut, dan iurannya.', page:'program', hash:'jkk', ikon:'shield',
      kata:['program jkk','manfaat jkk','info jkk','jkk','jaminan kecelakaan kerja','apa itu jkk','jkk itu apa','manfaat jkk','iuran jkk'] },
    { id:'prog-jkm', kat:'Program', judul:'JKM — Jaminan Kematian', desc:'Manfaat bagi ahli waris, siapa yang bisa ikut, dan iurannya.', page:'program', hash:'jkm', ikon:'heart',
      kata:['program jkm','manfaat jkm','info jkm','jkm','jaminan kematian','apa itu jkm','jkm itu apa','manfaat jkm','iuran jkm'] },
    { id:'prog-jht', kat:'Program', judul:'JHT — Jaminan Hari Tua', desc:'Tabungan hari tua: manfaat, kapan bisa dicairkan, dan iurannya.', page:'program', hash:'jht', ikon:'coins',
      kata:['program jht','manfaat jht','info jht','jht','jaminan hari tua','apa itu jht','jht itu apa','manfaat jht','iuran jht','tabungan hari tua'] },
    { id:'prog-jp', kat:'Program', judul:'JP — Jaminan Pensiun', desc:'Uang pensiun bulanan: manfaat, siapa yang ikut, dan iurannya.', page:'program', hash:'jp', ikon:'calendar',
      kata:['program jp','manfaat jp','info jp','jp','jaminan pensiun','pensiun','apa itu jp','manfaat jp','iuran pensiun','pensiun bulanan'] },
    { id:'prog-jkp', kat:'Program', judul:'JKP — Jaminan Kehilangan Pekerjaan', desc:'Bantuan saat terkena PHK: manfaat, syarat, dan cara klaim.', page:'program', hash:'jkp', ikon:'briefcase',
      kata:['program jkp','manfaat jkp','info jkp','jkp','jaminan kehilangan pekerjaan','apa itu jkp','jkp itu apa','manfaat jkp','syarat jkp'] },

    /* ---- Segmen peserta (kartu jawaban; halaman segmen sudah dihapus) ---- */
    { id:'segmen', kat:'Hitung iuran', judul:'Siapa yang dihitung? Pilih segmen', desc:'Karyawan, pekerja mandiri, proyek konstruksi, atau pekerja migran.', page:'simulasi',
      kata:['segmen','segmen peserta','jenis peserta','kategori peserta','saya termasuk apa','termasuk segmen apa','jenis kepesertaan','kepesertaan'] },
    { id:'seg-pu', kat:'Segmen peserta', judul:'Penerima Upah (PU)', ikon:'building', kunci:'penerima upah', status:'draf', diperiksa:'',
      desc:'Karyawan yang menerima upah dari pemberi kerja.',
      jawab:'Pekerja yang menerima upah dari pemberi kerja, misalnya karyawan toko, pabrik, atau kantor. Pendaftarannya dilakukan oleh pemberi kerja.',
      tombol:[ {label:'Hitung iuran PU', page:'pu'}, {label:'Cara daftar', page:'home', query:{q:'daftar perusahaan'}}, {label:'Info program', page:'program'} ],
      kata:['penerima upah','pu','karyawan','pegawai','pegawai swasta','karyawan swasta','buruh','buruh pabrik','staf','pekerja kantoran','pekerja bergaji','gaji bulanan','pekerja formal','perusahaan'] },
    { id:'seg-bpu', kat:'Segmen peserta', judul:'Pekerja mandiri (BPU)', ikon:'user', kunci:'pekerja mandiri', status:'draf', diperiksa:'',
      desc:'Bekerja atau berusaha sendiri tanpa pemberi kerja.',
      jawab:'Pekerja yang bekerja atau berusaha sendiri, misalnya petani, nelayan, ojol, atau pedagang. Mendaftarkan dirinya sendiri.',
      tombol:[ {label:'Hitung iuran BPU', page:'bpu'}, {label:'Cara daftar', page:'home', query:{q:'daftar bpu'}} ],
      kata:['pekerja mandiri','bpu','bukan penerima upah','pekerja informal','sektor informal','usaha sendiri','kerja sendiri','berusaha sendiri','wirausaha','bukan karyawan','tidak punya kantor','tanpa pemberi kerja'] },
    { id:'seg-jakon', kat:'Segmen peserta', judul:'Jasa Konstruksi', ikon:'helmet', kunci:'jasa konstruksi', status:'draf', diperiksa:'',
      desc:'Tenaga kerja proyek, didaftarkan kontraktor per proyek.',
      jawab:'Tenaga kerja proyek konstruksi (harian lepas, borongan, musiman) didaftarkan kontraktor per proyek lewat E-Jakon. Karyawan tetap perusahaan konstruksi termasuk Penerima Upah.',
      tombol:[ {label:'Hitung iuran proyek', page:'pu', query:{view:'konstruksi'}}, {label:'E-Jakon (resmi)', ext:'ejakon'} ],
      kata:['jasa konstruksi','jakon','pekerja proyek','proyek konstruksi','tenaga kerja proyek','buruh proyek','kuli proyek','pekerja konstruksi'] },
    { id:'seg-pmi', kat:'Segmen peserta', judul:'Pekerja Migran Indonesia (PMI)', ikon:'plane', kunci:'pekerja migran', status:'draf', diperiksa:'',
      desc:'Bekerja atau akan bekerja di luar negeri.',
      jawab:'WNI yang akan, sedang, atau telah bekerja di luar negeri. Perlindungannya mencakup masa sebelum, selama, dan setelah bekerja.',
      tombol:[ {label:'Hitung iuran PMI', page:'pmi'}, {label:'Portal PMI (resmi)', ext:'pmiPortal'} ],
      kata:['pekerja migran','pmi','pekerja migran indonesia','tki','tkw','cpmi','kerja luar negeri','kerja di luar negeri','luar negeri','migran',
            'malaysia','singapura','brunei','hong kong','hongkong','taiwan','korea','korea selatan','jepang','arab saudi','saudi','timur tengah','abk kapal asing'] },

    /* ---- Simulasi ---- */
    { id:'sim', kat:'Simulasi', judul:'Simulasi Iuran', desc:'Pilih segmen: Penerima Upah, BPU, Jasa Konstruksi, atau PMI.', page:'simulasi',
      kata:['simulasi','simulasi iuran','hitung iuran','berapa iuran','kalkulator iuran','iuran','tarif iuran','biaya bpjs','cek iuran','besaran iuran'] },
    { id:'bayar-iuran', kat:'Simulasi', judul:'Cara bayar iuran (QRIS)', desc:'Bayar iuran lewat situs resmi: masukkan kode iuran, pilih QRIS, pindai dengan aplikasi bank/e-wallet.', page:'simulasi', hash:'bayar-iuran', ikon:'wallet',
      kata:['bayar iuran','cara bayar iuran','pembayaran iuran','cara pembayaran iuran','bayar bpjs','bayar bpjs ketenagakerjaan','cara bayar bpjs','bayar iuran bpjs','bayar jamsostek','bayar bpjamsostek',
            'qris','bayar qris','bayar pakai qris','bayar iuran qris','bayar lewat hp','bayar online','bayar iuran online','kanal pembayaran','id billing',
            'bayar iuran bpu','bayar iuran mandiri','bayar iuran perusahaan','bayar iuran karyawan','bayar iuran pmi','bayar iuran jakon','tagihan iuran','e-wallet','mobile banking','m-banking'] },
    { id:'kode-iuran', kat:'Hitung iuran', judul:'Kode iuran Penerima Upah', ikon:'wallet', kunci:'kode iuran', status:'draf', diperiksa:'',
      desc:'Terbit setelah Finalisasi di SIPP, lalu dipakai untuk membayar.',
      jawab:'Kode iuran PU terbit setelah data bulan itu difinalisasi di SIPP atau ditetapkan lewat EPS. Kodenya 12 digit; untuk NPP yang semuanya angka polanya 4 + NPP + 000. Bayar dengan kode itu lewat QRIS atau kanal bayar resmi.',
      tombol:[ {label:'Panduan SIPP: bayar iuran', page:'sipp', hash:'t-bayar'}, {label:'Cara bayar QRIS', page:'simulasi', hash:'bayar-iuran'}, {label:'Finalisasi & ambil kode', page:'sipp', hash:'t-finalisasi'} ],
      kata:['kode iuran','kode bayar','kode pembayaran','kode tagihan','pola kode iuran','format kode iuran','kode iuran pu','cari kode iuran','kode iuran perusahaan'] },
    { id:'sim-pu', kat:'Simulasi', judul:'Simulasi iuran perusahaan (PU)', desc:'Cari jenis usaha untuk menentukan kelompok risiko JKK, lalu hitung iuran karyawan.', page:'pu',
      kata:['simulasi pu','iuran pu','iuran perusahaan','iuran karyawan','hitung iuran karyawan','potongan gaji bpjs','potongan bpjs','potongan gaji','kelompok risiko','tingkat risiko','tarif jkk','iuran jht karyawan','iuran jp'] },
    { id:'sim-bpu', kat:'Simulasi', judul:'Simulasi iuran BPU (pekerja mandiri)', desc:'Untuk pekerja mandiri/informal: pilih pekerjaan dan penghasilan.', page:'bpu',
      kata:['simulasi bpu','iuran bpu','hitung iuran bpu','iuran mandiri','iuran pekerja mandiri','diskon iuran bpu','keringanan iuran bpu','iuran 16800','iuran 16.800'] },
    { id:'sim-jakon', kat:'Simulasi', judul:'Jasa Konstruksi — iuran proyek', desc:'Bedakan pekerja proyek dan karyawan tetap, lalu hitung iuran dari nilai proyek atau upah.', page:'pu', query:{view:'konstruksi'},
      kata:['simulasi jakon','iuran jakon','iuran proyek','hitung iuran proyek','nilai proyek','nilai kontrak','spk proyek','iuran jasa konstruksi'] },
    { id:'sim-pmi', kat:'Simulasi', judul:'Simulasi iuran PMI', desc:'Perlindungan Pekerja Migran Indonesia: JKK, JKM, dan JHT opsional.', page:'pmi',
      kata:['simulasi pmi','iuran pmi','hitung iuran pmi','iuran tki','perlindungan pmi','biaya pmi','iuran pekerja migran'] },
    { id:'sim-pmi-perseorangan', kat:'Simulasi', judul:'Simulasi PMI perseorangan', desc:'PMI yang berangkat tanpa Pelaksana Penempatan.', page:'pmi', query:{jalur:'perseorangan'},
      kata:['pmi perseorangan','pmi mandiri','berangkat sendiri'] },
    { id:'ejakon-kuitansi', kat:'Kanal resmi', judul:'Cek / cetak kuitansi E-Jakon', desc:'Layanan resmi E-Jakon BPJS Ketenagakerjaan.', ext:'ejakonKuitansi',
      kata:['cek kuitansi','cetak kuitansi','kuitansi','kuitansi jakon','kuitansi proyek','kuitansi e jakon'] },
    { id:'ejakon', kat:'Kanal resmi', judul:'E-Jakon — pendaftaran proyek konstruksi', desc:'Portal resmi pendaftaran dan pembayaran iuran proyek Jasa Konstruksi.', ext:'ejakon',
      kata:['e jakon','ejakon','portal jakon','aplikasi jakon','login e jakon','login ejakon','daftar e jakon'] },
    { id:'pmi-portal', kat:'Kanal resmi', judul:'Portal PMI BPJS Ketenagakerjaan', desc:'Kanal resmi pendaftaran perlindungan Pekerja Migran Indonesia.', ext:'pmiPortal',
      kata:['portal pmi','daftar pmi online','pmi online','bpjs pmi'] },

    /* =================================================================
       KARTU JAWABAN — pengganti halaman Pendaftaran, Klaim, Tambah/Nonaktif
       Pekerja, JMO, dan Formulir (dihapus Des 2026).
       kunci  : kata pencarian yang membuka kartu ini (index.html?q=kunci); harus ada di "kata".
       desc   : keterangan singkat yang selalu tampil.
       jawab  : kalimat jawaban; tampil untuk umum hanya bila status 'terverifikasi'.
                Selama 'draf', hanya pengelola (?pengelola=1) yang melihatnya, berlabel DRAF.
       tombol : tombol pertama = tindakan utama. ext = kanal resmi ('jmo' = toko aplikasi sesuai HP),
                page = halaman situs, aksi:'konsul' = buka formulir Konsultasi Langsung.
       ================================================================= */

    /* ---- Pendaftaran ---- */
    { id:'daftar', kat:'Pendaftaran', judul:'Cara daftar peserta', kunci:'daftar',
      desc:'Pilih yang sesuai, lalu daftar lewat kanal resmi.',
      tombol:[ {label:'Karyawan / perusahaan', page:'home', query:{q:'daftar perusahaan'}}, {label:'Pekerja mandiri', page:'home', query:{q:'daftar bpu'}},
               {label:'Proyek konstruksi', page:'home', query:{q:'daftar proyek konstruksi'}}, {label:'Pekerja migran', page:'home', query:{q:'daftar pmi'}} ],
      kata:['daftar','pendaftaran','jadi peserta','cara daftar','mendaftar','registrasi','ikut bpjs','daftar bpjs'] },
    { id:'daftar-pu', kat:'Pendaftaran', judul:'Daftar perusahaan dan karyawan (PU)', kunci:'daftar perusahaan', status:'draf', diperiksa:'',
      desc:'Pemberi kerja mendaftarkan usahanya dan karyawannya.',
      jawab:'Pemberi kerja mendaftarkan badan usaha dan karyawannya lewat kanal resmi atau kantor cabang. Setelah terdaftar, data karyawan dan iuran dikelola di SIPP Online.',
      tombol:[ {label:'Cara mendaftar (resmi)', ext:'daftarPu'}, {label:'Hitung iuran PU', page:'pu'}, {label:'Panduan SIPP: buat akun', page:'sipp', hash:'t-buat-akun'} ],
      kata:['daftar perusahaan','daftar pu','daftarkan karyawan','pendaftaran perusahaan','npp baru','badan usaha baru','pemberi kerja','perusahaan baru'] },
    { id:'daftar-bpu', kat:'Pendaftaran', judul:'Daftar sebagai pekerja mandiri (BPU)', kunci:'daftar bpu', status:'draf', diperiksa:'',
      desc:'Pekerja mandiri mendaftarkan dirinya sendiri.',
      jawab:'Pekerja mandiri mendaftar sendiri lewat situs BPU resmi, kantor cabang, atau mitra resmi. JKK dan JKM wajib, JHT boleh ditambah.',
      tombol:[ {label:'Pendaftaran BPU (resmi)', ext:'daftarBpu'}, {label:'Hitung iuran BPU', page:'bpu'} ],
      kata:['daftar bpu','daftar mandiri','daftar pekerja mandiri','pendaftaran bpu'] },
    { id:'daftar-jakon', kat:'Pendaftaran', judul:'Daftar proyek Jasa Konstruksi', kunci:'daftar proyek konstruksi', status:'draf', diperiksa:'',
      desc:'Proyek didaftarkan kontraktor lewat E-Jakon.',
      jawab:'Kontraktor mendaftarkan setiap proyek lewat E-Jakon, lalu membayar iuran sesuai tagihan proyek. Kuitansi dicek dan dicetak di E-Jakon.',
      tombol:[ {label:'E-Jakon (resmi)', ext:'ejakon'}, {label:'Hitung iuran proyek', page:'pu', query:{view:'konstruksi'}}, {label:'Cek kuitansi', ext:'ejakonKuitansi'} ],
      kata:['daftar proyek konstruksi','daftar proyek','pendaftaran proyek','daftar jakon','pendaftaran jasa konstruksi'] },
    { id:'daftar-pmi', kat:'Pendaftaran', judul:'Daftar sebagai pekerja migran (PMI)', kunci:'daftar pmi', status:'draf', diperiksa:'',
      desc:'Lewat portal PMI resmi atau Pelaksana Penempatan.',
      jawab:'Calon PMI dan PMI didaftarkan lewat portal PMI resmi atau Pelaksana Penempatan sebelum berangkat. Simpan bukti kepesertaannya.',
      tombol:[ {label:'Portal PMI (resmi)', ext:'pmiPortal'}, {label:'Hitung iuran PMI', page:'pmi'} ],
      kata:['daftar pmi','pendaftaran pmi','daftar pekerja migran','daftar tki','daftar tkw','daftar cpmi','daftar kerja luar negeri'] },

    /* ---- Klaim ---- */
    { id:'klaim', kat:'Klaim', judul:'Cara klaim manfaat', kunci:'klaim', status:'draf', diperiksa:'',
      desc:'Kanal klaim berbeda untuk tiap program.',
      jawab:'JHT diajukan lewat JMO, Lapak Asik, atau kantor cabang. JKP lewat portal SIAPkerja. JKK, JKM, dan JP di kantor cabang.',
      tombol:[ {label:'Cara klaim (resmi)', ext:'caraKlaim'}, {label:'Lapak Asik (online)', ext:'lapakAsik'}, {label:'Lacak status klaim', ext:'trackingKlaim'} ],
      kata:['klaim','cara klaim','pencairan','cair','pengajuan klaim','manfaat','ajukan klaim'] },
    { id:'klaim-jht', kat:'Klaim', judul:'Klaim JHT (Jaminan Hari Tua)', kunci:'klaim jht', status:'draf', diperiksa:'',
      desc:'Kanal resmi: JMO, Lapak Asik, atau kantor cabang.',
      jawab:'JHT bisa diajukan lewat aplikasi JMO, Lapak Asik, atau kantor cabang. Siapkan KTP, kartu peserta, buku rekening atas nama sendiri, dan dokumen sesuai alasan klaim.',
      tombol:[ {label:'Buka JMO', ext:'jmo'}, {label:'Lapak Asik', ext:'lapakAsik'}, {label:'Cara klaim (resmi)', ext:'caraKlaim'} ],
      kata:['klaim jht','cair jht','jht cair','pencairan jht','cairkan jht','ambil jht','ambil uang jht','tarik jht','cairin jht','pencairan dana jht','uang jht','jht sebagian','jht 10 persen','jht 30 persen',
            'resign cairkan','resign ambil jht','berhenti kerja ambil jht','keluar kerja jht','cara ambil jht','lapak asik',
            'klaim jht jmo','cairkan jht lewat jmo','klaim lewat aplikasi','klaim online'] },
    { id:'klaim-jkk', kat:'Klaim', judul:'Klaim JKK (Jaminan Kecelakaan Kerja)', kunci:'klaim jkk', status:'draf', diperiksa:'',
      desc:'Dilaporkan dan diajukan lewat kantor cabang.',
      jawab:'Kecelakaan kerja dilaporkan paling lambat 2×24 jam sejak kejadian (laporan tahap I), lalu laporan tahap II setelah perawatan selesai. Manfaat diajukan di kantor cabang.',
      tombol:[ {label:'Kantor cabang', page:'kontak', hash:'kantor'}, {label:'Cara klaim (resmi)', ext:'caraKlaim'} ],
      kata:['klaim jkk','kecelakaan kerja','kecelakaan','penyakit akibat kerja','pak','plkk','laporan kecelakaan','lapor kecelakaan','celaka saat kerja','kecelakaan saat kerja',
            'kecelakaan di tempat kerja','kecelakaan di jalan','kecelakaan perjalanan kerja','luka saat kerja','jatuh saat kerja','sakit karena kerja'] },
    { id:'klaim-jkm', kat:'Klaim', judul:'Klaim JKM (Jaminan Kematian)', kunci:'klaim jkm', status:'draf', diperiksa:'',
      desc:'Diajukan ahli waris di kantor cabang.',
      jawab:'Ahli waris mengajukan santunan di kantor cabang dengan surat keterangan kematian, KK, identitas, kartu peserta, dan rekening atas nama ahli waris.',
      tombol:[ {label:'Kantor cabang', page:'kontak', hash:'kantor'}, {label:'Cara klaim (resmi)', ext:'caraKlaim'} ],
      kata:['klaim jkm','meninggal','meninggal dunia','kematian','ahli waris','santunan kematian','uang duka','keluarga meninggal','suami meninggal','istri meninggal','orang tua meninggal',
            'beasiswa','beasiswa anak','beasiswa anak peserta','beasiswa sekolah','beasiswa anak sekolah'] },
    { id:'klaim-jp', kat:'Klaim', judul:'Klaim JP (Jaminan Pensiun)', kunci:'klaim jp', status:'draf', diperiksa:'',
      desc:'Diajukan di kantor cabang.',
      jawab:'Manfaat pensiun diajukan di kantor cabang dengan identitas, kartu peserta, KK, dan rekening atas nama penerima manfaat.',
      tombol:[ {label:'Kantor cabang', page:'kontak', hash:'kantor'}, {label:'Cara klaim (resmi)', ext:'caraKlaim'} ],
      kata:['klaim jp','klaim pensiun','uang pensiun','ambil pensiun','cair pensiun','pensiun cair','manfaat pensiun','pensiun berkala'] },
    { id:'klaim-jkp', kat:'Klaim', judul:'Klaim JKP (Jaminan Kehilangan Pekerjaan)', kunci:'klaim jkp', status:'draf', diperiksa:'',
      desc:'Lapor PHK dan klaim lewat portal SIAPkerja.',
      jawab:'Laporkan PHK dan ajukan klaim JKP di portal SIAPkerja (Kemnaker) dengan bukti PHK dari perusahaan.',
      tombol:[ {label:'SIAPkerja (resmi)', ext:'siapKerja'}, {label:'Cara klaim (resmi)', ext:'caraKlaim'} ],
      kata:['klaim jkp','phk','kena phk','di phk','dipecat','diberhentikan','korban phk','kehilangan pekerjaan','pemutusan hubungan kerja','siapkerja','siap kerja'] },
    { id:'tracking', kat:'Kanal resmi', judul:'Lacak status klaim', desc:'Layanan pelacakan klaim resmi BPJS Ketenagakerjaan.', ext:'trackingKlaim',
      kata:['lacak status klaim','cek status klaim','tracking klaim','lacak klaim','status pengajuan','status klaim'] },
    { id:'lapak-asik', kat:'Kanal resmi', judul:'Lapak Asik — layanan klaim online', desc:'Kanal resmi pengajuan klaim secara daring.', ext:'lapakAsik',
      kata:['lapakasik','klaim online lapak asik','antrean online'] },
    { id:'siapkerja', kat:'Kanal resmi', judul:'Portal SIAPkerja (Kemnaker)', desc:'Lapor PHK dan klaim JKP.', ext:'siapKerja',
      kata:['portal siapkerja','lapor phk'] },

    /* ---- Status kepesertaan (peserta). HRD diarahkan ke Panduan SIPP. ---- */
    { id:'admin-pu-peserta', kat:'Kepesertaan', judul:'Sudah berhenti kerja, status masih aktif', ikon:'users', kunci:'status masih aktif', status:'draf', diperiksa:'',
      desc:'Status karyawan dinonaktifkan oleh perusahaan.',
      jawab:'Untuk karyawan (Penerima Upah), penonaktifan dilaporkan oleh perusahaan. Hubungi HRD atau pemberi kerja Anda.',
      tombol:[ {label:'Cek status di JMO', ext:'jmo'}, {label:'Panduan untuk HRD', page:'sipp', hash:'t-karyawan-keluar'} ],
      kata:['status masih aktif','sudah resign masih aktif','belum dinonaktifkan','belum di nonaktifkan','masih terdaftar di perusahaan lama','resign','berhenti kerja','keluar kerja','pindah kerja','status peserta'] },
    { id:'admin-bpu', kat:'Kepesertaan', judul:'Iuran BPU telat atau status nonaktif', ikon:'refresh', kunci:'tunggakan bpu', status:'draf', diperiksa:'',
      desc:'Tunggakan, nonaktif, dan aktif kembali.',
      jawab:'Tunggakan iuran BPU diperhitungkan paling lama 3 bulan berturut-turut; setelah itu perlindungan nonaktif. Perlindungan bisa diaktifkan kembali tanpa menghitung tunggakan sebelumnya.',
      tombol:[ {label:'Hitung iuran BPU', page:'bpu'}, {label:'Pendaftaran BPU (resmi)', ext:'daftarBpu'} ],
      kata:['tunggakan bpu','bpu nonaktif','aktifkan kembali bpu','telat bayar bpu','bpu tidak aktif','menunggak'] },

    /* ---- Panduan SIPP (sipp/) ----
       19 tutorial, langkah, masalah umum, dan istilah diambil otomatis dari sipp/data/sipp-data.js
       (lihat SIPP_CARI di bawah). Di sini hanya pintu utama, portal resmi, dan halaman Rekap bulanan. */
    { id:'sipp', kat:'Panduan SIPP', judul:'Panduan SIPP', desc:'Langkah bergambar untuk HRD: akun, rekap bulanan, iuran, dan data perusahaan.', page:'sipp',
      kata:['sipp','sipp online','new sipp','sistem informasi pelaporan peserta','laporan perusahaan','tutorial sipp','panduan sipp',
            'hrd','admin perusahaan','personalia','pengurus perusahaan'] },
    { id:'sipp-portal', kat:'Kanal resmi', judul:'Masuk SIPP Online (resmi)', desc:'Portal resmi administrasi kepesertaan perusahaan.', ext:'sipp',
      kata:['website sipp','link sipp','alamat sipp','portal sipp'] },
    { id:'sipp-iuran', kat:'Panduan SIPP', judul:'Rekap data dan iuran bulanan', desc:'Urutan kerja tiap bulan: buka periode, catat perubahan, hitung iuran, finalisasi, lalu bayar.', page:'sipp', hash:'siklus',
      kata:['mutasi data','mutasi','rekap bulanan','rekap data','alur sipp','urutan sipp','tiap bulan sipp','tagihan iuran','rincian iuran','denda iuran',
            'perubahan data','koreksi data tenaga kerja','ubah data pekerja','bulan iuran','status draft','hapus periode','refresh tk','data karyawan tidak cocok','data tidak sesuai',
            'sinkronisasi data','tk tidak muncul','jumlah tk berbeda'] },

    /* ---- JMO ---- */
    { id:'jmo', kat:'JMO', judul:'Aplikasi JMO (Jamsostek Mobile)', ikon:'smartphone', kunci:'aplikasi jmo', status:'draf', diperiksa:'',
      desc:'Aplikasi resmi untuk peserta.',
      jawab:'JMO adalah aplikasi resmi peserta untuk cek saldo JHT, kartu digital, dan klaim JHT. Unduh hanya dari Google Play atau App Store.',
      tombol:[ {label:'Buka atau unduh JMO', ext:'jmo'}, {label:'Google Play', ext:'jmoPlayStore'}, {label:'App Store', ext:'jmoAppStore'} ],
      kata:['aplikasi jmo','jmo','jamsostek mobile','bpjstku','aplikasi bpjs','aplikasi bpjs ketenagakerjaan','tutorial jmo','panduan jmo','unduh jmo','download jmo'] },
    { id:'jmo-akun', kat:'JMO', judul:'Daftar dan aktivasi akun JMO', ikon:'smartphone', kunci:'aktivasi jmo', status:'draf', diperiksa:'',
      desc:'Unduh, daftar, dan amankan akun.',
      jawab:'Unduh JMO, lalu daftar dan aktifkan akun mengikuti petunjuk di aplikasi. Jangan bagikan OTP atau kata sandi kepada siapa pun. Bila tetap tidak bisa masuk, hubungi Contact Center 175.',
      tombol:[ {label:'Buka JMO', ext:'jmo'}, {label:'Telepon 175', url:'tel:175'} ],
      kata:['aktivasi jmo','daftar jmo','registrasi jmo','otp jmo','kode otp jmo','otp jmo tidak masuk','lupa password jmo','lupa kata sandi jmo','lupa sandi jmo','lupa pin jmo','tidak bisa login jmo','gagal login jmo','akun jmo'] },
    { id:'jmo-saldo', kat:'JMO', judul:'Cek saldo JHT dan kartu digital', ikon:'smartphone', kunci:'cek saldo jht', status:'draf', diperiksa:'',
      desc:'Lewat aplikasi JMO.',
      jawab:'Saldo JHT, status kepesertaan, dan kartu digital bisa dilihat di aplikasi JMO setelah akun aktif.',
      tombol:[ {label:'Buka JMO', ext:'jmo'} ],
      kata:['cek saldo jht','cek saldo','saldo jht','kartu digital','kartu peserta','cek status kepesertaan','cek kepesertaan','kartu bpjs'] },

    /* ---- Formulir (halaman formulir resmi tidak bisa dibuka saat dicek 25 Sep 2026) ---- */
    { id:'formulir', kat:'Formulir', judul:'Formulir pendaftaran dan klaim', kunci:'formulir',
      desc:'Sumber formulir resmi belum tersedia di sini. Petugas akan membantu formulir yang Anda perlukan.',
      tombol:[ {label:'Minta dihubungi', aksi:'konsul'}, {label:'Kantor cabang', page:'kontak', hash:'kantor'} ],
      kata:['formulir','form','download formulir','unduh formulir','dokumen','blanko','formulir jht','formulir klaim jht','formulir jkk','formulir kecelakaan','formulir jkm','formulir kematian',
            'formulir ahli waris','formulir jp','formulir pensiun','formulir jkp','formulir phk','formulir kehilangan pekerjaan','formulir beasiswa','formulir pendaftaran perusahaan',
            'formulir pendaftaran pekerja','formulir perubahan data','f1','f1a','f3','f4','f5','f6','f7','formulir 1','formulir 1a','formulir 3','formulir 4','formulir 5','formulir 6','formulir 7',
            'laporan kecelakaan tahap 1','laporan kecelakaan tahap 2'] },

    /* ---- Dasar hukum (bagian di Info program) ---- */
    { id:'peraturan', kat:'Dasar hukum', judul:'Dasar hukum', desc:'PP dan Permenaker beserta PDF resmi.', page:'program', hash:'dasar-hukum', ikon:'scale',
      kata:['peraturan','dasar hukum','regulasi','pp','permenaker','undang undang','aturan'] },
    { id:'per-jkk', kat:'Dasar hukum', judul:'Aturan JKK (PP 44/2015 dan perubahannya)', desc:'Termasuk lampiran kelompok risiko PP 82/2019.', page:'program', query:{program:'jkk'}, hash:'dasar-hukum', ikon:'scale',
      kata:['pp 44','pp 44 2015','pp 82','pp 82 2019','pp 49 2023','lampiran risiko','kelompok risiko pp','peraturan jkk','aturan jkk','dasar hukum jkk','regulasi jkk'] },
    { id:'per-jkm', kat:'Dasar hukum', judul:'Aturan JKM', desc:'PP 44/2015 dan perubahannya.', page:'program', query:{program:'jkm'}, hash:'dasar-hukum', ikon:'scale',
      kata:['peraturan jkm','aturan jkm','dasar hukum jkm','regulasi jkm'] },
    { id:'per-jht', kat:'Dasar hukum', judul:'Aturan JHT', desc:'PP 46/2015, PP 60/2015, dan Permenaker 5/2021.', page:'program', query:{program:'jht'}, hash:'dasar-hukum', ikon:'scale',
      kata:['pp 46','pp 46 2015','pp 60','pp 60 2015','peraturan jht','aturan jht','dasar hukum jht','regulasi jht'] },
    { id:'per-jp', kat:'Dasar hukum', judul:'Aturan JP', desc:'PP 45/2015 tentang Jaminan Pensiun.', page:'program', query:{program:'jp'}, hash:'dasar-hukum', ikon:'scale',
      kata:['pp 45','pp 45 2015','peraturan jp','aturan jp','dasar hukum jp','peraturan pensiun','aturan pensiun'] },
    { id:'per-jkp', kat:'Dasar hukum', judul:'Aturan JKP', desc:'PP 6/2025 (perubahan PP 37/2021).', page:'program', query:{program:'jkp'}, hash:'dasar-hukum', ikon:'scale',
      kata:['pp 6 2025','pp 37 2021','peraturan jkp','aturan jkp','dasar hukum jkp'] },
    { id:'per-bpu', kat:'Dasar hukum', judul:'Aturan BPU & penyesuaian iuran', desc:'Termasuk PP 50/2025 tentang penyesuaian iuran BPU.', page:'program', query:{program:'bpu'}, hash:'dasar-hukum', ikon:'scale',
      kata:['pp 50','pp 50 2025','aturan bpu','peraturan bpu','dasar hukum bpu','permenaker 5 2021'] },
    { id:'per-pmi', kat:'Dasar hukum', judul:'Aturan jaminan sosial PMI', desc:'Permen P2MI/BP2MI 9/2026 (pengganti Permenaker 4/2023).', page:'program', query:{program:'pmi'}, hash:'dasar-hukum', ikon:'scale',
      kata:['permen p2mi 9 2026','p2mi','bp2mi','permenaker 4 2023','aturan pmi','peraturan pmi','dasar hukum pmi'] },
    { id:'per-jakon', kat:'Dasar hukum', judul:'Aturan Jasa Konstruksi', desc:'Permenaker 5/2021 dan perubahannya (Permenaker 1/2025).', page:'program', query:{program:'jakon'}, hash:'dasar-hukum', ikon:'scale',
      kata:['permenaker 1 2025','aturan jakon','peraturan jakon','aturan jasa konstruksi','peraturan jasa konstruksi'] },

    /* ---- Kontak ---- */
    { id:'kantor', kat:'Kontak', judul:'Kantor cabang & lokasi', desc:'Alamat, jam layanan, dan peta kantor cabang; direktori kantor resmi.', page:'kontak', hash:'kantor',
      kata:['kantor','kantor cabang','alamat kantor','lokasi kantor','kantor terdekat','kantor bpjs','alamat bpjs','lokasi bpjs','unit layanan','kcp','jam layanan','jam buka','pamekasan','kantor pamekasan','bpjs pamekasan','peta','maps','google maps','arah ke kantor'] },
    { id:'petugas', kat:'Kontak', judul:'Konsultasi langsung (minta dihubungi)', desc:'Tinggalkan nomor HP, petugas yang menghubungi Anda melalui telepon atau WhatsApp.', page:'kontak', hash:'konsultasi',
      kata:['konsultasi','konsultasi langsung','minta dihubungi','hubungi kami','ditelepon','telepon balik','telpon balik','callback','tanya petugas','hubungi petugas','chat petugas','wa petugas','whatsapp','wa','nomor wa','cs','customer service','bantuan','petugas','nomor telepon kantor','nomor hp petugas'] },
    { id:'kanal', kat:'Kontak', judul:'Contact Center 175 & kanal resmi', desc:'Daftar kanal resmi BPJS Ketenagakerjaan.', page:'kontak', hash:'kanal',
      kata:['call center','contact center','175','pengaduan','kanal resmi','website resmi','aplikasi resmi','keluhan'] },

    /* ---- Pengelola situs ---- */
    { id:'status', kat:'Pengelola', judul:'Status konten situs', desc:'Kesiapan konten: draf, kartu jawaban, konfigurasi, dan uji pencarian.', page:'status',
      kata:['status konten','audit konten','kurator','pengelola situs'] }
  ],

  /* =================================================================
     PANDUAN SIPP DI PENCARIAN UTAMA
     Tutorial (19), langkah, masalah umum ("gagal"), dan istilah dibaca langsung dari
     sipp/data/sipp-data.js, jadi isi Panduan SIPP cukup diubah di sana.
     tambahKata : kata sehari-hari tambahan per tutorial (bahasa pengunjung situs utama)
     buangKata  : kata di sipp-data.js yang TIDAK dipakai di pencarian utama karena bentrok
                  dengan kebutuhan peserta (mis. "phk" = klaim JKP, "kartu peserta" = JMO)
     istilah    : istilah yang dilewati (sudah punya kartu sendiri) dan tutorial terkait per istilah
     ================================================================= */
  sipp: {
    tambahKata: {
      'buat-akun': ['akun sipp','buat akun sipp','daftar akun sipp','user sipp','daftar sipp'],
      'login': ['login sipp','masuk sipp','otp sipp','lupa password sipp','lupa kata sandi sipp','pilih perusahaan sipp'],
      'karyawan-masuk': ['tambah tenaga kerja','tambah karyawan','tambah karyawan baru','tambah pekerja','karyawan masuk','upload tenaga kerja','upload tk','input tenaga kerja',
                         'tambah peserta baru','daftarkan pekerja baru','sipp tambah','tambah tk sipp','tambah pekerja sipp'],
      'karyawan-keluar': ['nonaktif tenaga kerja','nonaktifkan tenaga kerja','nonaktif tk','nonaktifkan','nonaktif pekerja','nonaktif karyawan','karyawan keluar','karyawan resign',
                          'laporkan resign','nonaktif sipp','sipp nonaktif','nonaktif pekerja sipp','laporan pekerja keluar','pekerja keluar'],
      'ubah-upah': ['update upah','upload upah','koreksi upah','perubahan upah','upah sipp','sipp upah','naik gaji','kenaikan upah'],
      'hitung-iuran': ['hitung iuran sipp','tombol hitung iuran','klik hitung iuran','hitung ulang iuran','tombol finalisasi tidak aktif','finalisasi tidak bisa','finalisasi gak bisa','finalisasi ga bisa','tidak bisa finalisasi','gak bisa finalisasi'],
      'bayar': ['bayar iuran sipp','bayar sipp','bayar iuran perusahaan','cara bayar iuran perusahaan','metode pembayaran sipp','jatuh tempo iuran'],
      'finalisasi': ['lakukan finalisasi','cara finalisasi'],
      'tambah-pkbu': ['npp','tambah npp','hapus npp','nonaktif npp','nomor pendaftaran perusahaan'],
      'buka-bulan': ['buka bulan iuran','tambah periode pelaporan','buka periode'],
      'cek-bayar': ['sudah bayar belum posting','status belum paid','bukti bayar iuran','cetak bukti bayar','bukti pembayaran iuran'],
      'kenali': ['kenali sipp','menu sipp','tampilan sipp','layar sipp','kenali menu sipp','dashboard sipp'],
      'profil': ['ubah alamat perusahaan','alamat perusahaan sipp','ubah profil perusahaan','ganti email perusahaan','ubah kontak perusahaan','ganti pengurus'],
      'kartu': ['cetak kartu peserta karyawan']
    },
    buangKata: ['npp','kpj','nik','password','registrasi','masuk','resign','keluar','berhenti','phk','pensiun','meninggal','kartu','kartu peserta','kartu digital',
                'bayar','pembayaran','qris','transfer','bank','e-wallet','program','skala usaha','mikro','kecil','menengah','jkp','usia pensiun','alamat','kontak','telepon',
                'cabang','status','hitung','premi','upah','gaji','umk','f1a','f1b','f2','tagihan','channel','menu','tampilan','koreksi','hapus','individu','kode iuran','kode bayar',
                'kode pembayaran','kode tagihan','billing','perubahan data','mutasi data','hitung iuran','bayar iuran','total iuran'],
    istilah: {
      lewati: ['SIPP','JKK','JKM','JHT','JP','Upah','NIK','NPP','OTP','Kode iuran','Hitung Iuran','Finalisasi','Mutasi data','Periode pelaporan','TK'],
      tutorial: { 'Divisi':'buat-akun', 'PK/BU':'tambah-pkbu', 'Pembina':'#pembina', 'KPJ':'karyawan-masuk', 'Peserta Aktif / Baru / Nonaktif':'kenali', 'Rapel':'ubah-upah',
                  'Approval':'#pembina', 'Draft':'#siklus', 'Posting':'cek-bayar', 'PAID / UNPAID':'cek-bayar', 'Kotak abu-abu':'#l-kotak-abu', 'Kode paket':'kenali',
                  'F1A / F1B / F2':'laporan', 'DSJHT':'#pembina' }
    }
  }
};
