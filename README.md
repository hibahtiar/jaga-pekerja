# JagaPekerja — V7.1 (desain baru, penyederhanaan tahap 1–4)

**JagaPekerja** (sebelumnya "Digital Service Hub Ketenagakerjaan") adalah panduan bantu dari staf KC Pamekasan, bukan situs resmi.
Tiga fitur utama: **Cari kebutuhan** (kotak cari yang langsung menjawab lewat kartu jawaban), **Hitung iuran**
(PU, Jasa Konstruksi, BPU, PMI), dan **Panduan SIPP** (`sipp/`). Pendukung: **Info program**, **Tanya petugas**
(Konsultasi Langsung & kantor cabang), dan halaman pengelola.

Website statis (HTML, CSS, JavaScript murni) tanpa backend dan tanpa build tools. Siap dipasang di GitHub Pages.

**Prinsip arsitektur:** website = lapisan informasi; kanal resmi BPJS Ketenagakerjaan = lapisan transaksi & data.
Website tidak pernah meminta atau menyimpan NIK, KTP, KK, nomor KPJ, rekening, OTP, kata sandi, atau dokumen pribadi.
Satu-satunya data yang bisa dikirim pengunjung adalah **nomor HP** lewat Konsultasi Langsung, atas kemauan sendiri,
untuk dihubungi kembali (bagian 11).

**Prinsip desain V7** (Design Bible v1.0 + 8 penyesuaian kontras): bersih, ringan, dan mudah dipakai semua kalangan pekerja
(kantoran sampai petani di desa). Pilihan dulu, rincian belakangan (penjelasan tambahan dilipat); teal + aksen emas;
judul Plus Jakarta Sans, isi Inter; ilustrasi di kepala halaman (layar lebar); angka penting besar; animasi halus tanpa library.

---

## 1. Peta halaman

```
index.html                  Beranda: kotak Cari (ketik/suara) + kartu jawaban + 3 pintu (Hitung iuran, Panduan SIPP, Tanya) + Lanjutkan
simulasi.html               Hitung iuran: "Siapa yang akan didaftarkan?" + pencarian usaha/pekerjaan + Cara bayar iuran (QRIS)
simulasi-pu.html            Business Finder PU + simulator PU (perkiraan langsung) + Jasa Konstruksi
simulasi-bpu.html           Simulator BPU (pekerja mandiri, perkiraan langsung)
simulasi-pmi.html           Simulator PMI (pekerja migran)
sipp/                       Panduan SIPP V7 (aplikasi terpisah): penampil langkah, Rekap bulanan, Semua panduan, Ada masalah?
program.html                Info program: siapa ikut apa (matriks), program wajib menurut skala usaha, 5 program, dasar hukum
kontak.html                 Tanya petugas: Konsultasi Langsung, kantor cabang, kanal resmi
status-konten.html          Untuk pengelola: status draf, kartu jawaban, konfigurasi, uji pencarian
404.html                    Alamat lama diarahkan ke penggantinya (lihat bagian 7); selain itu pencarian
```

Dihapus pada penyederhanaan Des 2026 (arsip lengkap di cabang `arsip-v6`): `daftar.html`, `klaim.html`, `jmo.html`,
`formulir.html`, `administrasi-pekerja.html`, `peraturan.html`, `segmen.html`, `segmen-pu/bpu/jakon/pmi.html`, `sipp.html`
(tutorial SIPP lama), `flowchart/mutasi-data.html`, banner foto, menu laci, dan tombol Konsultasi mengambang.
Pertanyaannya kini dijawab **kartu jawaban** di pencarian (bagian 5).

Navigasi:
- **Ponsel:** bilah bawah tetap: Beranda · Cari · Hitung · SIPP · Tanya. Tidak ada menu laci.
- **Layar lebar:** menu atas: Hitung iuran · Panduan SIPP · Info program · Tanya, lalu tombol Cari.
- Setiap halaman (kecuali beranda, 404, Tanya, dan Status) diakhiri satu kotak **"Masih butuh bantuan?"**.
- Di bawah header ada **pita pembeda status** satu baris: "Panduan bantu dari staf KC Pamekasan, bukan situs resmi" + Kanal resmi.

## 2. Struktur berkas

