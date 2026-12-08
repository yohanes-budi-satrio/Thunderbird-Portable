# Thunderbird Portable — Kemasan Portabel Independen (Windows 10/11 64-Bit)

> **Pernyataan Status Tidak Resmi (*Disclaimer*) & Atribusi Merek Dagang**:  
> Proyek ini adalah **kemasan portabel independen tidak resmi (*unofficial independent portable packaging*)** yang dikembangkan dan dikelola oleh **Yohanes Budi Satrio**. Proyek ini **bukan** rilis resmi, produk resmi, maupun distribusi yang berafiliasi dengan atau didukung (*endorsed*) oleh **Mozilla Foundation**, **Mozilla Corporation**, atau **MZLA Technologies Corporation**.  
> **Mozilla®**, **Thunderbird®**, dan logo Thunderbird adalah merek dagang terdaftar milik **Mozilla Foundation** dan/atau **MZLA Technologies Corporation**.

> **Catatan**: Dokumentasi ini merangkum arsitektur portabilitas, transparansi biner & verifikasi integritas (`SHA-256`), imbauan keamanan penggunaan di perangkat bersama, plugin terpasang, utilitas pemeliharaan email, risiko & pengelolaan *Auto-Update*, serta lisensi proyek **Thunderbird Portable**.

---

## 1. Riwayat Versi, Arsitektur & Perbaikan Portabilitas

