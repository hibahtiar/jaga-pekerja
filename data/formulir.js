/* =====================================================================
   FORMULIR RESMI — tautan unduhan dari situs resmi BPJS Ketenagakerjaan.
   Sumber: https://www.bpjsketenagakerjaan.go.id/search.html, tab "Formulir"
   (tab "Formulir Jaminan" dan "Formulir Kepesertaan"), diperiksa 24 Des 2026.
   Dipakai halaman Formulir (unduh-formulir.html), Klaim & manfaat (data/klaim.js › formulir), dan pencarian.
   Formulir KLAIM hanya berupa tautan ke situs resmi. Formulir KEPESERTAAN bertanda isi:1 dapat diisi
   di isi-formulir.html (kolomnya di data/isi-formulir.js), lalu diunduh sebagai PDF.

   id     : jangan diubah (dipakai tautan unduh-formulir.html#f5, isi-formulir.html#f1a, dan data/klaim.js)
   judul  : kegunaannya, dengan bahasa sehari-hari · nomor: nama resmi formulirnya
   berkas : nama berkas di situs resmi. Bila tautannya berubah, cukup ganti di sini
   isi    : 1 = dapat diisi di isi-formulir.html
   kata   : kata kunci pencarian
   ===================================================================== */
window.FORMULIR = {
  diperiksa:'2026-12-24',
  alamat:'https://www.bpjsketenagakerjaan.go.id/assets/uploads/formulir/',
  halaman:'https://www.bpjsketenagakerjaan.go.id/search.html',
  kelompok:[
    { id:'klaim', judul:'Untuk klaim', pendek:'Klaim', isi:[
      { id:'f5',     judul:'Mencairkan Jaminan Hari Tua', nomor:'Formulir 5', berkas:'Formulir_F5_Klaim_JHT.pdf', ke:'jht',
        kata:['formulir jht','formulir klaim jht','formulir 5','formulir f5','f5','form jht','formulir pencairan jht'] },
      { id:'f4',     judul:'Santunan kematian', nomor:'Formulir 4', berkas:'Formulir_4_BPJS_Ketenagakerjaan.pdf', ke:'jkm',
        kata:['formulir jkm','formulir klaim jkm','formulir kematian','formulir ahli waris','formulir 4','formulir f4','f4','form jkm','formulir santunan kematian'] },
      { id:'f3kk1',  judul:'Laporan kecelakaan kerja tahap I', nomor:'Formulir 3 KK 1', berkas:'Formulir_3KK1_BPJS_Ketenagakerjaan.pdf', ke:'jkk',
        kata:['formulir jkk','formulir kecelakaan','formulir kecelakaan kerja','laporan kecelakaan tahap 1','formulir 3','formulir f3','f3','formulir 3 kk 1','kk1','form jkk'] },
      { id:'f3akk2', judul:'Laporan kecelakaan kerja tahap II', nomor:'Formulir 3a KK 2', berkas:'FORM_3A_KK_2_BPJS_Ketenagakerjaan.pdf', ke:'jkk',
        kata:['laporan kecelakaan tahap 2','formulir 3a','formulir 3a kk 2','f3a','kk2'] },
      { id:'f3bkk3', judul:'Keterangan dokter, kecelakaan kerja', nomor:'Formulir 3b KK 3', berkas:'Formulir_3bKK3_BPJS_Ketenagakerjaan.pdf', ke:'jkk',
        kata:['surat keterangan dokter jkk','keterangan dokter kecelakaan kerja','formulir 3b','formulir 3b kk 3','f3b','kk3'] },
      { id:'f3pak1', judul:'Laporan penyakit akibat kerja tahap I', nomor:'Formulir 3 PAK 1', berkas:'Formulir_3_PAK1_Bpjs_Ketenagakerjaan.pdf', ke:'jkk',
        kata:['formulir penyakit akibat kerja','formulir pak','formulir 3 pak 1','pak1'] },
      { id:'f3apak2',judul:'Laporan penyakit akibat kerja tahap II', nomor:'Formulir 3a PAK 2', berkas:'Formulir_3_PAK_2_BPJS_Ketenagakerjaan.pdf', ke:'jkk',
        kata:['formulir 3a pak 2','pak2'] },
      { id:'f3bpak3',judul:'Keterangan dokter, penyakit akibat kerja', nomor:'Formulir 3b PAK 3', berkas:'F3B_PAK_Surat_Keterangan_dokter_kasus_penyakit_akibat_kerja.pdf', ke:'jkk',
        kata:['keterangan dokter penyakit akibat kerja','formulir 3b pak 3','pak3'] },
      { id:'f6',     judul:'Manfaat uang tunai saat kehilangan pekerjaan', nomor:'Formulir 6', berkas:'Formulir_6_BPJS_Ketenagakerjaan__.pdf', ke:'jkp',
        kata:['formulir jkp','formulir phk','formulir kehilangan pekerjaan','formulir 6','formulir f6','f6','form jkp'] },
      { id:'f6a',    judul:'Komitmen mencari pekerjaan', nomor:'Formulir 6a', berkas:'Formulir_6a__BPJS_Ketenagakerjaan_.pdf', ke:'jkp',
        kata:['formulir 6a','f6a','komitmen aktivitas pencarian kerja'] },
      { id:'f6b',    judul:'Konfirmasi manfaat JKP', nomor:'Formulir 6b', berkas:'Formulir_6b__BPJS_Ketenagakerjaan_.pdf', ke:'jkp',
        kata:['formulir 6b','f6b','konfirmasi manfaat jkp'] },
      { id:'f7',     judul:'Mengajukan Jaminan Pensiun', nomor:'Formulir 7', berkas:'FORMULIR_7_-_PENGAJUAN_PEMBAYARAN_JAMINAN_PENSIUN.pdf', ke:'jp',
        kata:['formulir jp','formulir klaim jp','formulir pensiun','formulir 7','formulir f7','f7','form jp'] },
      { id:'f7a',    judul:'Konfirmasi Jaminan Pensiun berkala', nomor:'Formulir 7a', berkas:'FORMULIR_7A_-_LEMBAR_KONFIRMASI_JAMINAN_PENSIUN_BERKALA.pdf', ke:'jp',
        kata:['formulir 7a','f7a','lembar konfirmasi pensiun','konfirmasi pensiun berkala'] },
      { id:'beasiswa', judul:'Beasiswa anak peserta', nomor:'Formulir Pengajuan Pembayaran Manfaat Beasiswa', berkas:'Form_Beasiswa_BPJS_Ketenagakerjaan.pdf', ke:'jkm',
        kata:['formulir beasiswa','form beasiswa','formulir beasiswa anak'] },
      { id:'beasiswa-ubah', judul:'Mengubah penerima beasiswa', nomor:'Formulir Perubahan Beasiswa', berkas:'Form_Perubahan_Beasiswa_BPJS_Ketenagakerjaan.pdf', ke:'jkm',
        kata:['formulir perubahan beasiswa','ubah penerima beasiswa'] },
      { id:'f3pmi',  judul:'Manfaat pekerja migran', nomor:'Formulir F3 PMI', berkas:'Formulir_F3_KK_PMI.pdf',
        kata:['formulir klaim pmi','formulir manfaat pmi','formulir klaim pekerja migran'] }
    ]},
    { id:'peserta', judul:'Untuk kepesertaan', pendek:'Kepesertaan', isi:[
      { id:'f1', isi:1, judul:'Mendaftarkan perusahaan', nomor:'Formulir 1', berkas:'Formulir_1_BPJS_Ketenagakerjaan.pdf',
        kata:['formulir pendaftaran perusahaan','formulir pendaftaran pemberi kerja','formulir 1','formulir f1','f1'] },
      { id:'f1a', isi:1, judul:'Mendaftarkan atau mengubah data pekerja', nomor:'Formulir 1a', berkas:'Formulir_1a_BPJS_Ketenagakerjaan.pdf',
        kata:['formulir pendaftaran pekerja','formulir perubahan data','formulir perubahan data pekerja','formulir pendaftaran bpu','formulir 1a','formulir f1a','f1a'] },
      { id:'f1b', isi:1, judul:'Melaporkan pekerja keluar', nomor:'Formulir 1b', berkas:'Formulir_1b_BPJS_Ketenagakerjaan.pdf',
        kata:['formulir pekerja keluar','formulir nonaktif pekerja','formulir penonaktifan','formulir karyawan keluar','formulir 1b','formulir f1b','f1b'] },
      { id:'f2', isi:1, judul:'Rincian iuran pekerja', nomor:'Formulir 2', berkas:'Formulir_2_BPJS_Ketenagakerjaan.pdf',
        kata:['formulir rincian iuran','formulir 2','formulir f2','f2'] },
      { id:'j1', isi:1, judul:'Mendaftarkan proyek konstruksi', nomor:'Formulir 1 Jasa Konstruksi', berkas:'Formulir_1_Jasa_Konstruksi_BPJS_Ketenagakerjaan.pdf',
        kata:['formulir jasa konstruksi','formulir jakon','formulir proyek','formulir pendaftaran proyek','f1 jakon'] },
      { id:'j1a', isi:1, judul:'Daftar harga satuan upah pekerja proyek', nomor:'Formulir 1a Jasa Konstruksi', berkas:'Formulir_1a_Jasa_Konstruksi_BPJS_Ketenagakerjaan.pdf',
        kata:['formulir harga satuan upah','formulir 1a jakon','formulir 1a jasa konstruksi'] },
      { id:'j1a1', isi:1, judul:'Daftar nama pekerja proyek', nomor:'Formulir 1a1 Jasa Konstruksi', berkas:'Formulir_1a1_Jasa_Konstruksi_BPJS_Ketenagakerjaan.pdf',
        kata:['formulir nama pekerja proyek','formulir 1a1','formulir 1a1 jakon'] },
      { id:'pmi',    judul:'Mendaftarkan atau mengubah data pekerja migran', nomor:'Formulir PMI', berkas:'Formulir_PMI__BPJS_Ketenagakerjaan.pdf',
        kata:['formulir pmi','formulir pekerja migran','formulir pendaftaran pmi'] }
    ]}
  ]
};