```
assets/css/jp-tokens.css    ★ Token desain V7: warna terang (dan gelap, belum dinyalakan), huruf, sudut, bayangan
assets/css/site.css         Komponen situs .sh-* (memetakan nama variabel lama ke token V7), animasi, Konsultasi
assets/css/simulator.css    Gaya bersama simulator (isian Rp/bulan, pil, sakelar, perkiraan langsung) + hasil + cetak A4
assets/js/site-config.js    ★ KONFIGURASI: nama & logo, kantor, Konsultasi Langsung, batas simulasi,
                            WhatsApp, tautan resmi, menu, "Sering dicari"
assets/js/site.js           Header, navigasi, menu, panel Cari, suara, Konsultasi Langsung (tombol, formulir, validasi,
                            pengiriman), bantuan, pita status, footer, ikon, ilustrasi (ART7), mode pengelola, "Lanjutkan" (SH.*)
assets/js/site-search.js    Mesin pencarian gabungan
assets/js/pages.js          Perender semua halaman konten (membaca data/)
assets/js/sim-report.js     Hasil simulasi seragam + Unduh PDF / Bagikan / Cetak
assets/js/finder-engine.js  Mesin Business Finder PU
assets/fonts/               Inter (variabel) & Plus Jakarta Sans 600/700/800, disimpan sendiri; lisensi SIL OFL 1.1
assets/vendor/jspdf…        jsPDF 4.2.1 (MIT) — dimuat hanya saat tombol PDF/Bagikan diketuk
assets/img/ilustrasi-v7/    Ilustrasi V7 (WebP, latar transparan): hero, Hitung iuran, Info program, Kontak, SIPP,
                            4 segmen, 5 ikon program. Dibuat dengan Recraft, 4–125 KB per gambar
assets/img/ilustrasi/       hilang.svg (halaman 404)
assets/img/og/              Gambar pratinjau tautan WhatsApp 1200×630 (beranda, hitung-iuran, info-program, tanya-petugas)
assets/img/brand/           Logo JagaPekerja: lambang header, favicon, ikon layar utama (192/512), logo lengkap
site.webmanifest            Nama & ikon saat situs ditambahkan ke layar utama ponsel
tools/buat-ilustrasi.py     Generator ilustrasi (python3 tools/buat-ilustrasi.py)
tools/konsultasi-apps-script.gs  Penerima Konsultasi Langsung di Google Apps Script (email + rekap Google Sheets)

data/program.js             ★ Program (manfaat, iuran), segmen (program yang diikuti) &
                            tabel program wajib Penerima Upah menurut skala usaha (skalaUsaha)
data/konten.js              ★ Hitung iuran (pertanyaan pertama) dan Cara bayar iuran (QRIS)
data/layanan.js             ★ Kata kunci pencarian + KARTU JAWABAN (klaim, daftar, JMO, formulir, kepesertaan)
data/bpu-pekerjaan.js       Pekerjaan BPU + kata kunci (simulator & pencarian)
data/kamus-usaha-pu.js      Kamus jenis usaha PU v0.3.0 (191 jenis usaha, 3.478 alias)
data/peraturan.js           Registri peraturan + tautan PDF resmi
data/uji-pencarian.js       Kasus uji pencarian (dijalankan di status-konten.html)
```

★ = berkas yang paling sering diubah.

## 3. Mengubah teks: di berkas mana?

Aturan umumnya: **isi halaman ada di folder `data/`**, bukan di HTML. Pengecualiannya judul besar halaman dan simulator.

| Teks yang ingin diubah | Berkas |
|---|---|
| Judul besar & kalimat pembuka tiap halaman | HTML halaman itu (`program.html`, `kontak.html`, …): bagian `<h1>` dan `sh-lead` |
| Beranda: judul "Ada yang bisa kami bantu?" | `index.html` |
| Beranda: tiga pintu | `assets/js/pages.js` → fungsi `R.home` |
| Program, manfaat, iuran | `data/program.js` |
| Kartu jawaban: klaim, daftar, JMO, formulir, kepesertaan, segmen | `data/layanan.js` (isian `desc`, `jawab`, `tombol`) |
| Panduan SIPP | folder `sipp/` (aplikasi terpisah) |
| Peraturan · nama pekerjaan BPU | `data/peraturan.js` · `data/bpu-pekerjaan.js` |
| Menu, "Sering dicari", nama situs, WhatsApp, kantor | `assets/js/site-config.js` |
| Kotak "Masih butuh bantuan?", footer, teks formulir Konsultasi Langsung | `assets/js/site.js` |
| Tabel program wajib PU menurut skala usaha | `data/program.js` → `skalaUsaha` |
| Teks simulator (label, FAQ, dasar hukum, catatan hasil) | `simulasi-pu.html`, `simulasi-bpu.html`, `simulasi-pmi.html` (fungsi `buildModel` untuk hasil) |
| Kata kunci pencarian | `data/layanan.js` → lalu cek `status-konten.html` (semua uji harus "Lulus") |

Cara cepat menemukan kalimat: di GitHub, ketik potongan kalimatnya di kotak pencarian repository.

| Pengaturan | Berkas | Keterangan |
|---|---|---|
| Nama & logo situs | `site-config.js` → `brand` | Nama "JagaPekerja" otomatis diwarnai dua (Jaga/Pekerja) seperti logo. |
| Kantor cabang | `site-config.js` → `office` | Tampil di Kontak, footer, dan tombol "Lokasi kantor". `phone` boleh kosong (diganti Konsultasi Langsung). |
| Konsultasi Langsung | `site-config.js` → `konsultasi` | `appsScriptUrl` (disarankan) atau `emailTujuan` (FormSubmit). Lihat bagian 11. |
| Batas upah minimal simulasi | `site-config.js` → `simulasi.minUpahPU`, `minPenghasilanBPU` | PU: Rp1.500.000 per bulan. BPU: `0` (tanpa batas). Isi `0` untuk mematikan batas. |
| Nomor WhatsApp petugas | `site-config.js` → `contact.whatsappNumber` | Format `62812…`. Selama kosong, tombol "Chat petugas" membuka Konsultasi Langsung. |
| Warna, huruf, sudut | `assets/css/jp-tokens.css` | Token `--jp-*`. `site.css` hanya memetakan nama lama (`--primary`, `--brand`, …) ke token ini. |
| Ilustrasi kepala halaman | atribut `data-art="nama"` di HTML | Nama dipetakan di `site.js` → `ART7` ke `assets/img/ilustrasi-v7/`; nama lain memakai `assets/img/ilustrasi/<nama>.svg`. |
| Pratinjau tautan WhatsApp | `<meta property="og:…">` di setiap HTML | Gambar di `assets/img/og/`. Alamat situs ditulis lengkap (`https://hibahtiar.github.io/jaga-pekerja/`). |

## 4. Status konten: DRAF → terverifikasi, dan mode pengelola

Blok baru berstatus `status:'draf'`. Setelah dicek terhadap sumber resmi:

```js
status:'terverifikasi', diperiksa:'2026-10-01'
```

