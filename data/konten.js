/* =====================================================================
   KONTEN HALAMAN — Cara bayar iuran (QRIS).
   Isi halaman Pendaftaran, Klaim, Tambah/Nonaktif Pekerja, SIPP lama, JMO, dan
   Formulir dihapus Des 2026; jawabannya kini berupa kartu jawaban di data/layanan.js.
   Setiap blok punya status: 'draf' (belum diverifikasi) atau 'terverifikasi'.
   Setelah dicek terhadap sumber resmi, ubah status menjadi 'terverifikasi'
   dan isi tanggal di "diperiksa". Halaman status-konten.html merangkum semuanya.
   Tautan: page = kunci SITE_CONFIG.pages · ext = kunci SITE_CONFIG.links · url = tautan langsung
   ===================================================================== */
window.KONTEN = {
  version: '1.3.0',
  diperbarui: '2026-12-24',

  /* ---------------- Cara bayar iuran (tampil di simulasi.html#bayar-iuran) ----------------
     Gambar langkah: assets/img/tutorial/bayar-*.webp (tangkapan layar ponsel, data penting sudah disamarkan).
     Langkah dengan qris:true diberi tanda "QRIS". Untuk mengganti gambar, timpa berkas dengan nama yang sama. */
  bayarIuran: {
    status:'draf', diperiksa:'2026-11-09',
    judul:'Cara bayar iuran melalui situs resmi',
    ringkas:'Bayar iuran dari HP tanpa antre: cukup kode iuran dan aplikasi bank atau dompet digital yang mendukung QRIS.',
    kanal:{ label:'Buka Kanal Pembayaran resmi', url:'https://www.bpjsketenagakerjaan.go.id/kanal-pembayaran.html' },
    siapkan:[
      'Kode iuran sesuai jenis peserta',
      'Aplikasi bank atau dompet digital yang dapat memindai QRIS',
      'Saldo cukup sesuai total iuran'
    ],
    kode:[
      { segmen:'Pekerja Badan Usaha', format:'12 digit, diawali angka 4', contoh:'4XXXXXXXXXXX' },
      { segmen:'Pekerja Mandiri/Informal', format:'NIK pendaftar (16 digit KTP)', contoh:'NIK' },
      { segmen:'Pekerja Mandiri/Informal melalui kelompok', format:'16 digit, diawali 0626', contoh:'0626XXXXXXXXXXXX' },
      { segmen:'Pekerja Proyek', format:'12 digit, diawali angka 6', contoh:'6XXXXXXXXXXX' },
      { segmen:'Pekerja Migran', format:'ID billing 16 digit, diawali 0625', contoh:'0625XXXXXXXXXXXX' }
    ],
    langkah:[
      { judul:'Buka kanal pembayaran resmi', gambar:'bayar-1-buka.webp',
        teks:'Buka bpjsketenagakerjaan.go.id/kanal-pembayaran.html di HP Anda. Mohon pastikan alamatnya benar.' },
      { judul:'Masukkan kode iuran, lalu tekan Bayar', gambar:'bayar-2-kode.webp',
        teks:'Ketik kode iuran pada kolom "Masukkan Kode Iuran Anda".' },
      { judul:'Cocokkan datanya', gambar:'bayar-3-cek.webp',
        teks:'Periksa nama perusahaan atau proyek, NPP, dan bulan iuran. Bila tidak sesuai, mohon tidak dilanjutkan dan periksa kembali kode iurannya.' },
      { judul:'Periksa total iurannya', gambar:'bayar-4-total.webp',
        teks:'Lihat rincian per program dan Total Iuran, lalu tekan "Pilih Metode Pembayaran".' },
      { judul:'Pilih QRIS', gambar:'bayar-5-qris.webp', qris:true,
        teks:'Pada bagian Pembayaran Instan, pilih QRIS. Satu kode QR dapat dibayar dari banyak aplikasi bank dan dompet digital.' },
      { judul:'Tekan Bayar untuk membuat kode QR', gambar:'bayar-6-bayar.webp', qris:true,
        teks:'Baca petunjuk singkat yang muncul, lalu tekan tombol hijau Bayar.' },
      { judul:'Pindai kodenya, lalu cek status', gambar:'bayar-7-scan.webp', qris:true,
        teks:'Pindai kode QR dengan aplikasi bank atau dompet digital, periksa nama dan nominalnya, lalu selesaikan di aplikasi Anda. Setelah berhasil, tekan "Check Status Bayar".' }
    ],
    tipsQris:[
      'Membayar dari HP yang sama? Simpan tangkapan layar kode QR, lalu buka menu QRIS di aplikasi bank atau dompet digital dan pilih ikon galeri.',
      'Mohon pastikan nominal di aplikasi sama dengan Total Iuran sebelum menyetujui pembayaran.',
      'Bila pembayaran gagal atau kode QR tidak dapat dipindai, silakan mengulang dari langkah 2 untuk membuat kode baru.'
    ],
    metodeLain:{
      gambar:'bayar-metode-lain.webp',
      teks:'Selain QRIS, halaman "Pilih Metode Pembayaran" juga menyediakan mobile banking, internet banking, dan bank kerja sama. Silakan pilih bank Anda, lalu ikuti petunjuk yang muncul.',
      grup:[
        { judul:'Mobile banking', isi:'BNI Mobile Banking, BSI Mobile Banking, Livin\' by Mandiri, Bank Jatim' },
        { judul:'Internet banking', isi:'Internet Banking BRI, KlikBCA, OCTO Clicks, BNIDirect, Livin\' by Mandiri' },
        { judul:'Bank kerja sama', isi:'Mandiri, BRI, BNI, BTN, dan lainnya' }
      ],
      catatan:'Daftar sesuai tampilan saat diperiksa (9 Nov 2026) dan dapat berubah sewaktu-waktu.'
    },
    keamanan:'Mohon membayar hanya melalui bpjsketenagakerjaan.go.id atau kanal resmi lainnya. Petugas kami tidak pernah meminta iuran ditransfer ke rekening pribadi. PIN dan OTP mohon tidak dibagikan kepada siapa pun.',
    sumber:[ { label:'Kanal Pembayaran Iuran BPJAMSOSTEK', url:'https://www.bpjsketenagakerjaan.go.id/kanal-pembayaran.html' } ]
  }
};
