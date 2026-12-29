# BGTS Tombala · Sunucu sürümü

Bu sürümde tek bir ortak masa var. Üç boyutlu çekiliş makinesi Three.js ile tarayıcıda çalışır. Kartları, süreleri, çekilişi, işaretleri ve ödülleri Node.js sunucusu yönetir. Moderatörün tarayıcısı kapansa bile otomatik tur sürer. Elle çekimde bir moderatörün düğmeye basması gerekir.

[Sistem ekibi için kurulum kontrol listesi](SISTEM.md)

## BGTS web sitesi ve Vercel

Kaynaklar bu dizinde bağımsız bir Node uygulamasıdır. Bu belgedeki Docker, npm ve sunucu komutlarını aksi belirtilmedikçe tombala dizininden çalıştırın. Sitenin ana dizinindeki Next.js uygulaması ve server.js değişmeden kendi web sunucusunu kullanır.

### Önizleme

- Ana sitede Vercel Preview derlemesi, TOMBALA_ORIGIN tanımlı değilse /tr/tombala altında üç sanal oyuncu ve bir moderatör ile deneme sunar. Deneme masasına katıl, Kartları dağıt ve Başlat düğmelerini kullanın. Tek sekmeye aittir. E-posta, ortak oturum ve kalıcı kayıt yoktur. Yenileme masayı sıfırlar.
- Yerelde web sitesi kökünde npm ci ardından TOMBALA_PREVIEW=1 ortam değişkeni ile npm run dev çalıştırın. Sayfayı http://localhost:3000/tr/tombala üzerinden açın. /tombala adresi de sitenin varsayılan dil yönlendirmesiyle buraya ulaşır. Vercel önizlemesi oturum istiyorsa projeye erişimi olan hesapla giriş yapın. Tarayıcı testi için tombala içinde npm ci ve node test/site-preview.cjs http://localhost:3000/tombala çalıştırın.
- npm run build ve npm run dev komutları scripts/prepare-tombala.mjs ile public/tr/tombala çıktısını üretir. Bu otomatik dizini elle düzenlemeyin. Önizleme ve gerçek sunucu aynı rules.mjs dosyasını kullanır. Gerçek çekilişlerde rastgele sayıları sunucu seçer.
- Production derlemesi, iki değişken de boşsa oyunu yayınlamaz. bgts.vercel.app ana dalında tek sekmeli test istenirse yalnızca ilgili Vercel ortamında TOMBALA_PREVIEW=1 tanımlayıp yeniden derleyin. Bu ayarı şirket sunucusuna taşımayın.

### Çevrimiçi ortak masa

1. Ayrı bir kalıcı sunucuda aşağıdaki Personel yayını adımlarını uygulayın. Test için ayrı veri dizini ve moderatör listesi kullanın. Oyun sunucusunun PUBLIC_URL değeri ziyaretçinin gördüğü tam adres olmalıdır. Örneğin https://bgts.vercel.app/tombala veya ilgili dalın sabit önizleme adresi ve /tombala yolu.
2. Next.js üzerinden geçilecekse web projesine yalnızca sunucu tarafında TOMBALA_ORIGIN değişkeni ile oyuna ayrılmış HTTPS kökenini verin. Örnek değer https://game-origin.example.org şeklindedir. Bu hedef aynı siteye geri dönmemeli ve /tombala ön ekini kabul etmelidir. Next.js yeniden derlendiğinde bu ayar tek sekmeli önizlemenin yerini alır. next.config.ts yönlendirmeleri zaten içerir. İkinci kez vercel.json eklemeyin. Canlı masada NEXT_PUBLIC_BASE_PATH boş olmalıdır.
3. bgts.com üzerinde mevcut kurulum yalnız /tr altını Next.js'e gönderiyorsa BT ekibi /tombala ve alt yollarını da açıkça yönlendirmelidir. Önerilen yöntem deploy/tombala.conf ile doğrudan oyun sunucusuna iletmektir. Bu yöntemde Next.js için ekstra ayar gerekmez. Ana sitenin diğer yolları korunur.
4. Canlıya geçmeden iki farklı cihaz ve ayrı kurumsal adreslerle giriş, ortak çekiliş, otomatik tur, ödüller ve yeniden bağlantı adımlarını doğrulayın. Deneme masası bu kontrolün yerine geçmez.

## Yerel deneme