- **Pengunjung umum** tidak melihat label DRAF per blok; cukup satu pita kecil "Isi sedang ditinjau" di kepala halaman.
- **Pengelola** membuka halaman mana pun dengan `?pengelola=1` → semua label DRAF/Terverifikasi tampil
  (tersimpan di browser itu). Matikan dengan `?pengelola=0`. `status-konten.html` selalu menampilkannya.

## 5. Kartu jawaban pencarian

Halaman bacaan (Pendaftaran, Klaim, Tambah/Nonaktif Pekerja, JMO, Formulir) diganti **kartu jawaban** di `data/layanan.js`.
Kartu tampil saat menjadi hasil teratas pencarian:

```js
{ id:'klaim-jht', kat:'Klaim', judul:'Klaim JHT (Jaminan Hari Tua)', kunci:'klaim jht', status:'draf', diperiksa:'',
  desc:'Kanal resmi: JMO, Lapak Asik, atau kantor cabang.',          // selalu tampil
  jawab:'JHT bisa diajukan lewat …',                                  // tampil untuk umum hanya bila 'terverifikasi'
  tombol:[ {label:'JMO di Google Play', ext:'jmoPlayStore'}, … ],     // tombol pertama = tindakan utama
  kata:['klaim jht','cairkan jht', …] }
```

- `kunci` harus ada di `kata`. Tautan siap kirim untuk kartu ini: `index.html?q=klaim%20jht`.
- Selama `draf`, kalimat `jawab` hanya terlihat oleh pengelola (`?pengelola=1`), berlabel DRAF. Daftar semua kartu
  beserta kalimatnya ada di `status-konten.html` → **Kartu jawaban pencarian**.
- Setiap kartu juga punya tautan **Minta dihubungi petugas** (Konsultasi Langsung). Tombol `{label, aksi:'konsul'}`
  membuka formulir Konsultasi Langsung langsung dari tombol itu.
- `{ext:'jmo'}` membuka toko aplikasi sesuai HP pengunjung (App Store di iPhone, selain itu Google Play).

**Kartu otomatis** (tidak perlu ditulis di `layanan.js`):
- **Panduan SIPP:** 19 tutorial, 74 langkah, 28 masalah umum, dan istilah dibaca langsung dari `sipp/data/sipp-data.js`.
  Kartu tutorial punya tombol **Mulai langkah 1** (penampil langkah, `sipp/index.html#t-<id>/1`); nomor langkah di kartu
  memakai penomoran V7 (`SIPP.v7.gabung`). Kata sehari-hari
  tambahan, kata yang tidak dipakai, dan istilah yang dilewati diatur di `data/layanan.js` → `sipp`.
- **Kalimat berangka:** "warung kopi 3 orang gaji 2,5 juta" → kartu **Perkiraan iuran** dengan tombol ke simulator yang
  sudah terisi (`simulasi-pu.html?id=G2-024&upah=2500000&tk=3`). Untuk pekerja mandiri:
  `simulasi-bpu.html?pekerjaan=petani&penghasilan=2000000`. Upah harian tidak diisikan; pengunjung diminta mengisi upah sebulan.

## 6. Hasil simulasi, PDF, dan cetak

Keempat simulator (PU, Jasa Konstruksi, BPU, PMI) memakai tampilan hasil yang sama (`assets/js/sim-report.js`):
angka utama besar → pembagian (perusahaan/pekerja atau per program) → banner ketentuan → data yang dihitung →
rincian per program → catatan → **Unduh PDF · Bagikan · Cetak**.

- **Unduh PDF:** berkas A4 satu halaman dibuat di browser (jsPDF, ±130 KB terkompresi, dimuat hanya saat diketuk).
- **Bagikan:** di ponsel yang mendukung, berkas PDF langsung dibagikan (mis. ke WhatsApp); selain itu teks ringkas.
- **Cetak:** tata letak cetak A4 khusus → pilih "Simpan sebagai PDF" di dialog cetak. Tanpa library.
- PDF memuat tanggal pembuatan, data masukan, rincian, dasar perhitungan, catatan "bukan tagihan resmi",
  dan tautan untuk membuka ulang simulasi. **Tidak ada data pribadi.**
- BPU & PMI: pemeriksaan kebijakan/ketentuan tetap otomatis, kini ditampilkan sebagai banner di hasil (satu klik lebih sedikit).

## 7. Deep link (Smart QR, WhatsApp, poster)

| Tujuan | URL |
|---|---|
| Kartu jawaban / hasil pencarian | `index.html?q=klaim%20jht` · `index.html?q=daftar%20bpu` · `index.html?q=aplikasi%20jmo` |
| Info program tertentu | `program.html#jht` · `program.html#skala-usaha` · `program.html?program=jkk#dasar-hukum` |
| Simulasi PU dengan kata kunci / jenis usaha | `simulasi-pu.html?q=bengkel%20las` · `simulasi-pu.html?id=G2-024` |
| Simulasi PU sudah terisi upah & jumlah pekerja | `simulasi-pu.html?id=G2-024&upah=2500000&tk=3` · `?q=bengkel%20motor&upah=2500000` (terisi setelah jenis usaha dipilih) |
| Simulasi PU dengan upah berbeda per kelompok | `simulasi-pu.html?id=G2-024&baris=2500000x3,4000000x1` (upah × jumlah orang, dipisah koma) |
| Jasa Konstruksi | `simulasi-pu.html?view=konstruksi` (gerbang) · `?view=jakon` (langsung ke simulator) |
| Mode kurator kamus PU | `simulasi-pu.html?kurator=1` |
| Simulasi BPU dengan pekerjaan terpilih | `simulasi-bpu.html?pekerjaan=ojek-ojol` · `&penghasilan=3000000` |
| Simulasi PMI | `simulasi-pmi.html?jalur=penempatan\|perseorangan&paket=6\|12\|24` |
| Cara bayar iuran (QRIS) | `simulasi.html#bayar-iuran` |
| Panduan SIPP | langkah demi langkah: `sipp/index.html#t-karyawan-masuk/1` · semua langkah: `#s-karyawan-masuk` · Rekap bulanan: `#siklus` · alamat lama `#d-<id>/<n>` dialihkan otomatis |
| Tanya petugas | `kontak.html#konsultasi` · `kontak.html#kantor` · `kontak.html#kanal` |
| Buka formulir Konsultasi Langsung (QR, poster) | tambahkan `?konsultasi=1` pada halaman mana pun, mis. `index.html?konsultasi=1` |
| Mode pengelola | tambahkan `?pengelola=1` pada halaman mana pun |