* **Basis Mesin Resmi & Pembaruan Versi**: Mesin inti aplikasi di dalam folder `App\` (`App\thunderbird.exe`, `App\xul.dll`, `App\omni.ja`) merupakan **biner resmi Mozilla Thunderbird untuk Windows 64-bit (`x64`) tanpa modifikasi kode internal**. Kemasan portabel ini berawal dari pengemasan rilis resmi Mozilla Thunderbird versi `153.0.1` (`x64`) yang kemudian diperbarui ke rilis resmi versi `161.0` (`x64`), sementara seluruh fungsi portabilitas berjalan dari luar melalui *launcher* independen, berkas kebijakan `App\distribution\policies.json`, dan konfigurasi profil `Profile\user.js`.
* **Launcher Native PE32+ 64-Bit (`Thunderbird Portable.exe`)**:
  * Menggantikan *launcher* `.bat`/wrapper lama yang memakai `requireAdministrator`, `cmd.exe`, dan ekstraksi sementara ke `%TEMP%` dengan executable native **PE32+ 64-bit (`x64`)** ber-manifest `asInvoker` (tidak meminta elevasi UAC Administrator dan tidak mengekstrak skrip ke folder sementara sistem).
  * **Catatan Antivirus**: Meskipun pola *dropper* sementara sudah dihilangkan, biner ini **tidak diklaim bebas deteksi heuristik antivirus secara mutlak**. Evaluasi *Windows SmartScreen* dan heuristik/*cloud-sandbox* antivirus tetap bergantung pada kebijakan masing-masing vendor keamanan serta reputasi biner yang belum ditandatangani sertifikat komersial (*Authenticode*).
  * Setiap kali folder `Thunderbird Portable` disalin atau dipindahkan antar media penyimpanan (HDD eksternal ke SSD eksternal) maupun antar komputer Windows, *launcher* otomatis:
    * Membersihkan atribut blokir unduhan/pindah drive (`Zone.Identifier`) pada `App\thunderbird.exe` dan berkas DLL terkait.
    * Memperbarui path secara otomatis dan atomik pada `Profile\compatibility.ini`, `Profile\prefs.js`, serta field `path` dan `rootURI` pada `Profile\extensions.json` (sehingga ekstensi bawaan seperti *ImportExportTools NG* tetap aktif di drive mana pun).
    * Menghapus cache `Profile\addonStartup.json.lz4` ketika lokasi folder berubah serta membersihkan berkas indeks `.msf` berukuran `0` byte yang rusak.
    * Mengisolasi profil penuh di dalam folder `Profile\` (`MOZ_LEGACY_PROFILES=1`, `MOZ_ALLOW_DOWNGRADE=1`, `MOZ_CRASHREPORTER_DISABLE=1`).
* **Konfigurasi POP3 Anti-Duplikat, Anti-Timeout & Persistensi Pengaturan Akun (`Profile\user.js` & `Profile\prefs.js`)**:
  * Pengaturan kestabilan dan anti-duplikat dikunci agar tidak berubah lintas komputer:
    * `mail.server.default.dup_action = 1`, `mailnews.downloadToTempFile = true`, dan `mail.pop3.deleteFromServerOnMove = false` (mencegah pesan setengah unduh dan duplikasi baru).
    * `mailnews.tcptimeout = 300` detik dan `mail.biff.add_interval_jitter = true` untuk mengurangi risiko tabrakan koneksi serentak dan *timeout* server.
  * **Persistensi Penuh Pilihan Pengguna**: Pengaturan **"Tinggalkan pesan di server"** (*Leave messages on server*, beserta sub-opsi *"Paling lama [X] hari"* / `delete_by_age_from_server` & `num_days_to_leave_on_server` serta *"Sampai saya menghapusnya"* / `delete_mail_left_on_server`) dan **"Periksa pesan baru setiap [X] menit"** (`check_new_mail`, `check_time`, & `download_on_biff`) **sengaja tidak dikunci** di `Profile\user.js`. Setiap perubahan yang Anda buat melalui `Account Settings -> Server Settings` otomatis tersimpan permanen di `Profile\prefs.js` walaupun aplikasi ditutup atau di-*restart*.
* **Hak Akses NTFS Portabel Lintas Komputer**:
  * Direktori dan berkas dalam kemasan ini menggunakan izin tulis umum (`BUILTIN\Users` & `Authenticated Users` Modify) agar dapat dijalankan tanpa hak Administrator di berbagai komputer Windows tanpa galat *"Tidak dapat menulis surel ke kotak surat"*.

### Imbauan Keamanan & Privasi Penggunaan pada Komputer Bersama / Publik

> **Peringatan Keamanan Profil & Data Server (PC Bersama & Retensi POP3)**:  
> Kemudahan portabilitas dengan izin tulis terbuka (`BUILTIN\Users` / `Authenticated Users` Modify) memiliki konsekuensi keamanan dan retensi data yang wajib dipahami pengguna:
>
> 1. **Risiko Akses Lokal pada Komputer Bersama / Publik**: Pada komputer bersama, komputer kantor multi-pengguna, atau PC publik, pengguna Windows lain atau aplikasi lokal pada komputer tersebut secara teknis dapat membaca dan menyalin isi folder `Profile\` (termasuk kotak surat lokal `Profile\Mail\`, buku alamat, riwayat sesi, serta berkas penyimpanan kredensial `logins.json` dan `key4.db`) apabila tidak dilindungi enkripsi tambahan.
> 2. **Konsekuensi Pengaturan Retensi Server POP3**: Karena pengaturan **"Tinggalkan pesan di server"** kini sepenuhnya mengikuti pilihan yang disimpan pengguna pada masing-masing akun, apabila Anda menonaktifkan `"Tinggalkan pesan di server"` atau mengaktifkan penghapusan otomatis berdasarkan umur/penghapusan lokal, salinan email yang sudah dihapus dari server tidak lagi tersedia di *webmail*. Jika media penyimpanan portabel hilang, rusak tanpa cadangan (*backup*), atau dicuri, email lama tersebut tidak dapat dipulihkan dari server.
>
> **Langkah Mitigasi yang Sangat Disarankan**:
> * Hindari menjalankan profil berisi korespondensi rahasia atau sensitif pada komputer publik/tidak tepercaya.
> * Aktifkan **Primary Password (Sandi Utama)** di Thunderbird (`Settings -> Privacy & Security -> Passwords -> Use a Primary Password`) untuk mengenkripsi kunci sandi (`key4.db`).
> * Enkripsi media penyimpanan portabel (misalnya dengan **BitLocker To Go** atau **VeraCrypt**) dan lakukan cadangan (*backup*) berkala pada media terpisah.
> * Jika hanya digunakan tetap pada satu PC pribadi, perketat kembali izin NTFS folder `Profile\` khusus untuk akun Windows pemilik.
> * Apabila Anda tetap membutuhkan salinan email tersimpan permanen di server, aktifkan **"Tinggalkan pesan di server"** tanpa penghapusan berdasarkan umur di `Account Settings -> Server Settings` tiap akun atau gunakan protokol **IMAP**.

### Cara Mengunduh dari GitHub (Wajib Git LFS) & Menjalankan Aplikasi

> **Catatan untuk Pengunduh di Kemudian Hari**:  
> Repositori ini menggunakan **Git LFS (*Large File Storage*)** untuk menyimpan `App/xul.dll` (~`203 MB`) dan `App/omni.ja` (~`107 MB`) karena batas maksimal berkas biasa di GitHub adalah `100 MB`.  
> **Jangan** mengunduh menggunakan tombol hijau **`Code -> Download ZIP`** dari halaman web GitHub, karena arsip ZIP bawaan web GitHub tidak menyertakan biner Git LFS (kedua berkas tersebut hanya akan terunduh sebagai teks *pointer* ~`130 byte` sehingga aplikasi memunculkan error *Couldn't load XPCOM*). Gunakan langkah **Git + Git LFS** berikut (atau unduh paket `.zip` siap pakai dari menu **GitHub Releases** bila tersedia):

1. **Instalasi & Aktivasi Git LFS** *(cukup 1 kali di komputer Anda)*:
   Pastikan *Git for Windows* (yang sudah menyertakan Git LFS) terpasang, buka **Git Bash** / **PowerShell** / **Command Prompt**, lalu jalankan:
   ```bash
   git lfs version
   git lfs install
   ```
   *(Pastikan muncul pesan `Git LFS initialized.`)*

2. **Mengunduh Repositori Utuh (`git clone`)**:
   ```bash
   git clone https://github.com/yohanes-budi-satrio/Thunderbird-Portable.git "Thunderbird Portable"
   cd "Thunderbird Portable"
   ```

3. **Menarik Biner Utuh jika Terlanjur Clone Sebelum Git LFS Aktif (`git lfs pull`)**:
   Apabila ukuran `App\xul.dll` dan `App\omni.ja` masih tampak sangat kecil (~`1 KB`) atau `git lfs install` baru dijalankan setelah *clone*, jalankan perintah berikut di dalam folder `Thunderbird Portable`:
   ```bash
   git lfs install
   git lfs pull
   ```

4. **Verifikasi Keutuhan & Menjalankan Aplikasi**:
   * Pastikan `App\xul.dll` berukuran ~`203 MB` dan `App\omni.ja` berukuran ~`107 MB` (atau jalankan `git lfs ls-files` untuk memastikan kedua berkas bertanda `*`).
   * Salin seluruh folder `Thunderbird Portable` ke media/lokasi tujuan bila perlu, lalu klik ganda **`Thunderbird Portable.exe`**. *(Jika Windows SmartScreen muncul pada pembukaan pertama setelah unduh dari internet, klik **More info -> Run anyway** setelah memverifikasi checksum `SHA-256` di bawah).*

---

## 2. Plugin / Ekstensi Terpasang

Aplikasi Thunderbird Portable ini sudah menyertakan ekstensi pihak ketiga berikut di dalam folder `Profile\extensions\`:

* **ImportExportTools NG versi `v15.0.4`** (`ImportExportToolsNG@cleidigh.kokkini.net.xpi`) — Mendukung ekspor dan impor pesan, struktur folder, berkas `.eml`, serta arsip kotak surat (`.mbox`) secara langsung tanpa instalasi ulang.

---

## 3. Struktur Folder Utama

```text
Thunderbird Portable/
├── Thunderbird Portable.exe              # Launcher native 64-bit (+ self-healing lintas drive)
├── App/
│   ├── thunderbird.exe                   # Binary resmi Mozilla Thunderbird 161.0 (x64)
│   ├── xul.dll                           # Pustaka inti resmi Mozilla 161.0 (Git LFS)
│   ├── omni.ja                           # Sumber daya resmi Mozilla 161.0 (Git LFS)
│   └── distribution/
│       └── policies.json                 # Pengunci Auto-Update & Telemetri
├── docs/
│   ├── README.md                         # Dokumentasi utama & panduan pemeliharaan
│   ├── markdown_diagram_reader.html      # Pembaca dokumen Markdown & diagram offline
│   └── assets/
│       └── qris-shopee.png               # Gambar QRIS Shopee untuk dukungan & donasi
├── Profile/
│   ├── extensions/                       # Lokasi plugin ImportExportTools NG v15.0.4
│   ├── Mail/                             # Penyimpanan lokal kotak surat (bila akun sudah dibuat)
│   ├── prefs.js                          # Konfigurasi profil & pengaturan akun yang disimpan pengguna
│   └── user.js                           # Pengunci anti-duplikat POP3, timeout, & anti-update
└── portable-tools/
    └── Bersihkan Duplikat Email.exe      # Utilitas streaming pembersih duplikat & popstate.dat
