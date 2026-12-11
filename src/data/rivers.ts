import type { BasinId, River } from '../types/geography';

export const BASIN_META: Record<
  BasinId,
  {
    id: BasinId;
    label: string;
    shortLabel: string;
    description: string;
    colorHex: string;
  }
> = {
  karadeniz: {
    id: 'karadeniz',
    label: 'Karadeniz Havzası',
    shortLabel: 'Karadeniz',
    description:
      'Kuzey Anadolu Dağları’nı yararak Karadeniz’e dökülen en uzun ve en hızlı akarsular.',
    colorHex: '#0284C7',
  },
  ege: {
    id: 'ege',
    label: 'Ege Denizi Havzası',
    shortLabel: 'Ege',
    description:
      'Graben ovalarında menderesler çizerek Ege Denizi’ne ulaşan düşük eğimli akarsular.',
    colorHex: '#0D9488',
  },
  akdeniz: {
    id: 'akdeniz',
    label: 'Akdeniz Havzası',
    shortLabel: 'Akdeniz',
    description:
      'Toroslar’dan doğan, karstik kaynaklarla beslenen ve geniş deltalar oluşturan akarsular.',
    colorHex: '#2563EB',
  },
  marmara: {
    id: 'marmara',
    label: 'Marmara Havzası',
    shortLabel: 'Marmara',
    description:
      'Güney Marmara sularını toplayarak Marmara Denizi’ne boşaltan kısa boylu akarsu ağı.',
    colorHex: '#4F46E5',
  },
  basra: {
    id: 'basra',
    label: 'Basra Körfezi Havzası',
    shortLabel: 'Basra',
    description:
      'Doğu Anadolu’dan doğup Suriye ve Irak üzerinden Basra Körfezi’ne ulaşan sınır aşan büyük nehirler.',
    colorHex: '#D97706',
  },
  hazar: {
    id: 'hazar',
    label: 'Hazar Denizi Kapalı Havzası',
    shortLabel: 'Hazar',
    description:
      'Kuzeydoğu Anadolu’dan doğarak açık denize ulaşamayan Hazar Denizi’ne dökülen kapalı havza akarsuları.',
    colorHex: '#059669',
  },
};

