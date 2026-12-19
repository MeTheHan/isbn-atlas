export type Language = 'tr' | 'en';

export interface Translations {
  brandName: string;
  brandTagline: string;
  navLookup: string;
  navScanner: string;
  navHistory: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  searchButton: string;
  searching: string;
  openCameraBtn: string;
  trySamples: string;
  invalidIsbnTitle: string;
  invalidIsbnDesc: string;
  notFoundTitle: string;
  notFoundDesc: string;
  anatomyOnlyNote: string;
  // Scanner
  scannerTitle: string;
  scannerSubtitle: string;
  startCamera: string;
  stopCamera: string;
  switchCamera: string;
  torchOn: string;
  torchOff: string;
  soundOn: string;
  soundOff: string;
  uploadImage: string;
  uploadingImage: string;
  scannerIdleHint: string;
  scannerAimHint: string;
  scannerLocking: string;
  scannerLocked: string;
  scannerNonIsbn: string;
  scannerNoBarcodeInImage: string;
  scannerPermissionDenied: string;
  scannerNoCamera: string;
  scannerErrorGeneric: string;
  engineNative: string;
  engineZxing: string;
  scannerHintDark: string;
  scannerHintBlurry: string;
  scannerHintTapFocus: string;
  nativeCamera: string;
  hiresCapture: string;
  hiresCapturing: string;
  autoZoomOn: string;
  autoZoomOff: string;
  sharpnessLabel: string;
  resolutionLabel: string;
  scannerEngineFail: string;
  zoomLabel: string;
  cameraLabel: string;
  // Book details
  editionSectionTitle: string;
  editionLabel: string;
  editionUnknown: string;
  publisherLabel: string;
  publishDateLabel: string;
  pagesLabel: string;
  languageLabel: string;
  formatLabel: string;
  unknownValue: string;
  isbn13Label: string;
  isbn10Label: string;
  copySuccess: string;
  copyAction: string;
  descriptionTitle: string;
  subjectsTitle: string;
  sourcesLabel: string;
  externalLinksTitle: string;
  // ISBN Anatomy
  anatomyTitle: string;
  anatomySubtitle: string;
  segmentGs1: string;
  segmentGroup: string;
  segmentRegistrantPub: string;
  segmentCheck: string;
  validChecksum: string;
  invalidChecksum: string;
  gs1Bookland: string;
  checkDigitNote: string;
  // History
  historyTitle: string;
  historyEmpty: string;
  historyEmptyDesc: string;
  exportCsv: string;
  exportJson: string;
  clearHistory: string;
  scannedBadge: string;
  manualBadge: string;
  deleteItem: string;
  // Footer
  footerNote: string;
}