```

---

## 4. Keamanan, Transparansi Biner, & Verifikasi Checksum (`SHA-256`)

### 4.1 Pemisahan Biner Resmi vs Biner Independen
* **Biner Resmi Mozilla (`App\`)**: `App\thunderbird.exe`, `App\xul.dll`, dan `App\omni.ja` adalah biner resmi distribusi Mozilla Thunderbird `161.0` (`x64`) tanpa modifikasi kode internal.
* **Biner Independen Buatan Pembuat**: `Thunderbird Portable.exe` (v`1.53.0.2`) dan `portable-tools\Bersihkan Duplikat Email.exe` (v`1.53.0.2`) adalah biner mandiri berarsitektur **PE32+ 64-bit (`x64`)** yang dikompilasi menggunakan compiler resmi Microsoft **.NET Framework 64-bit (`csc.exe`)** tanpa *packer* maupun pengaburan kode (*unobfuscated MSIL*).

### 4.2 Transparansi Status Kode Sumber & Cara Audit Mandiri
* **Status Kode Sumber**: Berkas kode sumber C# (`.cs`) untuk kedua biner independen tersebut **saat ini belum disertakan** di dalam repositori distribusi ini.
* **Ruang Lingkup Operasi Biner**:
  * `Thunderbird Portable.exe` hanya membersihkan atribut `Zone.Identifier`, memperbarui path lokasi profil pada `Profile\compatibility.ini`, `Profile\prefs.js`, dan `Profile\extensions.json`, menghapus `Profile\addonStartup.json.lz4` saat lokasi drive berubah serta `.msf` berukuran `0` byte, lalu menjalankan `App\thunderbird.exe` dengan argumen `-profile` lokal. *Launcher* tidak membuat koneksi jaringan apa pun dan tidak menulis ke direktori sistem `%TEMP%`.
  * `portable-tools\Bersihkan Duplikat Email.exe` hanya membaca kotak masuk lokal (`Profile\Mail\*\Inbox`) secara *streaming* di bawah kunci `Profile\parent.lock`, membuat salinan cadangan `Inbox.bak` di `portable-tools\backup\mbox-dedup\`, menghapus duplikat/pesan *expunged*, menghapus `Inbox.msf`, dan memperbarui `popstate.dat`. Utilitas ini tidak membuka koneksi jaringan dan tidak mencetak isi email ke konsol.
* **Audit Biner Secara Terbuka**: Karena kedua biner merupakan assembly `.NET` standar **tanpa *obfuscator***, pengguna atau auditor keamanan IT dapat memeriksa seluruh logika instruksi MSIL secara langsung menggunakan dekompilator .NET terbuka seperti **ILSpy** atau **dnSpy** sebelum menjalankan aplikasi.

### 4.3 Daftar Checksum Integritas Berkas (`SHA-256`)

| <div align="center">Berkas</div> | <div align="center">Ukuran (Byte)</div> | <div align="center">Asal & Peran</div> | <div align="center">SHA-256 Checksum</div> |
| :--- | :---: | :--- | :--- |
| `Thunderbird Portable.exe` | `131.584` | Independen — Launcher v`1.53.0.2` (`x64`) | `7069D002B540323C26D76F613A3D9625246F5459C2293FFD0E56CE63E9B1E19F` |
| `portable-tools/Bersihkan Duplikat Email.exe` | `143.360` | Independen — Utilitas Mbox v`1.53.0.2` (`x64`) | `F27FC2A0800EA083CE21A71003145F03ABB8126CF72D5AE5682864C4403BCBFD` |
| `App/thunderbird.exe` | `577.664` | Resmi Mozilla Thunderbird `161.0` (`x64`) | `CB39B1ABF125ECEA430F18DD0539E668328051BE0E8EFE973B1B9AD1E5B91136` |
| `App/xul.dll` | `212.848.768` | Resmi Mozilla `161.0` (Git LFS) | `133567949D5E274715EA1FE6C1A1F037F6E2A1A1B778EF296E1D861E1E9F2EB1` |
| `App/omni.ja` | `111.887.173` | Resmi Mozilla `161.0` (Git LFS) | `2692954A8B1238BC799D0EB4A49CA992CC170FF8F919DAE0065311662F5F3471` |
| `Profile/extensions/ImportExportToolsNG@cleidigh.kokkini.net.xpi` | `679.062` | Pihak Ketiga — ImportExportTools NG `v15.0.4` | `A62857A0F36AF5B24E635D5C86BD024BEF20D31531CFCD62939D1E7FA95F5B46` |

Untuk memverifikasi kesesuaian hash secara lokal sebelum menjalankan aplikasi, buka PowerShell di folder `Thunderbird Portable` dan jalankan:
```powershell
Get-FileHash -Algorithm SHA256 ".\Thunderbird Portable.exe", ".\portable-tools\Bersihkan Duplikat Email.exe", ".\App\thunderbird.exe"
```

---

## 5. Utilitas Pemeliharaan: Pembersih Duplikat Email (`portable-tools\Bersihkan Duplikat Email.exe`)

Utilitas mandiri ini disertakan untuk menangani dan memulihkan kotak masuk lokal apabila suatu saat terjadi duplikasi email akibat gangguan koneksi POP3 atau penumpukan indeks.

* **Letak Berkas**: `portable-tools\Bersihkan Duplikat Email.exe`
* **Fungsi Utama**:
  1. **Pemindaian *Streaming* Hemat Memori (`O(1)` RAM)**: Membaca kotak surat lokal (`Profile\Mail\*\Inbox`) secara berurutan dengan konsumsi memori tetap rendah (~25 MB) meskipun ukuran kotak masuk mencapai beberapa gigabita, tanpa mengubah isi pesan maupun lampiran.
  2. **Deteksi & Pembersihan Duplikat Presisi**: Menghapus salinan ganda berdasarkan `X-UIDL`, `Message-ID` (termasuk *folded multiline header*), atau *fallback* hash SHA-256 `(Header + Body)`, sekaligus membersihkan sisa pesan berstatus *expunged* (`0x0008`).
  3. **Pengamanan Berlapis & Backup Otomatis**: Memvalidasi ruang kosong disk (`>= 115%` ukuran `Inbox`), mengunci profil secara eksklusif lewat `Profile\parent.lock` agar tidak bentrok dengan Thunderbird, serta membuat **cadangan otomatis (`Inbox.bak`)** di `portable-tools\backup\mbox-dedup\` sebelum menukar file hasil pembersihan secara atomik.
  4. **Pembangunan Ulang Indeks & State POP3**: Menghapus file `Inbox.msf` lama agar Thunderbird membangun ulang indeks secara ramping, serta merekonstruksi `popstate.dat` secara bertahap agar email lama tidak diunduh ulang dari server.

* **Cara Menggunakan (Antarmuka Grafis / Klik-Ganda)**:
  1. Pastikan aplikasi **Thunderbird sudah ditutup** sepenuhnya terlebih dahulu.
  2. Buka folder `portable-tools\`, lalu klik ganda **`Bersihkan Duplikat Email.exe`**.
  3. Klik **"1. Analisis Duplikat (Tanpa Mengubah Data)"** untuk memindai kotak masuk secara *read-only* dan melihat jumlah email unik, jumlah duplikat, serta estimasi penghematan ruang disk.
  4. Klik **"2. Bersihkan Duplikat & Perbaiki POP3 (Backup)"**, lalu klik **Yes** pada dialog konfirmasi untuk menjalankan pembersihan dengan backup otomatis.
  5. Tunggu hingga progres mencapai `100%` (*Selesai*), tutup jendela utilitas, lalu jalankan kembali **`Thunderbird Portable.exe`**.

* **Opsi Baris Perintah (CLI) Opsional**:
  * `--dry-run`: Analisis jumlah duplikat tanpa mengubah file apa pun.
  * `--deduplicate`: Bersihkan duplikat kotak masuk dengan backup `.bak` otomatis.
  * `--seed-popstate-only --stagger-drain`: Rekonstruksi `popstate.dat` dari header `X-UIDL` lokal dengan penjadwalan bertahap tanpa mengubah file `Inbox`.

---

## 6. Kontrol Auto-Update, Peringatan Risiko, & Cara Update Manual

Untuk menjaga struktur folder portabel agar tidak rusak oleh pembaruan otomatis di latar belakang saat media eksternal berpindah komputer, fitur *Auto-Update* dinonaktifkan secara *default* melalui berkas kebijakan:

* **Lokasi Berkas Kebijakan**: `App\distribution\policies.json`
* **Pengaturan Aktif**: `"DisableAppUpdate": true`, `"AppAutoUpdate": false`, `"DisableTelemetry": true`, `"DisableFirefoxStudies": true`, `"DisablePocket": true`, dan `"DontCheckDefaultBrowser": true` (diperkuat pula oleh `app.update.auto = false` dan `app.update.enabled = false` pada `Profile\user.js`).

> **Peringatan Risiko Keamanan Penonaktifan Auto-Update**:  
> Menonaktifkan `DisableAppUpdate` dan `AppAutoUpdate` berarti **aplikasi tidak akan mengunduh maupun memasang perbaikan kerentanan keamanan (*security patches* / CVE) secara otomatis** dari Mozilla. Karena klien email secara rutin memproses konten eksternal yang tidak tepercaya (pesan HTML/MIME, lampiran, dan koneksi jaringan), menjalankan versi Thunderbird yang tertinggal dari rilis keamanan terbaru membawa risiko paparan kerentanan keamanan yang telah dipublikasikan.  
> **Kewajiban Pemeliharaan Pengguna**: Periksa secara berkala buletin keamanan resmi **Mozilla Foundation Security Advisories (MFSA) — Thunderbird** di `https://www.mozilla.org/en-US/security/known-vulnerabilities/thunderbird/` dan lakukan pembaruan manual segera (disarankan melalui **Opsi B**) setiap kali Mozilla merilis pembaruan keamanan.