**Alamat lama** (halaman yang dihapus) ditangkap `404.html` dan langsung diarahkan: `klaim.html#jht` → kartu "klaim jht",
`daftar.html#bpu` → kartu "daftar bpu", `jmo.html` → kartu "aplikasi jmo", `formulir.html` → kartu "formulir",
`administrasi-pekerja.html` → "tambah karyawan", `segmen-pu/bpu/pmi.html` → simulator segmen itu,
`segmen-jakon.html` → Jasa Konstruksi, `segmen.html` → Info program, `peraturan.html` → dasar hukum di Info program,
`sipp.html#…` → Panduan SIPP, `flowchart/mutasi-data.html` → Panduan SIPP: Rekap Data dan Iuran Bulanan.

## 8. Cara kerja pencarian

Satu kotak pencarian (beranda, panel Cari, Hitung iuran, 404) menggabungkan layanan & kartu jawaban
(`data/layanan.js`), program & segmen, pekerjaan BPU, dan jenis usaha PU (kamus + Business Finder).
Niat + entitas digabung: "daftar ojol" → kartu Daftar BPU dengan tombol Hitung iuran BPU (ojol sudah terpilih) ·
"iuran bengkel" → Simulasi PU · "klaim ojol" → kartu Cara klaim. Panduan SIPP ikut dicari (data dimuat bersama kamus PU),
termasuk salah ketik ringan ("pasword") dan bahasa obrolan ("gmn", "sy", "pake"). Kata kunci yang tidak ditemukan **tidak dicatat**.
**Pencarian suara** muncul otomatis di browser yang mendukung dan memerlukan HTTPS (terpenuhi di GitHub Pages).

## 9. Tampilan, animasi, dan performa

- **Warna** dari Design Bible v1.0 dengan 8 penyesuaian kontras: teks & tautan #086B61, tombol #087F73 (keduanya ≥ 4,5:1 di
  atas putih dan mint), latar mint #EFFAF7, garis isian #6E928A, emas #EBCB64 hanya untuk aksen (pita, kode JHT/JP).
  Footer hijau hutan #123C36.
- **Tema gelap (tahap 5):** tombol tema di kepala situs dan Panduan SIPP: Ikuti sistem → Terang → Gelap. Pilihan disimpan
  di `localStorage` (`jp-tema`) dan berlaku di kedua bagian. Skrip satu baris di `<head>` tiap halaman memasang
  `data-theme` sebelum halaman tampil (tanpa kedip). Tanpa pilihan = ikut setelan perangkat (`prefers-color-scheme`).
- **Font:** Plus Jakarta Sans 600/700/800 untuk judul dan Inter (variabel) untuk isi; 4 berkas, ±85 KB, disimpan sendiri
  (tanpa Google Fonts), `font-display:swap`.
- **Ornamen V7:** label bergaris miring emas di atas judul, pita miring di kepala halaman, pita sudut teal–emas di kartu
  program dan hasil simulasi, menu aktif berbentuk kapsul teal, sudut emas di kotak "Masih butuh bantuan?".
- **Ilustrasi** kepala halaman hanya tampil mulai lebar 760 px dan dimuat `loading="lazy"`, jadi tidak diunduh di ponsel.
- **Animasi** hanya CSS + sedikit JS, tanpa library: transisi antarhalaman (View Transitions; Chrome/Edge & Safari 18.2+,
  browser lain pindah biasa), menu & lembar pilihan meluncur, buka-tutup lipatan halus (Chrome 131+), pergantian tahap
  simulator. Efek "muncul saat digulir" **hanya di desktop**: di ponsel konten selalu langsung terlihat. Semua otomatis mati
  bila pengguna mengaktifkan "kurangi gerakan".
- **Tautan `#…` mendarat konsisten** di semua perangkat: satu variabel `--anchor-offset` (ponsel 12 px, desktop tinggi header
  + 14 px); posisi disetel ulang sekali setelah font & gambar termuat; tombol Kembali memulihkan posisi terakhir.
  Halaman Program punya pemilih program yang menempel di atas dan menandai program yang sedang dibaca.
- **"Lanjutkan" di beranda:** 4 halaman terakhir dan segmen terakhir disimpan hanya di browser pengguna (`localStorage`), tanpa data pribadi.

## 10. Memasang di GitHub Pages

1. Buat repository publik, unggah **isi** folder ini (termasuk `assets/` dan `data/`) ke branch `main`.
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
3. Tunggu 1–3 menit, buka `https://<akun>.github.io/<repo>/`.
4. Data kantor (KC Pamekasan) sudah terisi di `site-config.js`. Aktifkan Konsultasi Langsung (bagian 11): kirim satu
   permintaan uji lalu klik **Activate Form** di email, atau pasang Apps Script. Cek `status-konten.html`.

Uji lokal: buka `index.html` langsung di browser (semua data dimuat sebagai `<script>`, jadi berjalan dari `file://`).

## 11. Konsultasi Langsung (nomor HP → email pengelola)