export const translations: Record<Language, Translations> = {
  tr: {
    brandName: 'ISBN Atlas',
    brandTagline: 'Basım & Barkod Çözümleyici',
    navLookup: 'ISBN Sorgula',
    navScanner: 'Kamera Tarayıcı',
    navHistory: 'Geçmiş',
    heroTitle: 'Kitap Basım ve ISBN Numarasını Anında Öğrenin',
    heroSubtitle:
      'ISBN-10 veya ISBN-13 numarasını yazın ya da gelişmiş kamera tarayıcısı ile kitabın arka kapağındaki barkodu okutarak basım, yayınevi ve künye bilgilerine ulaşın.',
    searchPlaceholder: 'ISBN girin (örn. 9789750719387 veya 978-0-14-044913-6)',
    searchButton: 'Sorgula',
    searching: 'Sorgulanıyor...',
    openCameraBtn: 'Kamerayla Tara',
    trySamples: 'Örnek ISBN ile dene:',
    invalidIsbnTitle: 'Geçersiz ISBN Numarası',
    invalidIsbnDesc:
      'Girdiğiniz numara 10 veya 13 haneli geçerli bir ISBN kontrol basamağına sahip değil. Lütfen rakamları kontrol edin.',
    notFoundTitle: 'Çevrimiçi Kataloglarda Kayıt Bulunamadı',
    notFoundDesc:
      'Bu ISBN numarası geçerli bir yapıya sahip ancak Google Books ve Open Library kataloglarında eşleşen bir kayıt bulunamadı.',
    anatomyOnlyNote:
      'Aşağıda bu ISBN numarasının geçerli ülke/dil grubu ve yapısal çözümlemesini görebilirsiniz.',
    scannerTitle: 'Gelişmiş Optik ISBN Tarayıcı',
    scannerSubtitle:
      'Çoklu kare doğrulama ve anlık kontrol basamağı filtresi ile yalnızca geçerli kitap barkodlarını yüksek hassasiyetle yakalar.',
    startCamera: 'Kamerayı Başlat',
    stopCamera: 'Kamerayı Durdur',
    switchCamera: 'Kamera Değiştir',
    torchOn: 'Flaş Açık',
    torchOff: 'Flaş Kapalı',
    soundOn: 'Ses Açık',
    soundOff: 'Ses Kapalı',
    uploadImage: 'Fotoğraftan Tara',
    uploadingImage: 'Görsel taranıyor...',
    scannerIdleHint: 'Barkod taramak için kamerayı başlatın veya barkod fotoğrafı yükleyin.',
    scannerAimHint: 'Kitabın arka kapağındaki barkodu çerçeve içine hizalayın',
    scannerLocking: 'Barkod doğrulanıyor...',
    scannerLocked: 'ISBN başarıyla okundu!',
    scannerNonIsbn: 'Kitap dışı barkod algılandı ({code}). Lütfen 978 veya 979 ile başlayan ISBN barkodunu okutun.',
    scannerNoBarcodeInImage: 'Yüklenen görselde geçerli bir ISBN barkodu bulunamadı. Daha net ve aydınlık bir fotoğraf deneyin.',
    scannerPermissionDenied: 'Kamera izni reddedildi. Tarayıcı ayarlarından kamera erişimine izin verin veya fotoğraf yükleyin.',
    scannerNoCamera: 'Bu cihazda kullanılabilir bir kamera bulunamadı. Fotoğraftan tarama özelliğini kullanabilirsiniz.',
    scannerErrorGeneric: 'Kamera başlatılırken bir hata oluştu. Lütfen tekrar deneyin.',
    engineNative: 'BarcodeDetector + ZXing-C++ (WASM)',
    engineZxing: 'ZXing-C++ (WASM)',
    scannerHintDark: 'Ortam karanlık: flaşı açın veya daha aydınlık bir yere geçin',
    scannerHintBlurry: 'Görüntü bulanık: barkoda dokunarak odaklayın veya biraz uzaklaşın',
    scannerHintTapFocus: 'Netleştirmek için ekrana dokunun',
    nativeCamera: 'Telefon Kamerasıyla Çek',
    hiresCapture: 'Yüksek Çözünürlüklü Çek',
    hiresCapturing: 'Çekiliyor...',
    autoZoomOn: 'Oto Zoom Açık',
    autoZoomOff: 'Oto Zoom Kapalı',
    sharpnessLabel: 'Netlik',
    resolutionLabel: 'Çözünürlük',
    scannerEngineFail: 'Barkod motoru yüklenemedi. Sayfayı yenileyip tekrar deneyin.',
    zoomLabel: 'Yakınlaştırma',
    cameraLabel: 'Kamera',
    editionSectionTitle: 'Basım ve Yayın Künyesi',
    editionLabel: 'Basım / Baskı',
    editionUnknown: 'Standart Basım (Kayıtta belirtilmemiş)',
    publisherLabel: 'Yayınevi',
    publishDateLabel: 'Yayın Tarihi',
    pagesLabel: 'Sayfa Sayısı',
    languageLabel: 'Yayın Dili',
    formatLabel: 'Format',
    unknownValue: 'Belirtilmemiş',
    isbn13Label: 'ISBN-13',
    isbn10Label: 'ISBN-10',
    copySuccess: 'Kopyalandı',
    copyAction: 'Kopyala',
    descriptionTitle: 'Kitap Özeti',
    subjectsTitle: 'Konular & Kategoriler',
    sourcesLabel: 'Veri Kaynakları',
    externalLinksTitle: 'Dış Kataloglarda Doğrula',
    anatomyTitle: 'ISBN Yapısal Çözümlemesi',
    anatomySubtitle: 'Uluslararası ISBN standardına göre basım ve bölge kodu ayrımı',
    segmentGs1: 'GS1 Ön Eki',
    segmentGroup: 'Ülke / Dil Grubu',
    segmentRegistrantPub: 'Yayıncı & Basım Kodu',
    segmentCheck: 'Kontrol Basamağı',
    validChecksum: 'Geçerli Kontrol Basamağı',
    invalidChecksum: 'Hatalı Kontrol Basamağı',
    gs1Bookland: 'Uluslararası Kitap Endüstrisi (Bookland)',
    checkDigitNote: 'Mod-10 matematiksel doğrulama hanesi',
    historyTitle: 'Son Sorgulamalar & Taramalar',
    historyEmpty: 'Henüz sorgulama geçmişiniz yok',
    historyEmptyDesc: 'Sorguladığınız veya kamerayla taradığınız kitaplar burada otomatik olarak saklanır.',
    exportCsv: 'CSV İndir',
    exportJson: 'JSON İndir',
    clearHistory: 'Geçmişi Temizle',
    scannedBadge: 'Kamera',
    manualBadge: 'Manuel',
    deleteItem: 'Sil',
    footerNote: 'ISBN-10 / ISBN-13 doğrulama, kamera barkod tarama ve çoklu katalog sorgulama aracı.',
  },
  en: {
    brandName: 'ISBN Atlas',
    brandTagline: 'Edition & Barcode Inspector',
    navLookup: 'ISBN Lookup',
    navScanner: 'Camera Scanner',
    navHistory: 'History',
    heroTitle: 'Inspect Book Editions & ISBN Numbers Instantly',
    heroSubtitle:
      'Enter an ISBN-10 or ISBN-13 number, or use the precision optical camera scanner on the back cover barcode to retrieve edition, publisher, and bibliographic records.',
    searchPlaceholder: 'Enter ISBN (e.g. 9780140449136 or 978-975-07-1938-7)',
    searchButton: 'Lookup',
    searching: 'Searching...',
    openCameraBtn: 'Scan with Camera',
    trySamples: 'Try a sample ISBN:',
    invalidIsbnTitle: 'Invalid ISBN Number',
    invalidIsbnDesc:
      'The entered number does not have a valid 10-digit or 13-digit ISBN checksum. Please verify the digits.',
    notFoundTitle: 'No Online Catalog Match Found',
    notFoundDesc:
      'This ISBN has a mathematically valid structure, but no matching bibliographic record was found in Google Books or Open Library.',
    anatomyOnlyNote:
      'Below is the decoded country/language registration group and structural breakdown of this ISBN.',
    scannerTitle: 'Precision Optical ISBN Scanner',
    scannerSubtitle:
      'Uses multi-frame consensus filtering and real-time checksum verification to lock exclusively onto valid book barcodes.',
    startCamera: 'Start Camera',
    stopCamera: 'Stop Camera',
    switchCamera: 'Switch Camera',
    torchOn: 'Flash On',
    torchOff: 'Flash Off',
    soundOn: 'Beep On',
    soundOff: 'Beep Off',
    uploadImage: 'Scan from Photo',
    uploadingImage: 'Scanning image...',
    scannerIdleHint: 'Start the camera to scan a barcode or upload a photo of a book barcode.',
    scannerAimHint: 'Align the book back-cover barcode inside the optical frame',
    scannerLocking: 'Verifying barcode...',
    scannerLocked: 'ISBN captured!',
    scannerNonIsbn: 'Non-book barcode detected ({code}). Please scan an ISBN barcode starting with 978 or 979.',
    scannerNoBarcodeInImage: 'No valid ISBN barcode found in the uploaded image. Try a sharper, well-lit photo.',
    scannerPermissionDenied: 'Camera access was denied. Enable camera permission in browser settings or upload a photo.',
    scannerNoCamera: 'No camera device found on this machine. You can still scan barcodes from uploaded photos.',
    scannerErrorGeneric: 'Unable to start the camera. Please check permissions and try again.',
    engineNative: 'BarcodeDetector + ZXing-C++ (WASM)',
    engineZxing: 'ZXing-C++ (WASM)',
    scannerHintDark: 'Too dark: turn on the flash or move to a brighter spot',
    scannerHintBlurry: 'Image is soft: tap the barcode to focus or move back slightly',
    scannerHintTapFocus: 'Tap the screen to refocus',
    nativeCamera: 'Capture with Phone Camera',
    hiresCapture: 'Hi-Res Capture',
    hiresCapturing: 'Capturing...',
    autoZoomOn: 'Auto Zoom On',
    autoZoomOff: 'Auto Zoom Off',
    sharpnessLabel: 'Sharpness',
    resolutionLabel: 'Resolution',
    scannerEngineFail: 'The barcode engine failed to load. Reload the page and try again.',
    zoomLabel: 'Zoom',
    cameraLabel: 'Camera',
    editionSectionTitle: 'Edition & Publication Record',
    editionLabel: 'Edition / Printing',
    editionUnknown: 'Standard Edition (Not specified in catalog)',
    publisherLabel: 'Publisher',
    publishDateLabel: 'Publish Date',
    pagesLabel: 'Pages',
    languageLabel: 'Language',
    formatLabel: 'Format',
    unknownValue: 'Not specified',
    isbn13Label: 'ISBN-13',
    isbn10Label: 'ISBN-10',
    copySuccess: 'Copied',
    copyAction: 'Copy',
    descriptionTitle: 'Synopsis',
    subjectsTitle: 'Subjects & Categories',
    sourcesLabel: 'Data Sources',
    externalLinksTitle: 'Verify in External Catalogs',
    anatomyTitle: 'ISBN Structural Anatomy',
    anatomySubtitle: 'International ISBN agency prefix, region, and edition breakdown',
    segmentGs1: 'GS1 Prefix',
    segmentGroup: 'Registration Group',
    segmentRegistrantPub: 'Publisher & Edition Element',
    segmentCheck: 'Check Digit',
    validChecksum: 'Valid Checksum',
    invalidChecksum: 'Invalid Checksum',
    gs1Bookland: 'International Bookland Prefix',
    checkDigitNote: 'Mod-10 mathematical verification digit',
    historyTitle: 'Recent Lookups & Scans',
    historyEmpty: 'No lookup history yet',
    historyEmptyDesc: 'Books you search or scan with the camera are automatically saved here.',
    exportCsv: 'Export CSV',
    exportJson: 'Export JSON',
    clearHistory: 'Clear History',
    scannedBadge: 'Camera',
    manualBadge: 'Manual',
    deleteItem: 'Delete',
    footerNote: 'ISBN-10 / ISBN-13 validator, optical camera barcode scanner, and multi-catalog lookup tool.',
  },
};