1. Node.js 24 veya daha yeni bir sürüm kullanın. Windows'ta **BASLAT.bat** dosyasına çift tıklayın. İlk açılışta npm paketleri eksikse indirilir.
2. Alternatif olarak bu klasörde `npm ci` ve ardından `npm start` çalıştırın. [Oyunu açın](http://127.0.0.1:4876/).
3. Sayfanın altındaki **Moderatör olarak dene** düğmesine basın. Ekrandaki altı haneli deneme kodunu girin.
4. Katıl'a basıp bir kart alın. İsterseniz deneme oyuncusu ekleyin. İkinci insan oyuncu için ayrı tarayıcı profili veya gizli pencere açıp örneğin `oyuncu@bgts.com.tr` adresini kullanın.
5. Hızı ve ödülleri seçin, kartları dağıtın ve başlatın. Otomatik deneme oyuncuları sayılarını kendileri işaretler.

Yerel mod yalnızca 127.0.0.1 üzerinde dinler. E-posta göndermez, doğrulama kodunu isteyen tarayıcıya gösterir. Bu modu internete veya şirket ağına açmayın. Yerel deneme için .env oluşturmanız gerekmez. Varsayılan moderatör adresi `moderator@bgts.com` yalnızca yerel deneme içindir.

## Oyun kuralları

- Her adrese tek koltuk verilir. Aynı adresle tekrar girişte mevcut kart açılır. Kartlar 3 × 9 hücrelidir. Her satırdaki 5 sayıdan toplam 15 sayı bulunur.
- Dağıtım sonrası katılan kişi bir sonraki turu bekler. Yeniden dağıtım, başlatılmamış turda mümkündür. Başlamış bir oyunu değiştirmek için önce turu bitirin.
- Çekilen sayının karttaki sarı hücresine dokunun. Sunucu turu, oyuncunun kartını, çekilişi ve önceki işaretleri kontrol eder. Duraklatma sırasında işaretleme kapanır.
- Bir satır, iki satır ve kartın tamamı sırasıyla 1. çinko, 2. çinko ve tombala getirir. Her aşamayı sunucunun kabul ettiği ilk geçerli tamamlama kazanır. Ağ gecikmesi sıralamayı etkileyebilir. Aynı kişi birden fazla aşamayı kazanabilir.
- Beş saniyelik geri sayımdan sonra oyun başlar. 90. sayıdan sonra son işaretler için 30 saniye verilir. Tombala yapıldığında tur anında sona erer.
- Geçmiş bölümünde son 50 tamamlanmış tur görünür. Ödül raporunu CSV olarak indirin. **Masayı boşalt** ile oyuncular, kartlar, sonuçlar ve geçmiş silinir. Aktif giriş oturumları bundan bağımsızdır. Çıkış yapmak oyuncuyu otomatik olarak masadan çıkarmaz.
- Son sayılar satırındaki büyütme düğmesiyle çekiliş sahnesini genişletebilirsiniz. BGTS şapkalı sunucu makinenin kolunu çekip son sayıyı gösterir. Küreye dokunarak son çekiliş hareketini tekrarlayabilirsiniz. Bu hareket yeni sayı çekmez. WebGL 2 bulunmayan cihazlarda karakterin önceden oluşturulmuş görselleriyle son sayı gösterilir.

## Sesli sunucu

Moderatör sekmesinde ses başlangıçta açıktır. Oyuncular üstteki hoparlör düğmesiyle sesi açabilir. Ses tercihi aynı sekmede yenileme sonrasında korunur. Aynı odada yankı olmaması için tek bir sekmede ses açın.

Karakter sayıları Türkçe okur. Üçüncü çekilişten itibaren uygun aralıklarda kısa yorumlar yapar. Çekiliş hızına göre yorum süresi kısalır. Çinko veya tombala olduğunda kazananların görünen adlarını söyler. Yeni çekiliş veya ödül sırasında ara yorum kesilebilir. Sayı ve kazanan anonsları sırayla okunur.

Sound ile oluşturulan Türkçe erkek sunucu kayıtları oyunla birlikte public/ses klasöründen sunulur. Tarayıcı yalnızca gerekli MP3 dosyalarını yükler. Sayılar, yorumlar, açılış, çinko ve tombala kutlamaları ile tek başına kazanan Deneme 1–6 için hazır ses bulunur. Oyun sırasında Sound bağlantısı veya API anahtarı gerekmez.

Diğer kazananların adları, ortak kazanan listeleri ve yüklenemeyen kayıtlar için tarayıcının konuşma motoru kullanılır. Ses tonu cihazdan cihaza değişebilir. Uygulama öncelikle yerel Türkçe sesleri seçer. Yerel ses yoksa tarayıcı çevrimiçi bir ses kullanabilir. Kurumsal kullanımda cihazlara yerel Türkçe ses yükleyin. Tarayıcı otomatik konuşmayı engellerse hoparlörü kapatıp yeniden açarak deneme anonsunu dinleyin.

## Personel yayını

Kurumsal alan adında HTTPS sağlayan bir ters vekil, tek bir Node.js süreci, yazılabilir kalıcı disk ve Gmail API veya TLS destekli kurumsal SMTP hesabı gerekir. **Eski moderatör bağlantıları geçersizdir.** Rolü sunucudaki doğrulanmış adres listesi belirler.

1. `.env.example` dosyasını sunucuda `.env` olarak kopyalayın veya değişkenleri doğrudan çalıştırma ortamında tanımlayın. Gizli değerleri kaynak koduna ve dağıtım paketine eklemeyin.
2. `NODE_ENV=production` ve `PUBLIC_URL=https://bgts.com/tombala` ayarlayın. Bu adres davet bağlantısını ve QR kodunu belirler. Tarayıcı hem `/tombala` hem de `/tombala/` üzerinden oyuna ulaşır. İsteklerde `Origin` değeri `https://bgts.com` olmalıdır.
3. `ADMIN_EMAILS` alanına gerçek moderatör adreslerini virgülle ayırarak yazın. Her kullanıcı ve moderatör için yalnızca @bgts.com.tr ve @bgts.com kabul edilir. Erişim, posta kutusunun kontrolüne dayanır. İki ayrı posta adresi iki ayrı oyuncu sayılır.
4. BGTS sitesinin Gmail API ayarları için `MAIL_PROVIDER=gmail` seçin. Aynı `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN` ve `GMAIL_USER` değişkenlerini oyun sürecine güvenli şekilde tanımlayın. Vercel proje ayarları Git ile taşınmaz. Mevcut gönderenin `gmail.send` izni ve geçerli yenileme belirteci gereklidir. Alternatif SMTP kurulumu için `MAIL_PROVIDER=smtp` seçin ve `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` ve `SMTP_FROM` alanlarını BT ekibinin verdiği değerlerle doldurun. 587 için STARTTLS, 465 için doğrudan TLS kullanılır. Kod beş dakika geçerlidir. Beş yanlış deneme, yeni kod veya başarılı giriş eski kodu geçersiz kılar. Adres başına yeniden gönderim aralığı 60 saniyedir. Sunucu yeniden başlarsa gönderilmiş ancak kullanılmamış kodlar yenilenmelidir.
5. `docker compose up -d --build` komutu kalıcı birimle tek kopya başlatır. Ters vekilin hedefi `http://127.0.0.1:4876` olur. Docker kullanmadan çalıştırmak için `npm ci --omit=dev --ignore-scripts` ve `npm start` kullanın. Bu durumda hedef port .env içindeki PORT değeridir. Uygulama portuna yalnızca ters vekilin erişmesine izin verin.
6. Tek ve güvenilir bir ters vekil varsa, istemci IP bilgisini vekil kendisi belirliyorsa ve doğrudan erişim kapalıysa `TRUST_PROXY=1` ayarlanabilir. Aynı IP üzerinden dakikada en fazla 600 kod isteği kabul edilir. Mevcut gönderenin diğer site trafiğiyle paylaşılan gönderim kotasını ve eşzamanlı istek kapasitesini kontrol edin.
7. Canlı yayın öncesinde gerçek çalışan ve moderatör adresleriyle giriş, e-posta teslimi, mobil QR, sesli okuma, rol ayrımı, bağlantı kesilmesi, tur tamamlama, rapor ve temizlik için prova yapın. Sağlık uç noktası `/tombala/health` uygulamanın yanıt verdiğini gösterir. E-posta teslimatını ölçmez.

### bgts.com/tombala yönlendirmesi

Mevcut web sitesinin yöneticisi yalnızca `/tombala` ve `/tombala/` altındaki istekleri oyun sunucusuna iletir. Sunucu bu ön eki bekler. Alan adının DNS kayıtlarını değiştirmek gerekmez. Dil seçimi, genel yönlendirme ve önbellek kurallarından bu yolu hariç tutun. Alt yol aynı web kökenini paylaşır. Ana sitenin bu yola gönderdiği çerezleri ve oyun sunucusunun erişim kayıtlarını BT ekibiyle kontrol edin.

- **Nginx kullanılıyorsa** [deploy/tombala.conf](deploy/tombala.conf) içeriğini mevcut HTTPS sunucu bloğuna ekleyin. Örnek, proxy ile Docker aynı makinedeyken geçerlidir. İki konum yalnızca istenen yolları karşılar. `proxy_pass` hedefinin sonuna eğik çizgi eklemeyin.
- **bgts.com Vercel üzerinde çalışıyorsa** [deploy/vercel.example.json](deploy/vercel.example.json) içindeki iki kuralı ana sitenin `vercel.json` dosyasında `rewrites` listesinin başına ekleyin. Örnek hedefi, oyun sunucusuna bağlı ve Vercel'den erişilebilen gerçek HTTPS adresiyle değiştirin. Hedefin tekrar bgts.com/tombala adresine dönmediğini kontrol edin. Ana sitenin mevcut ayarlarını koruyun. Önizleme projesinde ayrı bir veritabanı ve o önizlemenin adresine uygun PUBLIC_URL kullanın.
- **bgts.com başka altyapıdaysa** yönlendirmeyi oradaki web sunucusunda veya CDN'de tanımlayın. Kişisel bir Vercel projesi tek başına bgts.com altında yeni adres açmaz.

Vercel örneği bir [dış sunucuya yönlendirme](https://vercel.com/docs/routing/rewrites) yapılandırmasıdır. Oyunun SQLite dosyası, aktif çekiliş saati, giriş kodları ve yayın bağlantıları için tek Node.js süreci ve kalıcı disk kullanılır. Proje klasörünü doğrudan Vercel Functions'a yüklemek yeterli olmaz. [Vercel dosya sistemi](https://vercel.com/docs/functions/runtimes) SQLite dosyasını kalıcı olarak saklamaz.

**Prova** için canlı veritabanına dokunmadan yerelde PowerShell ile `$env:DEV_BASE_PATH='/tombala'; $env:PORT='4877'; $env:DB_PATH=':memory:'; node server.js` çalıştırın. Bu deneme `http://127.0.0.1:4877/tombala` adresinden açılır ve kapatılınca veriler silinir. Ayrı bir terminal kullanın. Demo modunu dışarıya açmayın.

Yayın sonrası `/tombala/health` yanıtını, QR kodunu ve e-posta ile girişi kontrol edin. İki ayrı ağdan katılın. Özellikle `/tombala/api/live` yanıtının bekletilmediğini ve 12 saniyelik bağlantı sinyallerinin ulaştığını en az birkaç dakika izleyin. Oyun oturum çerezi `/tombala` yoluna bağlıdır. `/tombala/api/` yanıtları önbelleğe alınmamalıdır.

## Veri ve bakım

- Veritabanı yolu `DB_PATH` ile değişebilir. Varsayılan yerel dosya `data/deneme.sqlite`, üretim dosyası `data/tombala.sqlite`. Eski `veri.json` dosyası okunmaz veya değiştirilmez. Bu sürüm yeni bir masayla başlar.
- Kartlar ve tur tek SQLite işleminde güncellenir. Yazma başarısız olursa yeni durum yayınlanmaz. Bozuk veriyle açılış durur. Yedek için SQLite uyumlu yedekleme kullanın veya uygulamayı durdurup veri dizinini tüm dosyalarıyla kopyalayın. Arızada veriyi koruyup son sağlam kopyayı geri yükleyin.
- Kullanıcı e-postası oturum tablosunda tutulur. Oturum sekiz saat sonra sona erer. Çıkışta ilgili oturum silinir. Oyuncu listesi ve raporlar görünen adları kullanır. Kurumsal paylaşımdan önce veri saklama ve ödül teslimi süreçlerini belirleyin.
- BGTS logosu proje paketinden, renk ve tipografi tercihleri [BGTS kurumsal sitesinden](https://bgts.com/tr/) alınmıştır. Yazı tipleri ve Three.js yerel sunucudan yüklenir. Lisanslar public/licenses.txt içindedir.

## Geliştirme ve test

`npm ci` sonrasında aşağıdaki komutlar kullanılabilir.

| Komut | Kapsam |
|---|---|
| `npm test` | Kart, kurallar, kayıt, yetki ve kod doğrulama. Üretim e-postası sahte taşıyıcıyla sınanır. |
| `npm run test:browser` | Chrome üzerinde iki oyuncu ve moderatör, WebGL yedeği, tur ve geçmiş |
| `npm run test:scene` | Chrome ile gerçek WebGL sahnesi ve mobil yerleşim. Görseller sistemin geçici dizinine yazılır. |
| `npm run test:voice` | Türkçe ses destekli Chrome üzerinde üç sayı, yorum, çinkolar, tombala, isim okuma ve ses tercihi |
| `npm run test:scale` | Yerel sunucuda 500 yapay oturum, bir çekiliş ve oyuncu işaretlerinin yayını |

Oyun mantığı game.js, SQLite işlemleri store.js, giriş auth.js, HTTP ve canlı yayın server.js, tarayıcı ve Three.js public klasöründedir. Karakter modeli ve animasyonları public/host.js dosyasındadır. Makinenin WebGL yedeğini yeniden oluşturmak için `node test/preview.cjs --update`, ikon seçimini yenilemek için `node icons.cjs` kullanın.
