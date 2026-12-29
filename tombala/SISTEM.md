# BGTS Tombala · Sistem ekibi için kurulum

**Kaynak** [feat/bgts-tombala dalındaki tombala dizini](https://github.com/erdemerciyas/bgts/tree/feat/bgts-tombala/tombala). Kurumsal sitenin mevcut çalışma dizinini veya main dalını değiştirmeden ayrı bir dizine alın. Onaylanan sürümün Git commit kimliğini kaydedin. Bu belge canlıya geçiş onayı değildir.

## Erişim ve adres

- Önizlemede /tr/tombala üç sanal oyuncuyla tek sekmede çalışır. Vercel oturumu istenebilir. Ortak masa ve gerçek kod gönderimi için aşağıdaki servisi kullanın.
- Şirket alan adında önerilen kısa adres https://bgts.com/tombala için [Nginx örneğini](deploy/tombala.conf) mevcut HTTPS sunucu bloğuna uyarlayın. CDN veya WordPress'in bu yolu tutmadığını doğrulayın. Mevcut alan adı ve sertifika kullanılıyorsa yeni DNS kaydı gerekmez.
- Sitenin dil yapısı korunacaksa https://bgts.com/tr/tombala da desteklenir. Bu durumda Nginx örneğindeki iki location yoluna da /tr ön ekini ekleyin ve PUBLIC_URL değerini bu tam adresle eşleştirin. Tek bir yol seçin. Diğer adres de isteniyorsa ona gelen sayfa isteklerini seçilen yola yönlendirin.
- Bütün alt yolları aynı servise **ön eki koruyarak** iletin. Canlı akış için proxy tamponunu ve API önbelleğini kapatın. Oyun portunu doğrudan internete açmayın. Site içindeki buton veya menü seçilen adrese gidebilir. Vercel önizleme adresini şirket sayfasına gömmeyin.

## Ayarlar ve veri

1. Oyun dizininde [.env.example](.env.example) temelinde sunucuya özel .env hazırlayın. NODE_ENV=production, PUBLIC_URL ve virgülle ayrılmış ADMIN_EMAILS değerlerini girin. Gerçek değerleri GitHub'a, istemciye veya destek taleplerine koymayın.
2. MAIL_PROVIDER=gmail için mevcut BGTS Gmail API yetkilerini kullanabilirsiniz. GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN ve GMAIL_USER değerlerini onaylı gizli bilgi kaynağından oyun servisine de sağlayın. Google OAuth ve Gmail API'ye HTTPS çıkışını, gmail.send yetkisini ve etkinlik için yeterli gönderim kotasını kontrol edin. Mevcut yetkiler geçerliyse yeni Google uygulaması, SMTP parolası veya posta alan adı kaydı gerekmez.
3. Adresleri @bgts.com ve @bgts.com.tr ile sınırlı tutan kontrol uygulamada mevcut. Personel listesi yüklenmez. Posta kutusu başına bir kimlik oluşur. Birden fazla adresi olan çalışanlar ve ortak posta kutuları için ödül kuralını etkinlik sorumlusuyla netleştirin.
4. Docker Compose ile oyun dizininden `docker compose up -d --build` çalıştırın. Tek uygulama kopyası ve kalıcı tombala_data birimi kullanın. SQLite ilk başlangıçta tabloları oluşturur. Eşdeğer Node.js 24 kurulumu ve yedekleme bilgileri [kurulum belgesinde](OKU.md) bulunuyor. Oturumlarda e-posta, oyun ve sonuçlarda görünen adlar tutulur. Etkinlik sonrası rapor, yedek ve silme süresini belirleyin.

## Kabul kontrolü

Seçilen adresin sonuna /health ekleyin ve 200 yanıtını doğrulayın. İki farklı ağdan gerçek kod teslimini, yetkili moderatörü, iki oyuncunun aynı çekilişi görmesini, sesleri ve bağlantı kopuşundan sonra kartın korunmasını kontrol edin. Sağlık kontrolü e-posta teslimini kanıtlamaz.
