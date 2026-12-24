/* =====================================================================
   KLAIM & MANFAAT — isi halaman program.html ("Klaim & manfaat").
   Disusun agar mudah disunting: ubah kalimat di antara tanda kutip saja.
   Teks disetujui Hafidz 24 Des 2026.

   id        : jangan diubah (dipakai tautan program.html#jht dan pencarian)
   judul     : keadaan yang dipilih pengunjung
   pendek    : judul singkat di kepala halaman HP
   utama     : jawaban terpenting (tampil besar di kotak hijau)
   ket       : satu kalimat pendukung
   tombol    : tombol pertama = tindakan utama. ext = kanal resmi (SITE_CONFIG.links), page = halaman situs
   daftar    : maksimal 4 butir; boleh ['teks', 'nilai'] agar nilainya tampil di kanan
   siapkan   : dokumen atau langkah yang perlu disiapkan
   formulir  : id formulir resmi di data/formulir.js
   Manfaat lengkap, iuran, dan sumber tiap program diambil dari data/program.js.
   ===================================================================== */
window.KLAIM = {
  versi:'1.0.0', status:'terverifikasi', diperiksa:'2026-12-24',
  tanya:'Silakan pilih keadaan Anda',
  kejadian:[
    { id:'jht', judul:'Mencairkan Jaminan Hari Tua', pendek:'Mencairkan JHT', singkat:'JHT',
      utama:'Ajukan melalui aplikasi JMO',
      ket:'Dapat juga melalui Lapak Asik atau kantor cabang.',
      tombol:[ { label:'Buka JMO', ext:'jmo' }, { label:'Lapak Asik', ext:'lapakAsik' }, { label:'Kantor cabang', page:'kontak', hash:'kantor' } ],
      daftarJudul:'Dapat dicairkan saat',
      daftar:[ 'Berhenti bekerja atau mengalami PHK', 'Kontrak kerja berakhir', 'Berusia 56 tahun' ],
      siapkanJudul:'Yang perlu disiapkan',
      siapkan:[ 'KTP', 'Kartu peserta', 'Buku rekening atas nama sendiri', 'Dokumen sesuai alasan klaim' ],
      formulir:[ 'f5' ] },

    { id:'jkp', judul:'Kehilangan pekerjaan (PHK)', pendek:'Kehilangan pekerjaan', singkat:'JKP',
      utama:'60% upah, paling lama 6 bulan',
      ket:'Disertai pelatihan kerja dan informasi lowongan.',
      tombol:[ { label:'Lapor di SIAPkerja', ext:'siapKerja' }, { label:'Cara klaim resmi', ext:'caraKlaim' } ],
      daftarJudul:'Syarat utama',
      daftar:[ 'Masa iur 12 bulan dalam 24 bulan terakhir', 'Didaftarkan sebelum berusia 54 tahun', 'Terdaftar di JKN' ],
      siapkanJudul:'Yang perlu disiapkan',
      siapkan:[ 'Bukti PHK dari perusahaan' ],
      formulir:[ 'f6', 'f6a', 'f6b' ],
      catatan:'Upah yang dihitung paling tinggi Rp5.000.000.' },

    { id:'jkk', judul:'Mengalami kecelakaan kerja', pendek:'Kecelakaan kerja', singkat:'JKK',
      utama:'Mohon dilaporkan paling lambat 2×24 jam',
      ket:'Perawatan ditanggung sesuai kebutuhan medis.',
      tombol:[ { label:'Kantor cabang', page:'kontak', hash:'kantor' }, { label:'Cara klaim resmi', ext:'caraKlaim' } ],
      daftarJudul:'Manfaat yang diterima',
      daftar:[ 'Perawatan dan pengobatan', 'Santunan selama tidak mampu bekerja', 'Bila meninggal dunia: 48 × upah dan santunan lain' ],
      siapkanJudul:'Urutan laporan',
      siapkan:[ 'Laporan tahap I dalam 2×24 jam sejak kejadian', 'Laporan tahap II setelah perawatan selesai' ],
      formulir:[ 'f3kk1', 'f3akk2', 'f3bkk3' ] },

    { id:'jkm', judul:'Peserta meninggal dunia', pendek:'Santunan kematian', singkat:'JKM',
      sapa:'Kami turut berduka cita.',
      utama:'Rp42.000.000 untuk ahli waris',
      ket:'Diajukan ahli waris di kantor cabang.',
      tombol:[ { label:'Petunjuk ke kantor', page:'kontak', hash:'kantor' }, { label:'Cara klaim resmi', ext:'caraKlaim' } ],
      daftarJudul:'Rinciannya',
      daftar:[ ['Santunan kematian', 'Rp20 juta'], ['Santunan berkala', 'Rp12 juta'], ['Biaya pemakaman', 'Rp10 juta'] ],
      siapkanJudul:'Yang perlu disiapkan',
      siapkan:[ 'Surat keterangan kematian', 'KK dan identitas', 'Kartu peserta', 'Rekening atas nama ahli waris' ],
      formulir:[ 'f4', 'beasiswa' ] },

    { id:'jp', judul:'Memasuki usia pensiun', pendek:'Usia pensiun', singkat:'JP',
      utama:'Uang pensiun setiap bulan',
      ket:'Diajukan di kantor cabang.',
      tombol:[ { label:'Petunjuk ke kantor', page:'kontak', hash:'kantor' }, { label:'Cara klaim resmi', ext:'caraKlaim' } ],
      daftarJudul:'Yang perlu diketahui',
      daftar:[ 'Masa iur 15 tahun atau lebih: dibayar setiap bulan', 'Kurang dari 15 tahun: dibayar sekaligus', 'Berlanjut ke janda, duda, atau anak' ],
      siapkanJudul:'Yang perlu disiapkan',
      siapkan:[ 'Identitas dan KK', 'Kartu peserta', 'Rekening atas nama penerima manfaat' ],
      formulir:[ 'f7', 'f7a' ] }
  ]
};