Alur: pengunjung mengetuk **Konsultasi** / **Konsultasi Langsung** → formulir kecil muncul → mengisi nomor HP →
format diperiksa → **Kirim Permintaan** → pengelola menerima email → pengelola menghubungi nomor itu secara manual.

**Validasi nomor** (di website dan di Apps Script): diterima `08…`, `628…`, `+628…` dengan panjang 10–13 angka dalam
format 08 (spasi, tanda hubung, titik, kurung diabaikan). Ditolak: huruf, `+620…`/`620…`, nomor luar negeri, telepon
rumah/kantor (021…), angka berulang (08111111111), terlalu pendek/panjang. Pesan kesalahan menjelaskan cara memperbaikinya.

**Isi notifikasi:** nomor HP (format 0812-3456-7890 + tautan telepon & WhatsApp), waktu permintaan (WIB), keterangan
"pengunjung meminta konsultasi langsung", halaman asal, konteks (mis. ringkasan simulasi, tanpa data pribadi), perangkat,
dan ID permintaan. Judul email selalu diawali **`[JagaPekerja] Konsultasi Langsung · <nomor> · <tanggal jam>`** sehingga
mudah dikenali dan disaring (buat filter/label Gmail dengan kata kunci itu).

**Pilih satu cara kirim** di `site-config.js → konsultasi`:

| Cara | Kelebihan | Yang perlu dilakukan |
|---|---|---|
| **A. Google Apps Script** (`appsScriptUrl`) — disarankan | Email rapi + **rekap otomatis di Google Sheets** (kolom Status: Belum/Sudah dihubungi), rekap harian opsional, alamat email tidak terlihat di website, gratis | Ikuti petunjuk di kepala `tools/konsultasi-apps-script.gs` (±5 menit), tempel URL `/exec` ke `appsScriptUrl` |
| **B. FormSubmit.co** (`emailTujuan`, aktif sekarang) | Tanpa pemasangan apa pun | Setelah website online, kirim satu permintaan uji, lalu klik **Activate Form** di email yang masuk ke `hi.bahtiar@gmail.com`. Sebelum diaktifkan, pengunjung melihat pesan "sedang diaktifkan". Setelah aktif, FormSubmit mengirim kode acak yang boleh dipakai menggantikan alamat email di `emailTujuan` |

Bila `appsScriptUrl` diisi, cara A yang dipakai; bila kosong, cara B. Uji dari `status-konten.html` → tombol
**Uji formulir Konsultasi Langsung** (pengiriman hanya berjalan dari website yang sudah online, bukan dari `file://`).

**Pengaman:** kolom jebakan bot tersembunyi, jeda 60 detik antar-kiriman dari browser yang sama, nomor yang sama tidak
dikirim ulang dalam 30 menit (pengunjung melihat "Permintaan sudah kami terima"), dan di Apps Script batas 40 kiriman per jam.
Pengunjung diberi tahu sebelum mengirim bahwa nomor dipakai untuk menghubunginya dan diminta tidak mengirim NIK/KPJ/OTP.

Tombol yang membuka Konsultasi Langsung: kotak "Masih butuh bantuan?", halaman Tanya petugas, panel hasil simulasi
(ringkasan simulasi ikut terkirim sebagai konteks), catatan upah minimal di simulator, pencarian tanpa hasil,
kartu jawaban Formulir, dan tautan `?konsultasi=1`.

## 12. Ilustrasi kepala halaman

Banner foto dihapus pada penyederhanaan Des 2026 (panduan dan alat lamanya tersimpan di cabang `arsip-v6`).
Desain V7 memakai ilustrasi WebP berlatar transparan di `assets/img/ilustrasi-v7/`. Untuk mengganti satu ilustrasi,
timpa berkasnya dengan nama yang sama (ukuran asli disimpan di `site.js` → `ART7`; ubah bila rasio gambar berubah).

## 13. Keamanan

- Repository diperlakukan sebagai area publik: jangan unggah data peserta, kredensial, token, atau dokumen pribadi.
- Tangkapan layar tutorial wajib disamarkan.
- Tautan transaksi hanya ke domain resmi (`bpjsketenagakerjaan.go.id`, `kemnaker.go.id`, toko aplikasi resmi).
- Semua tautan eksternal dibuka di tab baru dengan `rel="noopener"`.
- Pesan WhatsApp, konteks Konsultasi Langsung, dan PDF hasil simulasi tidak pernah menyertakan data pribadi.
- Nomor HP dari Konsultasi Langsung hanya masuk ke email/Google Sheets pengelola. Batasi akses Sheet rekap, hapus
  baris yang sudah selesai secara berkala, dan bila situs dipakai resmi pertimbangkan email/akun kantor.

## 14. Catatan versi

**V7.4 (20 Des 2026) · PDF simulasi baru, nama badan usaha, keputusan KC**
- **PDF & cetak hasil simulasi** (`assets/js/sim-report.js`, `assets/css/simulator.css`): tata letak baru untuk kelima
  simulasi (PU, PU upah berbeda, BPU, PMI, Jasa Konstruksi). Kepala bergelombang (Recraft, `assets/img/pdf/kepala.jpg`),
  kartu angka utama, kotak "dibayar perusahaan / dipotong dari upah", bagian **Untuk apa saja iuran ini** (porsi tiap
  program diurutkan dari terbesar, batang dua warna, ikon program), tabel rincian, tiga kartu **Langkah berikutnya**,
  catatan singkat, dan kaki satu baris dasar aturan. Huruf PDF memakai Plus Jakarta Sans & Inter (`assets/fonts/pdf/*.ttf`,
  dimuat hanya saat membuat PDF; bila gagal, PDF tetap jadi dengan huruf bawaan). Tabel selisih skala usaha tidak lagi ikut PDF.