### Bagaimana Jika Anda Ingin Update Versi Secara Sengaja?

Anda dapat memilih salah satu dari dua metode berikut:

#### Opsi A: Update via UI Internal Thunderbird *(Buka-Tutup `policies.json`)*
1. Tutup aplikasi Thunderbird terlebih dahulu.
2. Buka berkas `App\distribution\policies.json` menggunakan editor teks, lalu ubah sementara `"DisableAppUpdate": true` menjadi `"DisableAppUpdate": false` (dan `"AppAutoUpdate": true`).
3. Jalankan `Thunderbird Portable.exe`, lalu masuk ke menu **Help -> About Thunderbird** untuk mengunduh dan menerapkan pembaruan.
4. Setelah proses update dan *restart* Thunderbird selesai, **wajib tutup Thunderbird**, lalu kembalikan nilai di `App\distribution\policies.json` ke `"DisableAppUpdate": true` dan `"AppAutoUpdate": false`.

#### Opsi B: Ganti Isi Folder `App\` Secara Manual *(Ekstrak `core\` Installer Resmi via 7-Zip — Paling Direkomendasikan)*
1. Tutup seluruh jendela Thunderbird yang sedang berjalan dan buat salinan cadangan (*backup*) folder `App\` bila diperlukan.
2. Unduh installer resmi Thunderbird Windows **64-bit (`x64`)** versi terbaru dari situs resmi Mozilla Thunderbird (**jangan dijalankan klik-ganda**).
3. Klik kanan file installer `.exe` tersebut, lalu pilih **7-Zip -> Open archive** dan masuk ke subfolder `core\`.
4. Salin seluruh isi folder `core\` ke dalam `App\` dan pilih **Replace/Overwrite** semua berkas yang ada.
   * Karena paket `core\` resmi Mozilla tidak memiliki subfolder `distribution\policies.json`, berkas `App\distribution\policies.json` Anda **otomatis tetap utuh dan tidak tertimpa**.
5. Jalankan `Thunderbird Portable.exe` seperti biasa. Launcher sudah mengaktifkan *self-healing* `compatibility.ini` serta `MOZ_LEGACY_PROFILES=1` dan `MOZ_ALLOW_DOWNGRADE=1`.

---

## 7. Kelebihan & Kekurangan Metode Update (Perbandingan Langsung)

| <div align="center">Aspek</div> | <div align="center">Opsi A: Update via UI Internal Thunderbird *(Buka-Tutup `policies.json`)*</div> | <div align="center">Opsi B: Ganti Isi Folder `App\` Manual *(Ekstrak `core\` Installer Resmi via 7-Zip)*</div> |
| :--- | :--- | :--- |
| **Kemudahan & Kuota** | **(+) Sangat praktis & hemat kuota**: Hanya mengunduh selisih perubahan (*differential `.mar`*) langsung dari menu *About Thunderbird*. | **(-) Lebih manual & kuota penuh**: Perlu mengunduh installer penuh (~60–70 MB) dari situs resmi Thunderbird lalu mengekstrak folder `core\` dengan 7-Zip. |
| **Jejak di Komputer Host (*Portabilitas*)** | **(-) Meninggalkan jejak di partisi sistem PC host**: `updater.exe` menulis cache update ke `%LocalAppData%\Mozilla\updates` / `%ProgramData%` dan bisa memicu prompt UAC Windows. | **(+) 100% Murni Portable (*Zero Footprint*)**: Tidak menulis satu byte pun ke `%LocalAppData%`, Registry, atau Windows Services di PC yang sedang dipakai. |
| **Kebersihan Folder `App\`** | **(-) Berpotensi menyisakan sampah update**: Sering meninggalkan folder `App\tobedeleted` atau gagal swap file jika media eksternal keburu dicabut saat proses latar belakang belum selesai. | **(+) Struktur binary selalu bersih**: Seluruh DLL/EXE diganti utuh dalam keadaan aplikasi mati, bebas file yatim atau korup akibat cabut SSD mendadak. |
| **Risiko Keamanan Konfigurasi** | **(-) Risiko lupa mengunci ulang**: Jika lupa mengembalikan `"DisableAppUpdate": true` di `App\distribution\policies.json`, auto-update akan aktif lagi di kemudian hari. | **(-) Risiko terhapus jika salah hapus folder**: Jika Anda menghapus seluruh folder `App\` sebelum ekstrak, subfolder `App\distribution\` bisa ikut terhapus bila tidak disisakan/disalin ulang. |
| **Kemudahan *Rollback* (Turun Versi)** | **(-) Sulit turun versi**: Updater internal hanya bergerak satu arah (naik versi). | **(+) Sangat mudah *rollback***: Cukup simpan backup ZIP folder `App\` lama; jika rilis baru bermasalah, kembalikan `App\` lama (launcher sudah mengaktifkan `MOZ_ALLOW_DOWNGRADE=1`). |

### Rekomendasi Terbaik untuk Penggunaan di SSD / Media Eksternal
* **Gunakan Opsi B sebagai standar utama** dan lakukan pembaruan segera setiap kali Mozilla merilis *security patch* penting di MFSA (atau minimal pemeriksaan berkala), dengan mengekstrak isi `core\` langsung menimpa `App\` tanpa menghapus `App\distribution\policies.json`.
* Untuk pemakaian harian lintas komputer, biarkan `App\distribution\policies.json` tetap terkunci (`"DisableAppUpdate": true`) agar media portabel aman dipindahkan tanpa gangguan pembaruan mendadak saat sedang digunakan.

---

## 8. Lisensi Proyek, Hak Cipta, & Atribusi Pihak Ketiga

Distribusi kemasan portabel ini memisahkan secara tegas antara hak lisensi perangkat lunak sumber terbuka pihak ketiga dan hak cipta atas komponen independen buatan pembuat:

| <div align="center">Komponen</div> | <div align="center">Lokasi Berkas</div> | <div align="center">Pemegang Hak Cipta</div> | <div align="center">Lisensi yang Berlaku</div> |
| :--- | :--- | :--- | :--- |
| **Mesin Inti Mozilla Thunderbird `161.0` (`x64`)** | `App\` (`thunderbird.exe`, `xul.dll`, `omni.ja`, DLL terkait) | © Mozilla Foundation / MZLA Technologies Corporation | **Mozilla Public License 2.0 (`MPL 2.0`)** |
| **Ekstensi *ImportExportTools NG* `v15.0.4`** | `Profile\extensions\ImportExportToolsNG@cleidigh.kokkini.net.xpi` | © Christopher Leidigh (turunan karya Paolo "Kaosmos") | **GNU General Public License v3.0 (`GPLv3`)** |
| **Pustaka Pembaca Dokumentasi Web** | `docs\markdown_diagram_reader.html` | Pemilik pustaka masing-masing (*Tailwind CSS*, *Marked.js*, *Mermaid.js*, *DOMPurify*, *Highlight.js*) | **MIT**, **Apache-2.0 / MPL-2.0**, & **BSD 3-Clause** |
| **Komponen Independen Kemasan Portabel** | `Thunderbird Portable.exe`, `portable-tools\Bersihkan Duplikat Email.exe`, `Profile\user.js`, `App\distribution\policies.json`, & `docs\README.md` | **© Yohanes Budi Satrio** | **Hak Cipta Eksklusif (*Proprietary Freeware — Non-Commercial Use*)** |

* **Ketentuan Komponen Sumber Terbuka (`MPL 2.0` / `GPLv3` / `MIT`)**: Seluruh kode dan biner asli Mozilla Thunderbird tunduk penuh pada **Mozilla Public License 2.0** (`https://www.mozilla.org/MPL/2.0/`), ekstensi *ImportExportTools NG* tunduk pada **GPLv3**, dan pustaka antarmuka pembaca dokumen di `docs\markdown_diagram_reader.html` digunakan sesuai lisensi *open-source* masing-masing.
* **Ketentuan Komponen Independen © Yohanes Budi Satrio**:
  * Gratis diunduh dan digunakan untuk keperluan pribadi maupun penggunaan operasional internal.
  * **Dilarang memperjualbelikan, mengomersialkan, menghapus atribusi pembuat, atau menerbitkan sub-lisensi ulang** atas *launcher*, utilitas `Bersihkan Duplikat Email.exe`, skrip konfigurasi portabel, dan dokumentasi ini tanpa izin tertulis dari pemilik hak cipta (**Yohanes Budi Satrio**).
  * Ketentuan ini hanya berlaku atas komponen tambahan independen buatan pembuat dan tidak mengurangi hak maupun kebebasan pengguna atas perangkat lunak Mozilla Thunderbird di bawah **MPL 2.0** serta ekstensi di bawah **GPLv3**.

---

## 9. Traktir Kopi

Jika proyek ini bermanfaat bagi Anda, traktir saya kopi untuk tetap semangat dalam pengembangan dan pemeliharaan proyek ini maupun proyek lainnya melalui QRIS di bawah ini:

<div align="center">

<img src="https://raw.githubusercontent.com/yohanes-budi-satrio/Thunderbird-Portable/main/docs/assets/qris-shopee.png" alt="QRIS Donasi - Yohanes Budi Satrio" width="280" />

**Nama Penerima:** Yohanes Budi Satrio  
**Nama Merchant:** ShopeePay

Scan QRIS dari bank / e-wallet manapun <br/> (BCA, Mandiri, BRI, GoPay, OVO, DANA, ShopeePay, atau mobile banking lainnya)

</div>
