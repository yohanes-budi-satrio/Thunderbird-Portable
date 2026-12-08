// Konfigurasi Master Template: Portabilitas, Anti-Duplikat POP3, & Anti-Timeout
// Pengaturan retensi server ("Tinggalkan pesan di server") dan jadwal pemeriksaan pesan baru
// sengaja tidak dikunci agar setiap perubahan pengguna di UI tersimpan permanen per akun.

user_pref("mail.server.default.dup_action", 1);
user_pref("mail.biff.add_interval_jitter", true);
user_pref("mailnews.tcptimeout", 300);
user_pref("mailnews.downloadToTempFile", true);
user_pref("mail.pop3.deleteFromServerOnMove", false);

// Kunci Pembaruan & Telemetri (berlaku walau App\thunderbird.exe dijalankan langsung)
user_pref("app.update.auto", false);
user_pref("app.update.enabled", false);
user_pref("datareporting.healthreport.uploadEnabled", false);
user_pref("toolkit.crashreporter.enabled", false);