- **Nama badan usaha (opsional)** di bawah hasil PU & Jasa Konstruksi: tampil sebagai "Disiapkan untuk …" di hasil,
  PDF, cetakan, dan teks bagikan. Hanya di memori halaman: tidak dikirim, tidak disimpan, tidak masuk tautan "Buka kembali".
- **Keputusan KC 20 Des 2026** (kamus PU v0.4.1, `finder-engine.js` mendukung aturan `direct`): bengkel motor/mobil &
  montir langsung III-95; reparasi mesin/bubut/overhaul IV-3; sewa gudang II-16; pilihan untuk batik, garam rakyat, rumput
  laut, panglong/toko kayu, elpiji, cleaning service, instalasi listrik. Hasil kategori terdekat berlabel "perlu dipastikan
  petugas KC". Uji regresi kamus 477 → 496; uji pencarian beranda 164 → 166.
- **PMI** mengikuti Permen P2MI/BP2MI Nomor 9 Tahun 2026 (Permenaker 4/2023 dicabut Permenaker 17/2026). Nominal iuran tetap;
  FAQ berisi angka manfaat dari lampiran lama disembunyikan (DRAF) sampai Lampiran II aturan baru diperiksa.
- Teks lain: catatan rincian JKP dihapus dari hasil PU; "upah & kelompok risiko dipastikan petugas KC"; denda 2% per bulan;
  syarat JKM BPU 3 bulan berturut-turut; manfaat JKK meninggal 48 × upah + Rp10 jt + Rp12 jt; Panduan SIPP cache `sipp-v6`.

**V7.3 (17 Des 2026) · pencarian pekerjaan + Panduan SIPP mode fokus**
- **Kamus PU v0.4.0** (`data/kamus-usaha-pu.js`): 456 alias baru. Lapisan *pekerjaan → tempat kerja*
  (`lexicon.occupations`: guru, dosen, perawat, koki, teller, satpam, perangkat desa, dan lain-lain) memberi catatan
  "kelompok risiko mengikuti jenis usaha tempat bekerja, bukan jabatannya" dan, bila ada, alternatif simulasi BPU
  (guru → guru les privat). *Klaster inferensi* (`lexicon.inferred_clusters`) memberi nama yang dimengerti orang untuk
  alias inferensi, misalnya **Jasa pendidikan** → kategori terdekat di Lampiran I (G1-017, Kelompok I), tetap bertanda
  perlu konfirmasi. Aturan baru untuk pekerjaan yang tempat kerjanya beragam: kasir, sopir, wartawan, ABK, pekerja gudang
  (pilihan "Usaha lain" meminta jenis usahanya). Kueri jabatan saja (admin, marketing, operator, buruh pabrik) diminta
  menyebut jenis usaha. Uji regresi kamus 414 → 477 kasus; uji pencarian beranda 155 → 164.
- **Mesin pencarian** (`assets/js/finder-engine.js`): ketikan belum selesai dilengkapi, bukan dikoreksi ("univ" →
  universitas, sebelumnya "unit"); pemicu aturan dikenali walau belum ada alias; saran ketikan mendahulukan istilah populer
  dan klaster ("jasa" → jasa pendidikan muncul).
- **Panduan SIPP mode fokus**: membuka panduan memunculkan lembar seperti tutorial aplikasi bank. Satu layar SIPP = satu
  kartu: panel dengan kartu layar yang diperbesar ke tombol yang diklik, sorotan oranye, tangan penunjuk, satu kalimat,
  titik halaman, geser kiri/kanan atau tombol Lanjut. Langkah dengan beberapa sorotan memakai kamera yang berpindah
  1 → 2 → 3 (bisa dipilih). Kartu pertama "Siapkan dulu", kartu terakhir "Selesai" (cek hasil + Berhasil?).
  Ketuk gambar untuk layar penuh. Tersangkut? dan Tutup ada di kepala lembar. Alamat: `#t-<id>` (mulai/lanjut),
  `#t-<id>/<n>` (langkah asli ke-n), `#t-<id>/selesai`, `#p-<id>/<n>` (di samping SIPP).
- Kartu sekarang = langkah asli (65 kartu, `SIPP.v7.gabung` hanya menentukan langkah yang tampil), sehingga nomor langkah
  sama di kartu, "Semua langkah", pencarian, dan umpan balik.
- Ilustrasi baru dibuat dengan Recraft (`sipp/assets/img/fokus/`): tangan penunjuk, 5 sampul tutorial, OTP, email,
  dan selesai. Tidak ada teks atau data asli di dalam ilustrasi.

**V7.2 (17 Des 2026) · tahap 5: Panduan SIPP V7 + tema gelap**
- Panduan SIPP memakai token, huruf, kepala, pita, dan kaki V7 (tanpa Google Fonts). Menu: Beranda · Rekap bulanan ·
  Semua panduan · Ada masalah? (ponsel: 4 tombol bawah). Halaman Alat dihapus: istilah muncul bergaris titik di dalam
  langkah (ketuk untuk arti), Checklist menyatu ke Rekap bulanan. Alamat lama `#alat`, `#ceklis` dialihkan.
- **Penampil langkah** jadi cara bawaan (`#t-<id>/<n>`): satu layar SIPP = satu langkah, garis kemajuan, foto bersorot,
  foto kecil "Lalu muncul" untuk jendela konfirmasi, tombol Sebelumnya · Tersangkut? · Sudah, lanjut. Di laptop: daftar
  langkah mendatar, foto besar di kiri, panel di kanan, dan "Buka di samping SIPP" (jendela kecil, `#p-<id>/<n>`).
  Putar panduan dihapus; Bacakan tetap per langkah. "Semua langkah di satu halaman" (`#s-<id>`) untuk dibaca utuh/dicetak.
