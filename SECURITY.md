# NotaUsta — Gizlilik ve Güvenlik Politikası / Privacy & Security Policy

**Son Güncelleme / Last Updated:** 2026  
**Uygulama / Application:** NotaUsta — Müzik & Ritim Eğitim Oyunu  
**Geliştirici / Developer:** Ömer POLAT  
**Destekleyen / Supported by:** [www.muzikogretmenleriyiz.biz](https://www.muzikogretmenleriyiz.biz)
**İletişim / Contact:** `[e-posta-adresiniz@ornek.com]`

---

## 🇹🇷 TÜRKÇE — GİZLİLİK VE GÜVENLİK POLİTİKASI

### 1. Genel Bakış
**NotaUsta**, kullanıcıların müzik notalarını, nota sürelerini, ritim kalıplarını ve kulak eğitimini etkileşimli olarak öğrenmesini sağlayan bir eğitim uygulamasıdır. Kullanıcılarımızın gizliliğine ve veri güvenliğine önem veriyoruz. Bu politika, uygulama kullanılırken hangi verilerin işlendiğini ve nasıl korunduğunu açıklar.

### 2. Toplanan ve İşlenen Veriler
NotaUsta yalnızca uygulamanın temel eğitim işlevlerini yerine getirebilmesi için gerekli olan asgari verileri işler:

- **Misafir Modu:** Kişisel kimlik bilgisi girmeden oynayabilirsiniz. İlerleme verileri yalnızca oyun oturumunuz ve cihaz tercihleriniz için kullanılır.
- **Hesap Oluşturma (İsteğe Bağlı):** Kayıt olmayı tercih etmeniz durumunda ad, e-posta adresi, seçilen avatar ve şifrelenmiş (hashlenmiş) parola bilgisi işlenir.
- **Oyun ve Eğitim İstatistikleri:** Kazanılan XP, seviye, yıldız sayısı, açılan bölümler, rozetler, nota doğruluk oranları ve ritim zamanlama ortalamaları.
- **Cihaz İçi Tercihler (`localStorage`):** Seçtiğiniz tema (Açık / Koyu), dil (Türkçe / İngilizce), nota sistemi (Do-Re-Mi / A-B-C) ve oturum belirteci (JWT) yalnızca tarayıcınızda/cihazınızda saklanır.

### 3. Toplanmayan Veriler ve Cihaz İzinleri
NotaUsta aşağıdaki hassas verileri **kesinlikle toplamaz ve talep etmez**:
- Konum (GPS) verisi
- Kamera, fotoğraf galerisi veya rehber erişimi
- Mikrofon veya ses kaydı (uygulamadaki piyano, metronom ve kedi sesleri yalnızca cihaz içinde çalınır; hiçbir ses dışarıya kaydedilmez)
- Finansal bilgiler veya kredi kartı verileri

### 4. Veri Güvenliği Önlemleri
Kullanıcı verilerini korumak için aşağıdaki güvenlik standartları uygulanır:
- **Parola Güvenliği:** Kullanıcı parolaları düz metin olarak saklanmaz; `bcrypt` algoritması ile tek yönlü olarak şifrelenir (hashlenir).
- **Kimlik Doğrulama:** Oturum güvenliği, imzalı **JWT (JSON Web Token)** tabanlı yetkilendirme ile sağlanır.
- **Güvenli İletişim:** Sunucu ile yapılan tüm veri alışverişi şifreli bağlantı (**HTTPS/TLS**) üzerinden gerçekleştirilir.
- **Veri Paylaşımı Yoktur:** Kullanıcı verileri üçüncü taraflara satılmaz, kiralanmaz veya reklam amacıyla paylaşılmaz.

### 5. Çocukların Gizliliği
NotaUsta her yaştan müzik öğrencisinin güvenle kullanabileceği şekilde tasarlanmıştır. Uygulamada üçüncü taraf hedefli reklamcılık, uygulama içi mesajlaşma veya dışa açık kullanıcı sohbeti bulunmaz. 13 yaş altındaki kullanıcıların ebeveyn veya öğretmen gözetiminde misafir moduyla oynaması önerilir.

### 6. Kullanıcı Hakları ve Veri Silme
Kullanıcılar diledikleri zaman:
- Uygulama içinden oturumlarını kapatabilir,
- Tarayıcı/cihaz önbelleğini temizleyerek yerel olarak saklanan tüm tercih ve verileri silebilir,
- Hesap ve ilişkili verilerin tamamen silinmesi için yukarıdaki iletişim adresinden geliştiriciye ulaşabilirler.

### 7. Güvenlik Açığı Bildirimi (GitHub Security)
Uygulamada bir güvenlik açığı tespit ederseniz lütfen herkese açık bir GitHub Issue açmak yerine doğrudan geliştiriciyle iletişime geçin:
- **Geliştirici:** Ömer POLAT
- **Web:** [www.muzikogretmenleriyiz.biz](https://www.muzikogretmenleriyiz.biz)
- **E-posta:** `[polatonik@gmail.com]`

---

## 🇬🇧 ENGLISH — PRIVACY & SECURITY POLICY

### 1. Overview
**NotaUsta** is an interactive music education application designed to help learners master sight-reading, note durations, rhythm timing, and ear training. We respect your privacy and are committed to protecting user data. This policy explains what information is processed and how it is secured.

### 2. Data We Process
NotaUsta collects and processes only the minimum data necessary for gameplay and learning progress:

- **Guest Mode:** You can play without providing personal details.
- **Optional Account Registration:** If you choose to create an account, we process your display name, email address, chosen avatar, and securely hashed password.
- **Learning Progress:** XP, player level, stars earned, unlocked stages, achievement badges, per-note accuracy, and rhythm timing averages.
- **Local Preferences (`localStorage`):** Selected appearance theme (Dark / Light), language (Turkish / English), note naming system (Do-Re-Mi / A-B-C), and session authentication token (JWT) are stored locally in your browser/device.

### 3. Data We Do NOT Collect
NotaUsta does **not** request, collect, or access:
- Precise or approximate location (GPS)
- Camera, contacts, or photo library
- Microphone input or voice recordings (all audio playback is generated/played locally on-device)
- Payment or financial information

### 4. Security Measures
We implement industry-standard security practices to protect user accounts and data:
- **Password Hashing:** Passwords are never stored in plain text and are protected using one-way `bcrypt` cryptographic hashing.
- **Token-Based Authentication:** Protected routes use signed **JSON Web Tokens (JWT)** for session verification.
- **Encrypted Transport:** Communication between the app and backend services is transmitted over encrypted **HTTPS/TLS** connections.
- **No Data Selling:** We do not sell, rent, or share personal information with third-party advertisers or data brokers.

### 5. Children's Privacy
NotaUsta is an educational music game suitable for learners of all ages. It contains no third-party behavioral advertising, no public user chat, and no social messaging. Users under 13 are encouraged to use Guest Mode under parent or teacher supervision.

### 6. User Rights & Data Deletion
Users may at any time:
- Sign out from their account inside the app,
- Clear browser/app storage to remove locally saved preferences and data,
- Contact the developer using the contact information above to request permanent deletion of their account data.

### 7. Reporting a Security Vulnerability
If you discover a potential security issue, please report it responsibly by contacting the developer directly rather than opening a public GitHub issue:
- **Developer:** Ömer POLAT
- **Website:** [www.muzikogretmenleriyiz.biz](https://www.muzikogretmenleriyiz.biz)
- **Email:** `[polatonik@gmail.com]`

### 8. Policy Updates
This Privacy & Security Policy may be updated occasionally to reflect improvements to the application. Updates will be published on this page with a revised date.