export const RIVERS: River[] = [
  {
    id: 'meric',
    pinNumber: 1,
    name: 'Meriç',
    basin: 'ege',
    basinLabel: 'Ege',
    lengthKm: 490,
    source: 'Rila Dağları (Bulgaristan)',
    mouth: 'Ege Denizi (Enez)',
    regime: 'Düzensiz',
    delta: 'Meriç Deltası',
    dams: ['Sultanköy (Sulama)'],
    isTransboundary: true,
    regionSummary:
      'Yunanistan ile doğal kara sınırımızı oluşturur; pirinç (çeltik) tarımında kilit rol oynar.',
    examNote:
      'Yurt dışından doğup Türkiye topraklarından Ege Denizi’ne dökülen iki büyük akarsudan biridir (diğeri Asi).',
  },
  {
    id: 'ergene',
    pinNumber: 2,
    name: 'Ergene',
    basin: 'ege',
    basinLabel: 'Ege',
    lengthKm: 281,
    source: 'Yıldız (Istranca) Dağları',
    mouth: 'Meriç Nehri (Ege Denizi)',
    regime: 'Düzensiz',
    dams: ['Süloğlu', 'Kayalıköy'],
    isTransboundary: false,
    regionSummary:
      'Trakya iç kesimini sulayan, yoğun sanayi ve tarım havzasından geçen Meriç’in en büyük koludur.',
    examNote:
      'Marmara Bölgesi’nde akmasına rağmen Meriç’e katıldığı için Ege Denizi Havzası’na dahildir.',
  },
  {
    id: 'susurluk',
    pinNumber: 3,
    name: 'Susurluk',
    basin: 'marmara',
    basinLabel: 'Marmara',
    lengthKm: 321,
    source: 'Murat Dağı (Kütahya / Balıkesir)',
    mouth: 'Marmara Denizi (Karacabey)',
    regime: 'Düzensiz',
    dams: ['Çaygören', 'İkizcetepeler', 'Manyas'],
    isTransboundary: false,
    regionSummary:
      'Simav, Nilüfer, Mustafakemalpaşa ve Orhaneli çaylarını toplayarak Marmara Denizi’ne dökülür.',
    examNote:
      'Marmara Denizi Havzası’nın en büyük ve sınavlarda en sık sorulan akarsuyudur.',
  },
  {
    id: 'bakircay',
    pinNumber: 4,
    name: 'Bakırçay',
    basin: 'ege',
    basinLabel: 'Ege',
    lengthKm: 129,
    source: 'Ömer Dağı (Balıkesir / Manisa)',
    mouth: 'Ege Denizi (Çandarlı Körfezi)',
    regime: 'Düzensiz',
    dams: ['Yortanlı', 'Sevişler'],
    isTransboundary: false,
    regionSummary:
      'Kuzey Ege’deki Bakırçay graben ovasını sulayarak Dikili-Çandarlı arasına dökülür.',
    examNote:
      'Ege’nin kuzeyden güneye doğru ilk büyük graben akarsuyudur (Bakırçay - Gediz - Küçük Menderes - Büyük Menderes).',
  },
  {
    id: 'gediz',
    pinNumber: 5,
    name: 'Gediz',
    basin: 'ege',
    basinLabel: 'Ege',
    lengthKm: 401,
    source: 'Murat Dağı (Kütahya)',
    mouth: 'Ege Denizi (İzmir Körfezi Kuzeyi)',
    regime: 'Düzensiz',
    delta: 'Menemen (Gediz) Deltası',
    dams: ['Demirköprü', 'Gördes'],
    isTransboundary: false,
    regionSummary:
      'Manisa ve İzmir ovalarını besler; İzmir Körfezi’nin dolmasını önlemek için yatağı 1886’da değiştirilmiştir.',
    examNote:
      'Menemen Deltası’nı oluşturur ve üzerinde Demirköprü Barajı yer alır.',
  },
  {
    id: 'kucuk-menderes',
    pinNumber: 6,
    name: 'Küçük Menderes',
    basin: 'ege',
    basinLabel: 'Ege',
    lengthKm: 114,
    source: 'Bozdağlar (Kiraz / İzmir)',
    mouth: 'Ege Denizi (Selçuk)',
    regime: 'Düzensiz',
    delta: 'Selçuk (Efes) Deltası',
    dams: ['Beydağ'],
    isTransboundary: false,
    regionSummary:
      'Bozdağlar ile Aydın Dağları arasındaki verimli çöküntü ovasında akar.',
    examNote:
      'Taşıdığı alüvyonlarla antik Efes limanının kara içinde kalmasına yol açmıştır.',
  },
  {
    id: 'buyuk-menderes',
    pinNumber: 7,
    name: 'Büyük Menderes',
    basin: 'ege',
    basinLabel: 'Ege',
    lengthKm: 548,
    source: 'Dinar (Afyonkarahisar)',
    mouth: 'Ege Denizi (Didim / Söke)',
    regime: 'Düzensiz',
    delta: 'Balat Deltası',
    dams: ['Adıgüzel', 'Kemer', 'Çine Adnan Menderes'],
    isTransboundary: false,
    regionSummary:
      'Dünya coğrafya literatürüne "menderes" (meander) kavramını kazandıran Ege’nin en uzun akarsuyudur.',
    examNote:
      'Antik Milet limanını doldurarak Balat Deltası’nı oluşturmuştur; eğimi az, büklümleri fazladır.',
  },
  {
    id: 'dalaman',
    pinNumber: 8,
    name: 'Dalaman',
    basin: 'akdeniz',
    basinLabel: 'Akdeniz',
    lengthKm: 229,
    source: 'Kocaş Dağı (Denizli / Burdur)',
    mouth: 'Akdeniz (Ortaca / Muğla)',
    regime: 'Düzensiz',
    dams: ['Akköprü'],
    isTransboundary: false,
    regionSummary:
      'Ege ile Akdeniz iklim geçiş kuşağında derin kanyonlardan akar; rafting turizmiyle ünlüdür.',
    examNote:
      'Ege Bölgesi sınırlarında yer almasına rağmen Akdeniz’e döküldüğü için Akdeniz Havzası’ndadır.',
  },
  {
    id: 'aksu',
    pinNumber: 9,
    name: 'Aksu',
    basin: 'akdeniz',
    basinLabel: 'Akdeniz',
    lengthKm: 145,
    source: 'Isparta / Davraz Dağları',
    mouth: 'Akdeniz (Antalya Körfezi)',
    regime: 'Düzensiz',
    dams: ['Karacaören I-II'],
    isTransboundary: false,
    regionSummary:
      'Karstik yeraltı kaynakları ve Kovada sularıyla beslenerek Antalya Ovası’ndan Akdeniz’e ulaşır.',
    examNote:
      'Antalya kıyılarında karstik arazi nedeniyle büyük delta oluşturamayan akarsulardan biridir.',
  },
  {
    id: 'goksu',
    pinNumber: 10,
    name: 'Göksu',
    basin: 'akdeniz',
    basinLabel: 'Akdeniz',
    lengthKm: 260,
    source: 'Geyik Dağları (Orta Toroslar)',
    mouth: 'Akdeniz (Silifke)',
    regime: 'Düzensiz',
    delta: 'Silifke Deltası',
    dams: ['Gezende', 'Ermenek'],
    isTransboundary: false,
    regionSummary:
      'Taşeli Platosu’nu derin vadilerle yararak Silifke Ovası’nı ve göçmen kuşların uğrak yeri Göksu Deltası’nı oluşturur.',
    examNote:
      'Mavi Tünel Projesi (KOP) ile sularının bir kısmı Konya Ovası’na sulama amacıyla aktarılmaktadır.',
  },
  {
    id: 'seyhan',
    pinNumber: 11,
    name: 'Seyhan',
    basin: 'akdeniz',
    basinLabel: 'Akdeniz',
    lengthKm: 560,
    source: 'Tahtalı Dağları (Kayseri / Sivas)',
    mouth: 'Akdeniz (Çukurova)',
    regime: 'Düzensiz',
    delta: 'Çukurova Deltası',
    dams: ['Seyhan', 'Çatalan', 'Yedigöze'],
    isTransboundary: false,
    regionSummary:
      'Zamantı ve Göksu kollarının birleşmesiyle oluşur; Adana merkezinden geçerek Akdeniz’e ulaşır.',
    examNote:
      'Ceyhan ile birlikte Türkiye’nin en büyük delta ovası olan Çukurova’yı oluşturur.',
  },
  {
    id: 'ceyhan',
    pinNumber: 12,
    name: 'Ceyhan',
    basin: 'akdeniz',
    basinLabel: 'Akdeniz',
    lengthKm: 509,
    source: 'Elbistan (Kahramanmaraş)',
    mouth: 'Akdeniz (İskenderun Körfezi)',
    regime: 'Düzensiz',
    delta: 'Çukurova Deltası',
    dams: ['Aslantaş', 'Menzelet', 'Berke', 'Sır'],
    isTransboundary: false,
    regionSummary:
      'Nurhak ve Binboğa Dağları’ndan doğup Kahramanmaraş ve Osmaniye üzerinden Çukurova’nın doğusunu sular.',
    examNote:
      'Üzerinde Menzelet, Sır, Berke ve Aslantaş barajları bulunur; Çukurova’nın doğu kolunu oluşturur.',
  },
  {
    id: 'kizilirmak',
    pinNumber: 13,
    name: 'Kızılırmak',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 1355,
    source: 'Kızıldağ (İmranlı / Sivas)',
    mouth: 'Karadeniz (Bafra / Samsun)',
    regime: 'Karma',
    delta: 'Bafra Deltası',
    dams: ['Hirfanlı', 'Kesikköprü', 'Kapulukaya', 'Altınkaya', 'Derbent'],
    isTransboundary: false,
    regionSummary:
      'Sivas’tan doğup İç Anadolu’da dev bir yay çizerek Samsun’da Bafra Deltası’ndan Karadeniz’e dökülür.',
    examNote:
      'Sınırlarımız içinde doğup yine sınırlarımız içinde denize dökülen EN UZUN akarsuyumuzdur (1.355 km).',
  },
  {
    id: 'asi',
    pinNumber: 14,
    name: 'Asi',
    basin: 'akdeniz',
    basinLabel: 'Akdeniz',
    lengthKm: 571,
    source: 'Lübnan Dağları (Bekaa Vadisi)',
    mouth: 'Akdeniz (Samandağ / Hatay)',
    regime: 'Düzensiz',
    delta: 'Samandağ (Asi) Deltası',
    dams: ['Reyhanlı (Havza Sulama)'],
    isTransboundary: true,
    regionSummary:
      'Lübnan ve Suriye’den geçerek Türkiye’ye güneyden girer; Antakya’yı geçip Samandağ’dan Akdeniz’e dökülür.',
    examNote:
      'Güneyden kuzeye doğru aktığı için "Asi" adını almıştır; Türkiye dışından doğup ülkemizden denize dökülür.',
  },
  {
    id: 'sakarya',
    pinNumber: 15,
    name: 'Sakarya',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 824,
    source: 'Çifteler / Sakaryabaşı (Eskişehir)',
    mouth: 'Karadeniz (Karasu / Sakarya)',
    regime: 'Karma',
    dams: ['Sarıyar', 'Gökçekaya', 'Yenice'],
    isTransboundary: false,
    regionSummary:
      'İç Anadolu, Ege, Karadeniz ve Marmara olmak üzere dört coğrafi bölgeden geçen tek büyük nehrimizdir.',
    examNote:
      'Türkiye’nin en uzun üçüncü nehridir; farklı iklim bölgelerinden geçtiği için karma rejimlidir.',
  },
  {
    id: 'porsuk',
    pinNumber: 16,
    name: 'Porsuk',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 448,
    source: 'Murat Dağı (Kütahya)',
    mouth: 'Sakarya Nehri (Polatlı / Karadeniz)',
    regime: 'Düzensiz',
    dams: ['Porsuk'],
    isTransboundary: false,
    regionSummary:
      'Kütahya ve Eskişehir kent merkezinden geçerek Sakarya Nehri’ne katılan en uzun koldur.',
    examNote:
      'Eskişehir içindeki bölümü küçük tekne ulaşımına uygundur; Sakarya’nın en önemli koludur.',
  },
  {
    id: 'filyos',
    pinNumber: 17,
    name: 'Filyos',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 228,
    source: 'Köroğlu ve Ilgaz Dağları (Bolu / Karabük)',
    mouth: 'Karadeniz (Çaycuma / Zonguldak)',
    regime: 'Düzenli',
    dams: ['Köprübaşı'],
    isTransboundary: false,
    regionSummary:
      'Yenice Irmağı olarak da bilinir; Batı Karadeniz’in zengin ormanlık vadilerini geçerek Karadeniz’e dökülür.',
    examNote:
      'Batı Karadeniz’de yıl boyu yağış aldığı için düzenli rejime yakın özellik gösterir.',
  },
  {
    id: 'bartin',
    pinNumber: 18,
    name: 'Bartın',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 107,
    source: 'Küre Dağları (Kastamonu / Bartın)',
    mouth: 'Karadeniz (Boğaz / Bartın)',
    regime: 'Düzenli',
    dams: ['Kirazlıköprü'],
    isTransboundary: false,
    regionSummary:
      'Denize döküldüğü ağız kesiminde eğim son derece düşük ve yatak derindir.',
    examNote:
      'Türkiye’de ağız kısmında (son ~12 km) küçük tonajlı gemilerle ulaşım yapılabilen TEK akarsudur!',
    isNavigable: true,
  },
  {
    id: 'delicay',
    pinNumber: 19,
    name: 'Deliçay',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 426,
    source: 'Yozgat / Akdağmadeni Yaylaları',
    mouth: 'Kızılırmak (Karadeniz Havzası)',
    regime: 'Düzensiz',
    dams: ['Gelingüllü'],
    isTransboundary: false,
    regionSummary:
      'İç Anadolu’nun orta kesimindeki Yozgat ve Kırıkkale sularını toplayarak Kızılırmak’a katılan ana koldur (Delice Çayı).',
    examNote:
      'Kızılırmak yayının iç kısmında yer alır; karasal iklim nedeniyle yazın debisi çok düşer.',
  },
  {
    id: 'yesilirmak',
    pinNumber: 20,
    name: 'Yeşilırmak',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 519,
    source: 'Köse Dağı (Sivas)',
    mouth: 'Karadeniz (Çarşamba / Samsun)',
    regime: 'Karma',
    delta: 'Çarşamba Deltası',
    dams: ['Almus', 'Hasan Uğurlu', 'Suat Uğurlu', 'Kılıçkaya'],
    isTransboundary: false,
    regionSummary:
      'Tokat ve Amasya vadilerinden akıp Kelkit Çayı ile birleşerek verimli Çarşamba Deltası’nı oluşturur.',
    examNote:
      'Çarşamba Deltası’nı oluşturur; Hasan Uğurlu ve Suat Uğurlu barajları bu nehir üzerindedir.',
  },
  {
    id: 'kelkit',
    pinNumber: 21,
    name: 'Kelkit',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 320,
    source: 'Otlukbeli Dağları (Gümüşhane / Erzincan)',
    mouth: 'Yeşilırmak (Erbaa / Karadeniz)',
    regime: 'Karma',
    dams: ['Kılıçkaya', 'Çamlıgöze'],
    isTransboundary: false,
    regionSummary:
      'Kuzey Anadolu Fay Hattı boyunca doğudan batıya uzanan uzun tektonik olukta akar.',
    examNote:
      'Yeşilırmak’ın en uzun koludur; Kuzey Anadolu Fay Zonu’nun (KAF) izini takip eder.',
  },
  {
    id: 'harsit',
    pinNumber: 22,
    name: 'Harşit',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 143,
    source: 'Vavuk Dağı (Gümüşhane)',
    mouth: 'Karadeniz (Tirebolu / Giresun)',
    regime: 'Düzenli',
    dams: ['Torul', 'Kürtün'],
    isTransboundary: false,
    regionSummary:
      'Doğu Karadeniz’in dik yamaçlarından hızlı akarak Tirebolu’dan Karadeniz’e ulaşır.',
    examNote:
      'Yüksek eğim nedeniyle hidroelektrik enerji potansiyeli yüksektir (Torul ve Kürtün barajları).',
  },
  {
    id: 'coruh',
    pinNumber: 23,
    name: 'Çoruh',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 431,
    source: 'Mescit Dağları (Erzurum / Bayburt)',
    mouth: 'Karadeniz (Batum / Gürcistan)',
    regime: 'Karma',
    dams: ['Yusufeli', 'Deriner', 'Borçka', 'Muratlı', 'Artvin'],
    isTransboundary: true,
    regionSummary:
      'Derin kanyonlardan geçerek Gürcistan’a girer ve Batum’dan Karadeniz’e dökülür; dünyanın en hızlı akan nehirlerindendir.',
    examNote:
      'Türkiye’nin en yüksek barajları olan Yusufeli ve Deriner Barajları Çoruh üzerindedir; akış hızı en yüksek nehrimizdir.',
  },
  {
    id: 'kura',
    pinNumber: 24,
    name: 'Kura',
    basin: 'hazar',
    basinLabel: 'Hazar',
    lengthKm: 1364,
    source: 'Allahuekber Dağları (Ardahan)',
    mouth: 'Hazar Denizi (Azerbaycan)',
    regime: 'Düzensiz',
    dams: ['Köroğlu (Planlanan)'],
    isTransboundary: true,
    regionSummary:
      'Ardahan Platosu’ndan doğup Gürcistan ve Azerbaycan üzerinden Hazar Denizi’ne ulaşır (189 km’si Türkiye’de).',
    examNote:
      'Aras ile birlikte Hazar Kapalı Havzası’na dökülür; kar erimeleriyle ilkbahar-yaz başında kabarır.',
  },
  {
    id: 'aras',
    pinNumber: 25,
    name: 'Aras',
    basin: 'hazar',
    basinLabel: 'Hazar',
    lengthKm: 1072,
    source: 'Bingöl Dağları (Erzurum)',
    mouth: 'Hazar Denizi (Kura ile birleşir)',
    regime: 'Düzensiz',
    dams: ['Arpaçay', 'Karakurt'],
    isTransboundary: true,
    regionSummary:
      'Erzurum, Kars ve Iğdır’dan geçerek Ermenistan ve Nahçıvan ile doğal sınır oluşturur (548 km’si Türkiye’de).',
    examNote:
      'Türkiye’den doğup ülke dışındaki bir kapalı havzaya (Hazar Denizi) dökülen önemli sınır aşan akarsudur.',
  },
  {
    id: 'karasu',
    pinNumber: 26,
    name: 'Karasu',
    basin: 'basra',
    basinLabel: 'Basra',
    lengthKm: 460,
    source: 'Dumlu Dağı (Erzurum)',
    mouth: 'Fırat Nehri (Keban Barajı)',
    regime: 'Düzensiz',
    dams: ['Tercan', 'Keban (Birleşim)'],
    isTransboundary: false,
    regionSummary:
      'Erzurum ve Erzincan ovalarını geçerek Keban yakınlarında Murat Nehri ile birleşip Fırat’ı oluşturur.',
    examNote:
      'Fırat Nehri’nin kuzeydeki iki ana kolundan biridir; kar erimesiyle beslendiği için debisi ilkbaharda zirve yapar.',
  },
  {
    id: 'murat',
    pinNumber: 27,
    name: 'Murat',
    basin: 'basra',
    basinLabel: 'Basra',
    lengthKm: 722,
    source: 'Aladağlar (Ağrı / Van Kuzeyi)',
    mouth: 'Fırat Nehri (Keban Barajı)',
    regime: 'Düzensiz',
    dams: ['Alpaslan I-II', 'Yukarı Kaleköy', 'Keban'],
    isTransboundary: false,
    regionSummary:
      'Ağrı, Muş, Bingöl ve Elazığ’dan geçerek Keban Baraj Gölü’nde Karasu ile birleşir.',
    examNote:
      'Fırat’ın en uzun koludur (722 km); Doğu Anadolu’nun en geniş drenaj alanlarından birini toplar.',
  },
  {
    id: 'firat',
    pinNumber: 28,
    name: 'Fırat',
    basin: 'basra',
    basinLabel: 'Basra',
    lengthKm: 2800,
    source: 'Karasu + Murat Birleşimi (Keban / Elazığ)',
    mouth: 'Basra Körfezi (Şattülarap / Irak)',
    regime: 'Karma',
    dams: ['Keban', 'Karakaya', 'Atatürk', 'Birecik', 'Karkamış'],
    isTransboundary: true,
    regionSummary:
      'Türkiye’nin en yüksek su hacmine (debisine) sahip nehridir (1.263 km’si Türkiye’de); GAP’ın can damarıdır.',
    examNote:
      'Üzerinde Türkiye’nin en büyük barajı Atatürk Barajı yer alır; hidroelektrik üretiminin lideridir.',
  },
  {
    id: 'dicle',
    pinNumber: 29,
    name: 'Dicle',
    basin: 'basra',
    basinLabel: 'Basra',
    lengthKm: 1900,
    source: 'Hazarbaba Dağı / Maden (Elazığ)',
    mouth: 'Basra Körfezi (Fırat ile birleşir)',
    regime: 'Düzensiz',
    dams: ['Kralkızı', 'Dicle', 'Batman', 'Ilısu (Veysel Eroğlu)'],
    isTransboundary: true,
    regionSummary:
      'Diyarbakır surlarının dibinden akarak Güneydoğu Anadolu’yu sular ve Cizre’den Irak’a geçer (523 km’si Türkiye’de).',
    examNote:
      'Ilısu Barajı Dicle üzerindedir; Irak’ta Fırat ile birleşerek Şattülarap adıyla Basra Körfezi’ne dökülür.',
  },
  {
    id: 'botan',
    pinNumber: 30,
    name: 'Uluçay',
    basin: 'basra',
    basinLabel: 'Basra',
    lengthKm: 250,
    source: 'Van / Şırnak Dağları (Gürpınar)',
    mouth: 'Dicle Nehri (Siirt / Basra)',
    regime: 'Düzensiz',
    dams: ['Alkumru', 'Kirazlık', 'Çetin'],
    isTransboundary: false,
    regionSummary:
      'Siirt’te derin kanyon vadiler oyan, Dicle’nin su bakımından en güçlü ana koludur.',
    examNote:
      'Yüksek dağlardan kar erimeleriyle beslendiği için Dicle Nehri’nin debisini en çok artıran koldur.',
  },
  {
    id: 'zap',
    pinNumber: 31,
    name: 'Zap',
    basin: 'basra',
    basinLabel: 'Basra',
    lengthKm: 426,
    source: 'Van / Başkale – Hakkâri Dağları',
    mouth: 'Dicle Nehri (Irak / Basra Körfezi)',
    regime: 'Düzensiz',
    dams: ['Doğanlı (Planlanan)'],
    isTransboundary: true,
    regionSummary:
      'Hakkâri’nin yüksek ve engebeli dağları arasında derin boğaz vadiler açarak Irak’a geçer ve Dicle’ye katılır.',
    examNote:
      'Büyük Zap Suyu, kar erimeleriyle ilkbahar-yaz başında coşan sınır aşan önemli bir Dicle koludur.',
  },
  {
    id: 'zamanti',
    pinNumber: 32,
    name: 'Zamantı',
    basin: 'akdeniz',
    basinLabel: 'Akdeniz',
    lengthKm: 230,
    source: 'Uzunyayla Platosu (Pınarbaşı / Kayseri)',
    mouth: 'Seyhan Nehri (Adana / Akdeniz)',
    regime: 'Düzensiz',
    dams: ['Bahçelik', 'Zamantı'],
    isTransboundary: false,
    regionSummary:
      'Kayseri’nin doğusundan doğup Aladağlar’ı derin kanyonlarla yararak Göksu koluyla birleşir ve Seyhan’ı oluşturur.',
    examNote:
      'Seyhan Nehri’nin en uzun ana koludur; Kapuzbaşı Şelaleleri Zamantı Havzası içinde yer alır.',
  },
  {
    id: 'devrez',
    pinNumber: 33,
    name: 'Devrez',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 211,
    source: 'Köroğlu Dağları (Çerkeş / Çankırı)',
    mouth: 'Kızılırmak (Kargı / Karadeniz Havzası)',
    regime: 'Düzensiz',
    dams: ['Güldürcek', 'Devrez Kızlaryolu'],
    isTransboundary: false,
    regionSummary:
      'Kuzey Anadolu Fay Hattı boyunca batı-doğu yönünde uzanan olukta akarak Tosya ovasını sular ve Kızılırmak’a katılır.',
    examNote:
      'Tosya’daki pirinç (çeltik) tarımının başlıca su kaynağıdır; Kızılırmak’ın kuzeydeki önemli kollarındandır.',
  },
  {
    id: 'gokirmak',
    pinNumber: 34,
    name: 'Gökırmak',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 221,
    source: 'Ilgaz ve Küre Dağları (Daday / Kastamonu)',
    mouth: 'Kızılırmak (Durağan / Sinop)',
    regime: 'Karma',
    dams: ['Karaçomak', 'Germeçtepe'],
    isTransboundary: false,
    regionSummary:
      'Kastamonu, Taşköprü ve Boyabat ovalarını doğuya doğru geçerek Boyabat-Durağan çevresinde Kızılırmak’a dökülür.',
    examNote:
      'Batı Karadeniz’in iç kesimindeki Taşköprü ve Boyabat tarım havzalarını besleyen başlıca Kızılırmak koludur.',
  },
  {
    id: 'tarsus',
    pinNumber: 35,
    name: 'Tarsus',
    basin: 'akdeniz',
    basinLabel: 'Akdeniz',
    lengthKm: 142,
    source: 'Bolkar Dağları (Toroslar / Mersin)',
    mouth: 'Akdeniz (Tarsus / Mersin)',
    regime: 'Düzensiz',
    dams: ['Berdan'],
    isTransboundary: false,
    regionSummary:
      'Berdan Çayı olarak da bilinir; Bolkar Dağları’ndan inerek Tarsus Şelalesi’ni oluşturur ve Çukurova’nın batısını sular.',
    examNote:
      'Mersin-Tarsus ovasının sulama ve içme suyu kaynağıdır; Göksu ile Seyhan arasında Akdeniz’e dökülür.',
  },
  {
    id: 'esen',
    pinNumber: 36,
    name: 'Eşen',
    basin: 'akdeniz',
    basinLabel: 'Akdeniz',
    lengthKm: 120,
    source: 'Kızılcadağ / Akdağlar (Muğla – Antalya Sınırı)',
    mouth: 'Akdeniz (Patara / Seydikemer)',
    regime: 'Düzensiz',
    dams: ['Eşen I-II'],
    isTransboundary: false,
    regionSummary:
      'Muğla ile Antalya il sınırının büyük bölümünü çizerek Eşen Ovası’nı sular ve Patara yakınlarından Akdeniz’e ulaşır.',
    examNote:
      'Saklıkent Kanyonu bu havzadadır; Dalaman ile Aksu arasında Akdeniz’e dökülen karstik beslenmeli akarsudur.',
  },
  {
    id: 'kopru',
    pinNumber: 37,
    name: 'Köprü',
    basin: 'akdeniz',
    basinLabel: 'Akdeniz',
    lengthKm: 183,
    source: 'Toros Dağları (Sütçüler / Isparta)',
    mouth: 'Akdeniz (Serik / Antalya)',
    regime: 'Düzensiz',
    dams: ['Beşkonak (Planlanan)'],
    isTransboundary: false,
    regionSummary:
      'Köprülü Kanyon Milli Parkı’nın derin kalker kanyonlarından akarak Serik yakınlarında Antalya Körfezi’ne dökülür.',
    examNote:
      'Karstik yeraltı kaynaklarıyla beslendiği için yaz aylarında dahi güçlü akımını korur; rafting turizmiyle tanınır.',
  },
  {
    id: 'manavgat',
    pinNumber: 38,
    name: 'Manavgat',
    basin: 'akdeniz',
    basinLabel: 'Akdeniz',
    lengthKm: 93,
    source: 'Batı Toroslar (Dumanlı Karstik Kaynağı)',
    mouth: 'Akdeniz (Manavgat / Antalya)',
    regime: 'Düzenli',
    dams: ['Oymapınar', 'Manavgat'],
    isTransboundary: false,
    regionSummary:
      'Dünyanın en büyük karstik kaynaklarından beslendiği için boyu kısa olmasına rağmen debisi çok yüksek ve düzenlidir.',
    examNote:
      'Akdeniz ikliminde yer almasına rağmen güçlü karstik yeraltı suları sayesinde rejimi en düzenli akarsularımızdandır!',
  },
  {
    id: 'cekerek',
    pinNumber: 39,
    name: 'Çekerek',
    basin: 'karadeniz',
    basinLabel: 'Karadeniz',
    lengthKm: 256,
    source: 'Çamlıbel Dağları (Sivas / Tokat)',
    mouth: 'Yeşilırmak (Amasya / Karadeniz Havzası)',
    regime: 'Düzensiz',
    dams: ['Süreyyabey'],
    isTransboundary: false,
    regionSummary:
      'Sivas, Tokat, Yozgat ve Çorum topraklarından geçerek Amasya yakınlarında Yeşilırmak’a katılan güney ana koludur.',
    examNote:
      'Kelkit ile birlikte Yeşilırmak’ın en önemli iki ana kolundan biridir; üzerinde Süreyyabey Barajı bulunur.',
  },
  {
    id: 'peri',
    pinNumber: 40,
    name: 'Peri',
    basin: 'basra',
    basinLabel: 'Basra',
    lengthKm: 230,
    source: 'Bingöl – Erzurum Dağları',
    mouth: 'Murat Nehri / Keban Baraj Gölü (Elazığ)',
    regime: 'Düzensiz',
    dams: ['Özlüce', 'Pembelik', 'Seyrantepe', 'Tatar'],
    isTransboundary: false,
    regionSummary:
      'Erzurum, Bingöl, Tunceli ve Elazığ arasındaki derin vadilerden akarak Keban Baraj Gölü’nde Murat Nehri’ne katılır.',
    examNote:
      'Yüksek eğimi sayesinde üzerinde Özlüce, Pembelik ve Tatar gibi art arda hidroelektrik barajları kurulmuştur.',
  },
];

export const RIVERS_BY_ID: Record<string, River> = Object.fromEntries(
  RIVERS.map((r) => [r.id, r])
);
