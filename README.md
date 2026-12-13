# Vadesi — Fatura & abonelik takibi

İnsanların en sık yaşadığı sorunlardan biri için tasarlandı: **son ödeme tarihini kaçırmak.**
Elektrik, su, doğalgaz, internet, telefon, kira ve dijital abonelikler tek ekranda toplanır;
Vadesi her fatura için gün gün geri sayım tutar.

## Canlı demo

- Tanıtım sayfası: https://yassish.github.io/vadesi/
- Fatura paneli: https://yassish.github.io/vadesi/panel.html

Site iki parçadan oluşur:

- `index.html` — ürün tanıtım sayfası (hero, sorun/çözüm, özellikler, nasıl çalışır, gizlilik, SSS, CTA).
- `panel.html` — gerçekten çalışan fatura paneli (ekle, düzenle, ödendi işaretle, filtrele, sil).

## Çalıştırma

Kurulum ya da derleme adımı yok.

1. `index.html` dosyasına çift tıkla, tarayıcıda açılır.
2. "Panele git" / "Ücretsiz başla" butonları `panel.html` sayfasına götürür.
3. Panel ilk açılışta boştur; **"Örnek verilerle dene"** ile 7 örnek fatura yükleyebilirsin.

İstersen yerel bir sunucuyla da açabilirsin:

```bash
# Python varsa
python -m http.server 8000
# veya Node varsa
npx serve .
```

Sonra `http://localhost:8000` adresine git.

## Özellikler

- **Tek ekran:** kategori renkleriyle ayrılmış fatura listesi.
- **Geri sayım:** "Yarın son gün", "3 gün kaldı", "2 gün gecikti" gibi net durum etiketleri.
- **Otomatik tekrar:** aylık/yıllık faturalarda "Ödendi" deyince sonraki dönem kendiliğinden oluşur.
- **Özet:** bekleyen toplam, 7 gün içinde ödenecekler, gecikenler ve bu ay ödenenler.
- **Arama + filtre:** ada/kategoriye göre ara; kategori, durum ve sıralama filtreleri.
- **Geri al:** silinen fatura ve "ödendi" işlemi bildirimdeki "Geri al" ile döndürülebilir.
- **Tema:** koyu (varsayılan) ve açık tema; seçim tarayıcıda hatırlanır.
- **Mobil uyumlu:** 360 px'ten masaüstüne kadar akıcı yerleşim, dokunma için uygun hedefler.
- **Erişilebilirlik:** klavye odağı, `aria` etiketleri, `prefers-reduced-motion` desteği.

## Veri ve gizlilik

- Hesap, üyelik, e-posta veya sunucu **yoktur**.
- Kayıtlar yalnızca tarayıcının `localStorage` alanında (`vadesi.bills.v1`) tutulur.
- Tarayıcı verileri temizlenirse kayıtlar da silinir.
- Depolama kapalıysa panel oturum boyunca bellekte çalışır ve kullanıcıyı uyarır.

## Dosya yapısı

```
vadesi/
├── index.html          # tanıtım sayfası
├── panel.html          # fatura paneli
├── README.md
└── assets/
    ├── styles.css      # tasarım sistemi + tüm sayfa stilleri
    ├── main.js         # tema, mobil menü, scroll animasyonları, SSS
    ├── panel.js        # fatura mantığı, depolama, formlar, bildirimler
    └── favicon.svg
```

## Notlar

- Fatura ödemesi yapılmaz; Vadesi bir takip aracıdır.
- Veriler cihaza özeldir; telefon ve bilgisayar arasında senkronizasyon yoktur.
- Yazı tipleri Google Fonts'tan gelir; internet yoksa sistem yazı tiplerine düşer.

---

Tasarım ve geliştirme: Vadesi · 2026