- **74 langkah → 48** lewat `SIPP.v7.gabung` di `sipp/data/sipp-data.js` (isi langkah asli tidak diubah, jadi pencarian
  tetap utuh). `selesai` memindahkan cek hasil ke layar Selesai; `ekstra` memindahkan kasus khusus ke lembar Tersangkut?.
  Tautan lama `#d-<id>/<n>` dipetakan ke nomor baru.
- **Tersangkut?** (lembar dari bawah): penyebab gagal tutorial itu, video, Mode latihan, pembina, Ada masalah?.
  **Selesai**: hasil yang benar + foto cek, Berhasil?, tugas berikutnya, kembali ke Rekap, video.
- **Rekap bulanan**: pertanyaan Ada perubahan?, 6 tahap bercentang per bulan (tersimpan di perangkat), tugas yang
  diselesaikan lewat penampil otomatis tercentang; navigasi bulan; arti status SIPP dilipat.
- **Video kreator YouTube** (kurasi Hafidz 17 Des 2026) di `SIPP.v7.video`: buat akun, tambah & nonaktif karyawan,
  finalisasi (2026; cadangan 2024), cetak kartu digital; topik baru **Revalidasi akun SIPP** (video saja) di kelompok A
  dan pencarian. Dibuka di YouTube, tidak disematkan.
- Umpan "Berhasil?" tetap anonim; `tools/konsultasi-apps-script.gs` mencatat mode "Langkah demi langkah"/"Di samping SIPP".
- Cache luring Panduan SIPP naik ke `sipp-v4` dan ikut menyimpan token + huruf V7.


**V7.1 (17 Des 2026) · tampilan hasil simulasi dan PDF ringkasan**
- Ringkasan hasil: angka total di kiri, panel **"Siapa yang membayar"** di kanan (bertumpuk di ponsel): tiap bagian dengan
  nominal (PU: juga per pekerja) dan batang bersegmen tinggi berlabel persen (69% | 31%). Dipakai juga untuk BPU
  ("Per program"), Jasa Konstruksi ("Per program"), dan PMI ("Menurut masa perlindungan"). Diagram lingkaran sengaja tidak
  dipakai: dua bagian lebih cepat dibaca sebagai batang + angka.
- Rincian per program: batang tipis teal (perusahaan) dan emas (dipotong dari upah) untuk program yang ditanggung berdua (JHT, JP).
- PDF ringkasan didesain ulang (gaya V7): kepala hijau hutan dengan lambang dan pita teal–emas, kartu angka utama + panel
  pembagian, data dalam 3 kolom, lencana kode program berwarna, tabel berkepala mint, catatan resmi dan tautan
  "Buka kembali" di kaki setiap halaman. Kasus umum muat satu halaman. Tanda minus pada kolom selisih kini tercetak.
- Tata letak **Cetak** mengikuti PDF. Angka hasil tidak berubah (250 kasus, 0 beda).

**V7 (17 Des 2026) · penyederhanaan tahap 4: desain V7 di 9 halaman**
- Token desain baru `assets/css/jp-tokens.css`: warna Design Bible dengan 8 penyesuaian kontras, Plus Jakarta Sans + Inter
  (disimpan sendiri), sudut 8–16 px, bayangan tipis. Poppins dihapus.
- Kerangka: header 64/72 px dengan menu aktif berbentuk kapsul teal, **pita pembeda status** di bawah header,
  navigasi bawah dengan tombol aktif berlatar mint, footer hijau hutan.
- Beranda: label kapsul, judul besar, kotak Cari + "Sering dicari", ilustrasi tiga pekerja dengan pita sudut (layar lebar),
  tiga pintu bergaya V7 (pertanyaan + judul), "Terakhir dibuka" berupa chip.
- Kepala halaman tanpa kotak, label bergaris emas, pita miring, ilustrasi V7 di kanan (mulai 760 px).
- Hitung iuran: kartu segmen berilustrasi (PU, Jasa Konstruksi, BPU, PMI) dengan pita teal.
- Info program: ikon berwarna per program (JKK helm, JKM perisai, JHT koin, JP kursi goyang, JKP koper), kepala matriks teal.
- Tanya petugas: kantor cabang dan Konsultasi berdampingan di layar lebar; 4 kanal resmi utama berupa ubin, sisanya dilipat.
- Simulator & hasil: langkah bernomor kotak teal, isian bergaris jelas, perkiraan langsung dan ringkasan hasil bergradasi
  zamrud berpola titik, kode program teal (JKK/JKM/JKP) dan emas (JHT/JP), PDF dan cetak memakai palet V7.
- Pratinjau tautan WhatsApp (`og:image`) dan `theme-color` di semua halaman.
- CSS yang tidak dipakai sejak tahap 1 (menu laci, tutorial lama, flowchart, banner foto, tombol mengambang) dibuang.
- Angka hasil tidak berubah: 250 kasus uji dibandingkan, 0 beda. Uji pencarian 155/155.

**V6.3 (17 Des 2026) · penyederhanaan tahap 3: satu pintu Hitung iuran**
- Pertanyaan pertama "Siapa yang dihitung?" dengan pilihan berbahasa sehari-hari (karyawan, proyek konstruksi, diri sendiri, migran).
- Simulator PU: pilihan ketiga **Upah berbeda** — isi per kelompok upah (upah × jumlah orang), tanpa nama karyawan.
  Tautan langsung: `simulasi-pu.html?id=<kode>&baris=2500000x3,4000000x1`.
- **Bandingkan skala usaha** (Mikro / Kecil / Menengah-Besar) tampil di perkiraan langsung (bisa diketuk) dan di hasil,
  layar, cetak, dan PDF; hasil "Upah berbeda" punya tabel rincian per kelompok upah.
- Hasil PU, Jasa Konstruksi, BPU, dan PMI ditutup **Langkah berikutnya** bernomor (daftar → akun SIPP/JMO → bayar) + Konsultasi.
- Angka hasil tidak berubah: 250 kasus uji (PU, Jasa Konstruksi, BPU, PMI) dibandingkan dengan versi sebelumnya, 0 beda.

**V6.2 (17 Des 2026) · penyederhanaan tahap 2: pencarian yang menjawab**
- Panduan SIPP masuk pencarian utama: kartu tutorial (Mulai langkah 1), langkah, masalah umum beserta jawabannya, dan istilah.
- Kalimat berangka dibaca dan dibawa ke simulator PU/BPU yang sudah terisi upah, penghasilan, dan jumlah pekerja.
- Kartu memakai konteks pencarian ("daftar ojol" → Hitung iuran BPU dengan ojol terpilih); tombol Buka JMO sesuai HP;
  kartu Formulir langsung ke Minta dihubungi; kartu baru Kode iuran dan Program wajib menurut skala usaha.
- Uji pencarian 155 kasus (dari 75), semua lulus.

**V6.1 (16 Des 2026) · penyederhanaan tahap 1**
- Halaman dipangkas dari 21 menjadi 9. Pendaftaran, Klaim, Tambah/Nonaktif Pekerja, JMO, Formulir, Peraturan, Segmen
  (5 halaman), tutorial SIPP lama, dan flowchart lama dihapus; jawabannya pindah ke **kartu jawaban** di pencarian.
- Menu: 4 tautan atas (Hitung iuran, Panduan SIPP, Info program, Tanya) dan 5 tombol bawah di ponsel. Menu laci,
  tombol Konsultasi mengambang, dan banner foto dihapus.
- Info program menggabungkan Program, Segmen Peserta, dan Peraturan (dasar hukum dilipat, bisa disaring per program).
- Teks keterangan di semua halaman dipangkas; penjelasan tambahan dilipat.
- `404.html` mengarahkan alamat lama ke penggantinya. Uji pencarian 75 kasus (3 kasus SIPP lama diperbaiki).

**V6 (27 Sep 2026)**
- Nama & logo baru **JagaPekerja** (header, favicon, ikon layar utama, PDF), tema dan warna tetap; pengantar singkat di beranda.
- **Konsultasi Langsung** menggantikan "Tanya petugas": tombol mengambang + formulir nomor HP dengan validasi Indonesia,
  kirim ke email pengelola (Apps Script + rekap Sheets, atau FormSubmit). Kantor & Kontak didesain ulang.
- Data kantor: BPJS Ketenagakerjaan Kantor Cabang Pamekasan (alamat, jam layanan, Google Maps, salin alamat).
- **Koreksi Penerima Upah:** JHT dan JP tidak lagi ditulis "Wajib" untuk semua; label "Sesuai skala usaha" + tabel
  mikro/kecil/menengah-besar (Perpres 109/2013 Pasal 6, acuan skala PP 7/2021) di Program dan halaman PU.
- **Perbaikan tampilan ponsel:** tautan ke detail program (dan semua tautan `#…`) kini mendarat tepat di atas layar
  (sebelumnya 152 px ke bawah sehingga sisa bagian lain terlihat); efek muncul-saat-digulir tidak lagi menyembunyikan konten
  di ponsel; pemilih program menempel; tab Pendaftaran 2 kolom; lembar pilihan BPU tidak memunculkan keyboard otomatis.
- **Simulator PU & BPU didesain ulang:** isian "Rp … / bulan" besar, label **upah sebulan** dipertegas (bukan upah harian),
  pilihan berbentuk pil, sakelar program, − / + jumlah pekerja, **perkiraan langsung** saat mengisi. Batas minimal upah
  PU Rp1.500.000/bulan: di bawahnya muncul arahan Konsultasi Langsung atau kantor cabang (angka harian dikenali).
  BPU tanpa batas minimal.
  Angka hasil tidak berubah dari V5 (90 kasus uji dibandingkan).
- Slot **banner foto** kepala halaman + `tools/buat-hero.py` + spesifikasi ukuran; contoh PU terpasang.

**V5 (26 Sep 2026)**
- Desain "Teal Minimalis": palet teal + aksen kuning, judul Poppins, kepala halaman berpita dengan ilustrasi
  (17 ilustrasi: beranda, program, segmen, PU, BPU, Jasa Konstruksi, PMI, simulasi, SIPP, JMO, klaim, dan lainnya).
- SIPP & JMO: menu kartu pilihan → satu topik per tampilan; versi Langkah & Flowchart dari satu sumber data;
  alur baru "Kurangi TK" (disusun ulang dari teks panduan yang sudah ada).
- Hasil simulasi seragam dan mudah dibaca + Unduh PDF, Bagikan PDF, dan Cetak A4. Tahap pemeriksaan kebijakan BPU
  dan ketentuan PMI digabung menjadi banner di hasil. Angka hasil tidak berubah dari V4.
- Kesan "penuh teks" dikurangi: label DRAF hanya untuk pengelola, catatan keamanan ringkas, dokumen klaim sebagai
  daftar centang, rincian program dilipat, "Lanjutkan" di beranda, kartu simulasi berilustrasi.
- Animasi halus: transisi antarhalaman, menu/lembar meluncur, lipatan, efek muncul saat digulir.
- Gaya ketiga simulator disatukan di `assets/css/simulator.css`.

**V4 (26 Sep 2026)** — halaman Program & Segmen Peserta, desain ulang total, navigasi bawah, pencarian suara, 50 kasus uji pencarian.

**V3 (25 Sep 2026)** — empat prototipe disatukan menjadi satu situs multi-halaman.
