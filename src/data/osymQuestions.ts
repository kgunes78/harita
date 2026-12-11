import type { AtlasModuleId, ExamPack, QuizQuestion } from '../types/geography';
import {
  OSYM_GENERAL_EXAM_PACKS,
  OSYM_GENERAL_QUIZ_QUESTIONS,
} from './osymGeneralQuestions';

export type OsymExamTypeFilter = 'tumu' | 'tyt' | 'ayt' | 'msu' | 'ygs-lys';

export const OSYM_EXAM_PACKS: ExamPack[] = [
  {
    id: 'osym-turkiye-hidrografya',
    title: 'Çıkmış Sorular — Türkiye Akarsuları ve Gölleri',
    subtitle:
      'TYT, AYT, MSÜ ve YGS-LYS sınavlarında sorulan delta oluşumu, sınır aşan sular, göl ayağı ve göl oluşum tipleri',
    examAlignment: 'TYT / AYT / YGS',
    durationMin: 10,
    questionCount: 8,
    category: 'osym',
  },
  {
    id: 'osym-turkiye-yer-sekilleri',
    title: 'Çıkmış Sorular — Türkiye Dağları, Volkanizma, Ova ve Platolar',
    subtitle:
      'Kıvrım-kırık dağlar, Uludağ-Karacadağ-Nemrut volkanizması, karstik-lav-aşınım platoları ve kıyı tipleri',
    examAlignment: 'TYT / AYT / MSÜ',
    durationMin: 10,
    questionCount: 8,
    category: 'osym',
  },
  {
    id: 'osym-dunya-su-yollari',
    title: 'Çıkmış Sorular — Dünya Kanal, Boğaz, Deniz ve Akarsuları',
    subtitle:
      'Süveyş, Panama, Hürmüz, Malakka, Babülmendep ve Cebelitarık rotaları ile dünya nehir ve göl havzaları',
    examAlignment: 'TYT / AYT / MSÜ',
    durationMin: 10,
    questionCount: 8,
    category: 'osym',
  },
  {
    id: 'osym-dunya-dag-col-bolge',
    title: 'Çıkmış Sorular — Dünya Dağları, Çölleri, Ülkeleri ve Bölgeleri',
    subtitle:
      'Dönence ve karasallık çölleri, Alp-Himalaya ve And-Kayalık kuşakları, şekilsel bölge sınırları ve kilit ülkeler',
    examAlignment: 'TYT / AYT / LYS',
    durationMin: 10,
    questionCount: 8,
    category: 'osym',
  },
];

export const OSYM_QUIZ_QUESTIONS: QuizQuestion[] = [
  // =========================================================================
  // PACK 1: ÖSYM — Türkiye Akarsuları ve Gölleri (8 Soru)
  // =========================================================================
  {
    id: 'osym-th-1',
    packId: 'osym-turkiye-hidrografya',
    examSource: '2023 TYT',
    topic: 'Türkiye Akarsuları · Delta ve Aşındırma',
    difficulty: 'Orta',
    question:
      'Türkiye’de akarsuların denize döküldüğü alanların tamamında geniş delta ovaları oluşmamıştır. Aşağıdakilerden hangisi bir kıyıda delta ovası oluşumunu kolaylaştıran temel koşullardan biri DEĞİLDİR?',
    options: [
      'Akarsuyun bol miktarda alüvyon taşıması',
      'Kıyı kesiminde kıta sahanlığının (şelf alanının) geniş ve denizin sığ olması',
      'Kıyıda gelgit genliğinin ve güçlü kıyı akıntılarının etkili olması',
      'Kıyıdaki dalga aşındırmasının zayıf olması',
      'Akarsuyun döküldüğü koy veya körfezin korunaklı yapıda olması',
    ],
    correctIndex: 2,
    explanation:
      'Güçlü gelgit genliği ve kıyı akıntıları akarsuyun getirdiği alüvyonları açık denize süpürdüğü için delta oluşumunu engeller; bu tür kıyılarda delta yerine haliç oluşur. Bafra, Çarşamba ve Çukurova kıyılarının sığ olması ve gelgitin zayıf olması delta gelişimini sağlamıştır.',
    relatedRiverIds: ['kizilirmak', 'yesilirmak', 'seyhan', 'ceyhan'],
    relatedModuleId: 'turkiye-akarsulari',
  },
  {
    id: 'osym-th-2',
    packId: 'osym-turkiye-hidrografya',
    examSource: '2021 MSÜ',
    topic: 'Türkiye Akarsuları · Denge Profili ve Ulaşım',
    difficulty: 'Temel',
    question:
      'Türkiye’deki akarsuların genel olarak yatak eğimlerinin fazla, akış hızlarının yüksek ve Bartın Çayı’nın ağız kesimi dışında ulaşıma elverişsiz olmasının temel nedeni aşağıdakilerden hangisidir?',
    options: [
      'Ülkemizin ılıman kuşakta yer alması',
      'Türkiye’nin genç oluşumlu, yüksek ve engebeli bir arazi yapısına sahip olması',
      'Akarsuların çoğunun kapalı havzalara dökülmesi',
      'Kış aylarında akarsuların tamamen donması',
      'Üç tarafının denizlerle çevrili bir yarımada olması',
    ],
    correctIndex: 1,
    explanation:
      'Türkiye III. ve IV. Jeolojik Zamanlarda toptan yükselmiş genç bir arazi olduğu için akarsular henüz denge profiline ulaşmamıştır; bu durum yüksek akış hızı, derin vadiler, yüksek hidroelektrik potansiyel ve ulaşım kısıtı doğurur.',
    relatedRiverIds: ['bartin', 'coruh', 'firat'],
    relatedModuleId: 'turkiye-akarsulari',
  },
  {
    id: 'osym-th-3',
    packId: 'osym-turkiye-hidrografya',
    examSource: '2019 AYT',
    topic: 'Türkiye Akarsuları · Sınır Aşan Sular',
    difficulty: 'Orta',
    question:
      'Aşağıdaki akarsulardan hangisi kaynağını Türkiye sınırları içinden alıp yurt dışındaki bir kapalı havzaya dökülmektedir?',
    options: ['Meriç', 'Asi', 'Aras', 'Çoruh', 'Fırat'],
    correctIndex: 2,
    explanation:
      'Aras ve Kura nehirleri Doğu Anadolu’dan doğup açık denizle bağlantısı olmayan Hazar Denizi Kapalı Havzası’na dökülür. Fırat ve Çoruh açık denizlere ulaşır; Meriç ve Asi ise yurt dışından doğup Türkiye’den denize dökülür.',
    relatedRiverIds: ['aras', 'kura', 'meric', 'asi'],
    relatedModuleId: 'turkiye-akarsulari',
  },
  {
    id: 'osym-th-4',
    packId: 'osym-turkiye-hidrografya',
    examSource: '2017 YGS',
    topic: 'Türkiye Gölleri · Göl Ayağı ve Su Özelliği',
    difficulty: 'Temel',
    question:
      'Bir gölün suyunun tatlı, tuzlu veya sodalı olmasında; I. Göl ayağının (gideğenin) bulunup bulunmaması, II. İklim ve buharlaşma şiddeti, III. Göl çanağının kayaç yapısı etkilidir. Buna göre, Türkiye’deki göllerden hangilerinin suları gideğeni bulunduğu için tatlıdır?',
    options: [
      'Tuz Gölü ve Acıgöl',
      'Van Gölü ve Burdur Gölü',
      'Beyşehir Gölü ve Eğirdir Gölü',
      'Tuz Gölü ve Van Gölü',
      'Burdur Gölü ve Acıgöl',
    ],
    correctIndex: 2,
    explanation:
      'Beyşehir ve Eğirdir gölleri dışarıya su boşaltan gideğene (göl ayağına) sahip oldukları için suları sürekli yenilenir ve tatlıdır. Tuz, Van, Burdur ve Acıgöl ise kapalı havza özelliği gösterir.',
    relatedRiverIds: [],
    relatedModuleId: 'turkiye-golleri',
  },
  {
    id: 'osym-th-5',
    packId: 'osym-turkiye-hidrografya',
    examSource: '2016 LYS-3',
    topic: 'Türkiye Gölleri · Volkanik ve Heyelan Set Gölleri',
    difficulty: 'Orta',
    question:
      'Türkiye’de bazı göller bir akarsu vadisinin önünün lav akıntıları veya kütle hareketleriyle kapanması sonucu oluşmuştur. Aşağıdaki göllerden hangisi bu tür set göllerinden biri DEĞİLDİR?',
    options: [
      'Van Gölü',
      'Çıldır Gölü',
      'Tortum Gölü',
      'Sera Gölü',
      'Tuz Gölü',
    ],
    correctIndex: 4,
    explanation:
      'Tuz Gölü İç Anadolu’da yer kabuğunun faylarla çökmesi sonucu oluşan tektonik bir göldür. Van ve Çıldır volkanik set (Van aynı zamanda tektonik), Tortum ve Sera ise heyelan set gölleridir.',
    relatedRiverIds: [],
    relatedModuleId: 'turkiye-golleri',
  },
  {
    id: 'osym-th-6',
    packId: 'osym-turkiye-hidrografya',
    examSource: '2015 YGS',
    topic: 'Türkiye Gölleri · Göller Yöresi (Karstik-Tektonik)',
    difficulty: 'Orta',
    question:
      'Batı Toroslar’daki Göller Yöresi’nde yer alan Beyşehir, Eğirdir ve Salda gibi göllerin oluşumunda aşağıdaki süreçlerden hangileri birlikte etkili olmuştur?',
    options: [
      'Buzul aşındırması ve kıyı biriktirmesi',
      'Tektonik çökme ve karstik çözünme',
      'Rüzgar aşındırması ve gelgit hareketleri',
      'Volkanik patlama ve alüvyal setleşme',
      'Heyelan ve falez gerilemesi',
    ],
    correctIndex: 1,
    explanation:
      'Göller Yöresi’ndeki göllerin büyük bölümü tektonik çöküntü çanakları içinde kalkerli (kireçtaşı) arazilerin karstik çözünmeye uğramasıyla karma (tektonik-karstik) kökenli olarak gelişmiştir.',
    relatedRiverIds: [],
    relatedModuleId: 'turkiye-golleri',
  },
  {
    id: 'osym-th-7',
    packId: 'osym-turkiye-hidrografya',
    examSource: '2014 LYS-4',
    topic: 'Türkiye Gölleri · Kıyı Set (Lagün) Gölleri',
    difficulty: 'Temel',
    question:
      'Dalgaların ve kıyı akıntılarının bir koyun önünü kıyı oku ile kapatması sonucunda oluşan kıyı set (lagün) göllerine aşağıdakilerden hangisi örnek gösterilebilir?',
    options: [
      'Büyükçekmece ve Terkos (Durusu) gölleri',
      'Sapanca ve İznik gölleri',
      'Nemrut ve Meke gölleri',
      'Abant ve Yedigöller',
      'Hazar ve Manyas gölleri',
    ],
    correctIndex: 0,
    explanation:
      'İstanbul çevresindeki Büyükçekmece, Küçükçekmece ve Terkos (Durusu) gölleri dalga biriktirmesiyle oluşan lagün (kıyı set) gölleridir.',
    relatedRiverIds: [],
    relatedModuleId: 'turkiye-golleri',
  },
  {
    id: 'osym-th-8',
    packId: 'osym-turkiye-hidrografya',
    examSource: '2013 YGS',
    topic: 'Türkiye Akarsuları · Karstik Kaynak Beslenmesi',
    difficulty: 'İleri',
    question:
      'Akdeniz iklim bölgesinde yazlar sıcak ve kurak geçmesine karşın Manavgat ve Köprüçay gibi akarsuların yaz aylarında tamamen kurumamasının temel sebebi nedir?',
    options: [
      'Yaz aylarında sürekli cephe yağışı almaları',
      'Toroslar’daki güçlü karstik yeraltı su kaynaklarıyla beslenmeleri',
      'Geniş alüvyon ovalarında menderes çizmeleri',
      'Üzerlerinde hiç baraj bulunmaması',
      'Kuzeyden gelen soğuk okyanus akıntıları',
    ],
    correctIndex: 1,
    explanation:
      'Batı ve Orta Toroslar’daki kireçtaşı (karstik) tabakalar kış ve ilkbahar sularını depolayıp yaz boyunca gür karstik kaynaklar halinde Manavgat ve Köprüçay’a aktarır; bu sayede akımları yazın da yüksek kalır.',
    relatedRiverIds: ['manavgat', 'kopru'],
    relatedModuleId: 'turkiye-akarsulari',
  },

  // =========================================================================
  // PACK 2: ÖSYM — Türkiye Dağları, Volkanizma, Ova ve Platolar (8 Soru)
  // =========================================================================
  {
    id: 'osym-ty-1',
    packId: 'osym-turkiye-yer-sekilleri',
    examSource: '2022 TYT',
    topic: 'Türkiye Yer Şekilleri · Karstik Topoğrafya',
    difficulty: 'Temel',
    question:
      'Karstik bölgelerde kalker, jips gibi çözünebilen kayaçlar üzerinde dolin, uvala, polye ve obruk gibi yer şekilleri yaygın olarak görülür. Türkiye’de bu yer şekillerinin ve karstik platoların en yaygın olduğu yöre aşağıdakilerden hangisidir?',
    options: [
      'Doğu Karadeniz kıyıları',
      'Teke ve Taşeli platoları (Batı ve Orta Toroslar)',
      'Erzurum–Kars Platosu',
      'Yıldız (Istranca) Dağları',
      'Çatalca–Kocaeli Platosu',
    ],
    correctIndex: 1,
    explanation:
      'Batı ve Orta Toroslar’daki Teke ve Taşeli platoları ile Elmalı, Korkuteli, Kestel polyeleri Türkiye’nin en karakteristik karstik alanlarıdır.',
    relatedRiverIds: [],
    relatedModuleId: 'turkiye-platolari',
  },
  {
    id: 'osym-ty-2',
    packId: 'osym-turkiye-yer-sekilleri',
    examSource: '2022 AYT',
    topic: 'Türkiye Platoları · Lav Platosu ve Hayvancılık',
    difficulty: 'Temel',
    question:
      'Yükseltisinin fazla olması, yaz yağışlarıyla yeşeren gür alpin çayır örtüsü ve verimli çernezyom topraklarına sahip olması nedeniyle Türkiye’de büyükbaş mera hayvancılığının en çok geliştiği volkanik (lav) plato hangisidir?',
    options: [
      'Cihanbeyli Platosu',
      'Bozok Platosu',
      'Erzurum–Kars Platosu',
      'Taşeli Platosu',
      'Yazılıkaya Platosu',
    ],
    correctIndex: 2,
    explanation:
      'Erzurum–Kars ve Ardahan platoları volkanik lav örtülerinin akarsularca yarılmasıyla oluşmuş yüksek lav platolarıdır. Yaz yağışları ve uzun boylu çayır örtüsü büyükbaş mera hayvancılığını öne çıkarır.',
    relatedRiverIds: ['aras', 'kura'],
    relatedModuleId: 'turkiye-platolari',
  },
  {
    id: 'osym-ty-3',
    packId: 'osym-turkiye-yer-sekilleri',
    examSource: '2021 MSÜ',
    topic: 'Türkiye Dağları · Kırık (Horst-Graben) Dağlar',
    difficulty: 'Temel',
    question:
      'Ege Bölgesi’nde yer kabuğunun sert kütlelerinin kırılmasıyla yükselen horstlar dağları, çöken grabenler ise verimli tarım ovalarını oluşturmuştur. Aşağıdaki dağlardan hangisi bu kırılma (faylanma) sonucu oluşan dağlardan biri DEĞİLDİR?',
    options: [
      'Kaz Dağları',
      'Madra Dağı',
      'Bozdağlar',
      'Aydın Dağları',
      'Kaçkar Dağları',
    ],
    correctIndex: 4,
    explanation:
      'Kaz, Madra, Yunt, Bozdağlar, Aydın ve Nur (Amanos) dağları kırık (horst) dağlarıdır. Doğu Karadeniz’deki Kaçkar Dağları ise Alp-Himalaya orojeneziyle oluşan genç kıvrım dağlarıdır.',
    relatedRiverIds: ['gediz', 'buyuk-menderes'],
    relatedModuleId: 'turkiye-daglari',
  },
  {
    id: 'osym-ty-4',
    packId: 'osym-turkiye-yer-sekilleri',
    examSource: '2020 TYT',
    topic: 'Türkiye Volkanik Dağları · Oluşum ve Özellikler',
    difficulty: 'Orta',
    question:
      'Türkiye’deki volkanik dağlar ve volkanik şekillerle ilgili aşağıdaki yargılardan hangisi YANLIŞTIR?',
    options: [
      'Doğu Anadolu’da Ağrı, Tendürek, Süphan ve Nemrut volkanları bir fay hattı boyunca sıralanır.',
      'Güneydoğu Anadolu’daki Karacadağ, akışkan bazaltik lavların geniş alana yayılmasıyla oluşan bir kalkan volkandır.',
      'Marmara’daki Uludağ, magmanın yer kabuğu içinde soğumasıyla oluşan bir derinlik volkanizması (batolit) örneğidir.',
      'İç Anadolu’daki Erciyes, Hasan ve Melendiz dağlarının tüfleri Kapadokya peribacalarının oluşumunda etkili olmuştur.',
      'Türkiye’deki volkanik dağların büyük bölümü günümüzde düzenli lav püskürten aktif volkanlardır.',
    ],
    correctIndex: 4,
    explanation:
      'Türkiye’de günümüzde aktif lav püskürten bir volkan bulunmamaktadır; tüm volkanik dağlarımız sönmüştür (en son tarihsel etkinlik Nemrut ve Tendürek çevresinde görülmüştür).',
    relatedRiverIds: [],
    relatedModuleId: 'turkiye-volkanik-daglari',
  },
  {
    id: 'osym-ty-5',
    packId: 'osym-turkiye-yer-sekilleri',
    examSource: '2024 TYT',
    topic: 'Türkiye Volkanik Dağları · Kaldera ve Maar',
    difficulty: 'Orta',
    question:
      'Volkanik faaliyetlerin yoğun olarak yaşandığı bir yörede aşağıdakilerden hangisinin görülmesi BEKLENMEZ?',
    options: [
      'Krater ve kaldera gölleri (ör. Nemrut Kalderası)',
      'Gaz patlamasıyla oluşan maar çukurları (ör. Meke Maarı)',
      'Tüf ve bazalt örtüleri üzerinde gelişen peribacaları',
      'Sıcak su ve jeotermal enerji kaynakları',
      'Akarsuların deniz kıyısında biriktirdiği geniş delta ovaları',
    ],
    correctIndex: 4,
    explanation:
      'Delta ovaları dış kuvvetlerden akarsu biriktirmesi sonucu kıyılarda oluşur; doğrudan volkanizmanın oluşturduğu bir yer şekli değildir.',
    relatedRiverIds: [],
    relatedModuleId: 'turkiye-volkanik-daglari',
  },
  {
    id: 'osym-ty-6',
    packId: 'osym-turkiye-yer-sekilleri',
    examSource: '2018 AYT',
    topic: 'Türkiye Dağları · Kıyıya Uzantı ve İklim Etkisi',
    difficulty: 'Orta',
    question:
      'Karadeniz ve Akdeniz kıyılarında dağların kıyıya paralel uzanması, Ege kıyılarında ise genel olarak kıyıya dik uzanması birçok coğrafi fark doğurur. Aşağıdakilerden hangisi dağların kıyıya PARALEL uzandığı kıyılar için tipik bir sonuçtur?',
    options: [
      'Denizel iklim etkisinin iç kesimlere kolayca sokulması',
      'Kıyıda girinti-çıkıntının, koy ve doğal limanların çok fazla olması',
      'Kıyı ile iç kesimler arasında ulaşımın geçitler (Zigana, Gülek vb.) aracılığıyla sağlanması',
      'Kıta sahanlığının tüm kıyı boyunca çok geniş olması',
      'Yamaç (orografik) yağışlarının neredeyse hiç görülmemesi',
    ],
    correctIndex: 2,
    explanation:
      'Dağların kıyıya paralel uzandığı Karadeniz ve Akdeniz’de kıyı ile iç kesim ulaşımı zorlaşır ve geçitler (Zigana, Kop, Ovit, Sertavul, Gülek, Belen) önem kazanır; ayrıca yamaç yağışları artar ve kıta sahanlığı daralır.',
    relatedRiverIds: [],
    relatedModuleId: 'turkiye-daglari',
  },
  {
    id: 'osym-ty-7',
    packId: 'osym-turkiye-yer-sekilleri',
    examSource: '2017 LYS-3',
    topic: 'Türkiye Ovaları · Tektonik ve Delta Ovaları',
    difficulty: 'Orta',
    question:
      'Türkiye’de ovalar oluşum kökenlerine göre delta, tektonik ve karstik ovalar olarak sınıflandırılır. Aşağıdaki ovalardan hangisi oluşum bakımından diğer dördünden FARKLIDIR?',
    options: [
      'Çukurova',
      'Bafra Ovası',
      'Çarşamba Ovası',
      'Silifke Ovası',
      'Amik Ovası',
    ],
    correctIndex: 4,
    explanation:
      'Çukurova (Seyhan-Ceyhan), Bafra (Kızılırmak), Çarşamba (Yeşilırmak) ve Silifke (Göksu) akarsu biriktirmesiyle oluşan kıyı DELTA ovalarıdır. Hatay’daki Amik Ovası ise Doğu Anadolu Fayı uzantısında oluşan TEKTONİK (graben) ovadır.',
    relatedRiverIds: ['asi', 'seyhan', 'kizilirmak', 'yesilirmak', 'goksu'],
    relatedModuleId: 'turkiye-ovalari',
  },
  {
    id: 'osym-ty-8',
    packId: 'osym-turkiye-yer-sekilleri',
    examSource: '2015 LYS-3',
    topic: 'Türkiye Kıyı Şekilleri · Körfez ve Yarımadalar',
    difficulty: 'Orta',
    question:
      'Türkiye’de kıyı tipleri ve yarımadalarla ilgili aşağıdakilerden hangisi doğrudur?',
    options: [
      'Ege kıyılarında dağların kıyıya dik uzanmasıyla enine kıyı tipi, çok sayıda körfez ve yarımada (ör. Biga, Karaburun, Datça) gelişmiştir.',
      'Doğu Karadeniz kıyıları en girintili çıkıntılı enine kıyı tipine sahiptir.',
      'Gelibolu ve Çatalca yarımadaları Akdeniz kıyısında yer alır.',
      'İskenderun Körfezi Marmara Denizi’ne açılır.',
      'Türkiye kıyılarında gelgit genliği yüksek olduğundan fiyort ve skyer kıyıları yaygındır.',
    ],
    correctIndex: 0,
    explanation:
      'Ege’de dağların kıyıya dik uzanması enine kıyı tipini, İzmir–Edremit–Gökova–Kuşadası körfezlerini ve Karaburun–Datça–Bodrum yarımadalarını oluşturmuştur. Türkiye orta kuşakta olduğundan buzul kökenli fiyort ve skyer kıyıları görülmez.',
    relatedRiverIds: [],
    relatedModuleId: 'turkiye-korfez-yarimada',
  },

  // =========================================================================
  // PACK 3: ÖSYM — Dünya Kanal, Boğaz, Deniz ve Akarsuları (8 Soru)
  // =========================================================================
  {
    id: 'osym-ds-1',
    packId: 'osym-dunya-su-yollari',
    examSource: '2021 TYT',
    topic: 'Dünya Su Yolları · Doğal Boğaz ve Yapay Kanal',
    difficulty: 'Temel',
    question:
      'Dünya deniz ticaretinde kullanılan stratejik su yollarının bir kısmı doğal oluşumlu boğazlar, bir kısmı ise insan eliyle açılan kanallardır. Aşağıdaki su yollarından hangisi insan yapımı KANAL niteliğindedir?',
    options: [
      'Hürmüz',
      'Cebelitarık',
      'Malakka',
      'Süveyş',
      'Babülmendep',
    ],
    correctIndex: 3,
    explanation:
      'Süveyş Kanalı (Akdeniz–Kızıldeniz) ve Panama Kanalı (Atlas–Büyük Okyanus) insan yapımı yapay su yollarıdır. Hürmüz, Cebelitarık, Malakka ve Babülmendep ise doğal boğazlardır.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-kanal-bogaz',
  },
  {
    id: 'osym-ds-2',
    packId: 'osym-dunya-su-yollari',
    examSource: '2023 MSÜ',
    topic: 'Dünya Su Yolları · Basra Körfezi Petrol Rotası',
    difficulty: 'Orta',
    question:
      'Basra Körfezi’nden yüklediği ham petrolü en kısa deniz yolunu izleyerek Avrupa’nın Atlantik kıyılarına (örneğin Rotterdam Limanı’na) ulaştıracak bir tanker, sırasıyla hangi su yollarından geçmelidir?',
    options: [
      'Malakka Boğazı → Süveyş Kanalı → Cebelitarık Boğazı',
      'Hürmüz Boğazı → Babülmendep Boğazı → Süveyş Kanalı → Cebelitarık Boğazı',
      'Babülmendep Boğazı → Hürmüz Boğazı → Panama Kanalı → Dover Boğazı',
      'Hürmüz Boğazı → Ümit Burnu → Panama Kanalı → Bering Boğazı',
      'Cebelitarık Boğazı → Süveyş Kanalı → Babülmendep Boğazı → Hürmüz Boğazı',
    ],
    correctIndex: 1,
    explanation:
      'Basra Körfezi’nden çıkış Hürmüz Boğazı’ndan yapılır; ardından Kızıldeniz’e girmek için Babülmendep Boğazı, Akdeniz’e geçmek için Süveyş Kanalı ve Atlas Okyanusu’na açılmak için Cebelitarık Boğazı geçilir.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-kanal-bogaz',
  },
  {
    id: 'osym-ds-3',
    packId: 'osym-dunya-su-yollari',
    examSource: '2019 TYT',
    topic: 'Dünya Su Yolları · Kanalların Küresel Ticarete Etkisi',
    difficulty: 'Temel',
    question:
      '1869’da Süveyş Kanalı’nın ve 1914’te Panama Kanalı’nın ulaşıma açılması küresel deniz rotalarını kökten değiştirmiştir. Bu iki kanalın açılmasıyla sırasıyla önemini büyük ölçüde yitiren iki geçiş noktası aşağıdakilerden hangisidir?',
    options: [
      'Malakka Boğazı — Bering Boğazı',
      'Ümit Burnu — Macellan Boğazı',
      'Cebelitarık Boğazı — Hürmüz Boğazı',
      'Dover Boğazı — İstanbul Boğazı',
      'Babülmendep Boğazı — Kiel Kanalı',
    ],
    correctIndex: 1,
    explanation:
      'Süveyş Kanalı Afrika’nın güneyindeki Ümit Burnu yolunu kısaltmış; Panama Kanalı ise Güney Amerika’nın güneyindeki Macellan Boğazı’nı dolaşma zorunluluğunu ortadan kaldırarak bu iki noktanın ticari önemini azaltmıştır.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-kanal-bogaz',
  },
  {
    id: 'osym-ds-4',
    packId: 'osym-dunya-su-yollari',
    examSource: '2022 AYT',
    topic: 'Dünya Su Yolları · Uzak Doğu Ticaret Boğazı',
    difficulty: 'Orta',
    question:
      'Hint Okyanusu ile Büyük Okyanus’u (Güney Çin Denizi üzerinden) birbirine bağlayan, Çin, Japonya, Güney Kore ve Singapur arasındaki küresel konteyner ve enerji trafiğinin kalbi sayılan boğaz hangisidir?',
    options: [
      'Bering Boğazı',
      'Macellan Boğazı',
      'Malakka Boğazı',
      'Dover Boğazı',
      'Kiel Kanalı',
    ],
    correctIndex: 2,
    explanation:
      'Malay Yarımadası ile Sumatra Adası arasındaki Malakka Boğazı, Hint Okyanusu’nu Pasifik’e bağlayan dünyanın en işlek deniz ticaret geçitlerinden biridir.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-kanal-bogaz',
  },
  {
    id: 'osym-ds-5',
    packId: 'osym-dunya-su-yollari',
    examSource: '2020 MSÜ',
    topic: 'Dünya Akarsuları · Ekvatoral ve Çöl Havzaları',
    difficulty: 'Orta',
    question:
      'Aşağıdaki dünya akarsularından hangisi yıl boyunca bol yağış alan Ekvatoral iklim bölgesinden beslendiği için debisi (su taşıma kapasitesi) dünyada en yüksek ve rejimi düzenli olan akarsudur?',
    options: [
      'Nil Nehri',
      'Amazon Nehri',
      'Ganj Nehri',
      'Fırat Nehri',
      'Volga Nehri',
    ],
    correctIndex: 1,
    explanation:
      'Güney Amerika’daki Amazon Nehri yıl boyu her mevsim yağış alan Ekvatoral havzayı drene ettiği için dünyanın en yüksek debili ve en geniş havzalı akarsuyudur.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-akarsulari',
  },
  {
    id: 'osym-ds-6',
    packId: 'osym-dunya-su-yollari',
    examSource: '2018 TYT',
    topic: 'Dünya Akarsuları · İlk Medeniyetler ve Akarsular',
    difficulty: 'Temel',
    question:
      'İlk çağ uygarlıkları verimli alüvyal topraklar ve su kaynakları çevresinde kurulmuştur. Aşağıdaki uygarlık–akarsu eşleştirmelerinden hangisi YANLIŞTIR?',
    options: [
      'Mısır Uygarlığı — Nil Nehri',
      'Mezopotamya Uygarlığı — Fırat ve Dicle Nehirleri',
      'Hint Uygarlığı — İndus ve Ganj Nehirleri',
      'Çin Uygarlığı — Sarı Irmak (Huang He) ve Gök Irmak (Yangtze)',
      'İnka Uygarlığı — Tuna ve Ren Nehirleri',
    ],
    correctIndex: 4,
    explanation:
      'İnka Uygarlığı Güney Amerika’daki And Dağları’nda yüksek platolarda kurulmuştur. Tuna ve Ren ise Avrupa kıtasının en önemli ulaşım ve ticaret nehirleridir.',
    relatedRiverIds: ['firat', 'dicle'],
    relatedModuleId: 'dunya-akarsulari',
  },
  {
    id: 'osym-ds-7',
    packId: 'osym-dunya-su-yollari',
    examSource: '2017 YGS',
    topic: 'Dünya Gölleri · Derinlik ve Kapalı Havza',
    difficulty: 'Orta',
    question:
      'Dünya gölleriyle ilgili; I. Yüzölçümü bakımından dünyanın en büyük gölü Hazar Gölü’dür, II. Sibirya’daki tektonik kökenli Baykal Gölü dünyanın en derin tatlı su gölüdür, III. Orta Asya’daki Aral Gölü yanlış sulama politikaları nedeniyle büyük ölçüde kurumuştur. Yargılarından hangileri doğrudur?',
    options: [
      'Yalnız I',
      'Yalnız II',
      'I ve II',
      'II ve III',
      'I, II ve III',
    ],
    correctIndex: 4,
    explanation:
      'Üç bilgi de doğrudur: Hazar en geniş yüzölçümlü göl (kapalı havza), Baykal (~1.642 m) dünyanın en derin gölü, Aral Gölü ise Seyhun ve Ceyhun sularının aşırı sulamada kullanılmasıyla yaşanan en büyük ekolojik felaketlerden biridir.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-golleri',
  },
  {
    id: 'osym-ds-8',
    packId: 'osym-dunya-su-yollari',
    examSource: '2016 YGS',
    topic: 'Dünya Deniz ve Körfezleri · Enerji ve Konum',
    difficulty: 'Orta',
    question:
      'Dünya haritasında önemli körfez ve denizlerin ekonomik özellikleri düşünüldüğünde, hem petrol rezervleri hem de küresel deniz taşımacılığı açısından stratejik öneme sahip Basra Körfezi ve Meksika Körfezi sırasıyla hangi bölgelerde yer alır?',
    options: [
      'Kuzey Avrupa — Güney Asya',
      'Orta Doğu — Kuzey Amerika',
      'Doğu Asya — Güney Amerika',
      'Batı Afrika — Okyanusya',
      'Kuzey Afrika — Doğu Avrupa',
    ],
    correctIndex: 1,
    explanation:
      'Basra Körfezi Orta Doğu’nun (Suudi Arabistan, İran, Irak, Katar, BAE) petrol çıkış merkezidir; Meksika Körfezi ise Kuzey Amerika’nın güneyinde ABD ve Meksika kıyılarında önemli petrol ve liman havzasıdır.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-deniz-korfez',
  },

  // =========================================================================
  // PACK 4: ÖSYM — Dünya Dağları, Çölleri, Ülkeleri ve Bölgeleri (8 Soru)
  // =========================================================================
  {
    id: 'osym-dd-1',
    packId: 'osym-dunya-dag-col-bolge',
    examSource: '2022 MSÜ',
    topic: 'Dünya Çölleri · Dönence (Tropikal) Çölleri',
    difficulty: 'Temel',
    question:
      'Dünyadaki en geniş çöllerin 30° kuzey ve güney enlemleri (dönenceler) çevresinde yoğunlaşmasının temel nedeni aşağıdakilerden hangisidir?',
    options: [
      'Kıtaların iç kesimlerinde deniz etkisinin az olması',
      'Dinamik yüksek basınç kuşaklarında alçalıcı hava hareketlerinin yağışı engellemesi',
      'Kutuplardan gelen soğuk rüzgarların nem bırakması',
      'Volkanik dağların yoğun olarak bulunması',
      'Ekvatoral konveksiyonel yağışların şiddetli olması',
    ],
    correctIndex: 1,
    explanation:
      'Sahra, Arabistan, Büyük Victoria (Avustralya), Kalahari ve Sonora gibi dönence çölleri 30° enlemlerindeki dinamik yüksek basınç (alçalıcı hava) nedeniyle oluşmuştur.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-colleri',
  },
  {
    id: 'osym-dd-2',
    packId: 'osym-dunya-dag-col-bolge',
    examSource: '2021 AYT',
    topic: 'Dünya Çölleri · Karasallık ve Soğuk Akıntı Çölleri',
    difficulty: 'Orta',
    question:
      'Orta Asya’daki Gobi, Taklamakan, Kızılkum ve Karakum çöllerinin oluşum nedeni ile Güney Amerika batısındaki Atacama Çölü’nün aşırı kurak olmasında etkili olan temel faktörler aşağıdakilerin hangisinde doğru verilmiştir?',
    options: [
      'Ekvatoral yağış — Muson rüzgarları',
      'Denizden uzak karasallık ve yüksek dağ engeli — Soğuk okyanus akıntısı (Humboldt) ve dinamik yüksek basınç',
      'Sıcak su akıntısı — Kutup yüksek basıncı',
      'Buzullaşma — Gelgit genliği',
      'Volkanik patlamalar — Alize rüzgarları',
    ],
    correctIndex: 1,
    explanation:
      'Orta Asya çölleri (Gobi, Taklamakan, Karakum, Kızılkum) deniz etkisine kapalı karasal alanlarda ve Himalaya-Tanrı dağlarının yağmur gölgesinde oluşmuştur. Atacama Çölü’nde ise 30° güney dinamik yüksek basıncı ile soğuk Peru (Humboldt) akıntısı etkilidir.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-colleri',
  },
  {
    id: 'osym-dd-3',
    packId: 'osym-dunya-dag-col-bolge',
    examSource: '2020 TYT',
    topic: 'Dünya Dağları · Genç Kıvrım ve Deprem Kuşakları',
    difficulty: 'Temel',
    question:
      'Levha sınırlarıyla paralellik gösteren genç kıvrım dağ kuşaklarında tektonik depremler ve aktif volkanizma sık görülür. Buna göre aşağıdaki dağ sıralarından hangisi hem genç kıvrım kuşağında yer almaz hem de deprem riski düşüktür?',
    options: [
      'And Dağları',
      'Kayalık (Rocky) Dağları',
      'Himalaya Dağları',
      'Alp Dağları',
      'İskandinav ve Ural Dağları',
    ],
    correctIndex: 4,
    explanation:
      'İskandinav, Ural ve Apalaş dağları I. Jeolojik Zaman’da (Paleozoik) oluşmuş yaşlı masif dağlarıdır; aktif levha sınırlarından uzak oldukları için deprem ve volkanizma riski çok düşüktür.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-daglari',
  },
  {
    id: 'osym-dd-4',
    packId: 'osym-dunya-dag-col-bolge',
    examSource: '2024 TYT',
    topic: 'Bölge Sınıflandırması · Doğal ve Beşeri Bölge Sınırları',
    difficulty: 'Temel',
    question:
      'Coğrafyada bölgeler doğal ve beşeri özelliklerine göre sınıflandırılır. Buna göre aşağıdaki bölgelerden hangisinin sınırlarının diğerlerine göre daha KISA sürede değişmesi beklenir?',
    options: [
      'Sahra Çölü İklim Bölgesi',
      'Himalaya Yüksek Dağlık Bölgesi',
      'Amazon Ekvatoral Yağmur Ormanı Bölgesi',
      'Batı Avrupa Sanayi ve Yoğun Ticaret Bölgesi',
      'Sibirya Tayga Ormanları Bölgesi',
    ],
    correctIndex: 3,
    explanation:
      'Doğal şekilsel bölgelerin (iklim, dağ, çöl, bitki örtüsü) sınırları çok uzun jeolojik veya klimatik dönemlerde değişirken; sanayi, tarım, nüfus ve siyasi iş birliği gibi beşeri bölgelerin sınırları insan faaliyetleriyle kısa sürede değişebilir.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-onemli-bolgeleri',
  },
  {
    id: 'osym-dd-5',
    packId: 'osym-dunya-dag-col-bolge',
    examSource: '2023 AYT',
    topic: 'Dünya Önemli Bölgeleri · Ekvatoral Havzalar ve Biyoçeşitlilik',
    difficulty: 'Temel',
    question:
      'Yıl boyunca yüksek sıcaklık ve düzenli bol yağış nedeniyle yeryüzünde biyoçeşitliliğin en fazla olduğu, buna karşın aşırı nem ve gür bitki örtüsü yüzünden nüfusun seyrek kaldığı iki büyük havza hangisidir?',
    options: [
      'Amazon Havzası ve Kongo Havzası',
      'Kuzey Avrupa Ovası ve Orta Sibirya',
      'İç Anadolu ve Orta Avustralya',
      'Grönland ve Antarktika',
      'Sahra ve Arabistan Yarımadası',
    ],
    correctIndex: 0,
    explanation:
      'Güney Amerika’daki Amazon Havzası ile Orta Afrika’daki Kongo Havzası Ekvatoral yağmur ormanı biyomunun merkezidir; biyoçeşitlilik zirvededir ancak yerleşmeler daha çok yüksek alanlarda yoğunlaşır.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-onemli-bolgeleri',
  },
  {
    id: 'osym-dd-6',
    packId: 'osym-dunya-dag-col-bolge',
    examSource: '2019 AYT',
    topic: 'Dünya Ülkeleri · Pasifik Ateş Çemberi ve Doğal Afetler',
    difficulty: 'Orta',
    question:
      'Büyük Okyanus kıyılarında yer alan ve “Pasifik Ateş Çemberi” olarak adlandırılan kuşakta tektonik deprem, tsunami ve aktif volkanizma riski çok yüksektir. Aşağıdaki ülkelerden hangisinin tamamı bu aktif kuşak üzerinde yer alır?',
    options: [
      'Norveç, İsveç, Finlandiya',
      'Japonya, Endonezya, Şili',
      'Kazakistan, Özbekistan, Türkmenistan',
      'Mısır, Libya, Fas',
      'İngiltere, Fransa, Almanya',
    ],
    correctIndex: 1,
    explanation:
      'Japonya, Endonezya, Filipinler, Yeni Zelanda, Şili ve Meksika Pasifik Ateş Çemberi üzerinde yer alan aktif deprem ve volkanizma ülkeleridir.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-ulkeleri',
  },
  {
    id: 'osym-dd-7',
    packId: 'osym-dunya-dag-col-bolge',
    examSource: '2018 AYT',
    topic: 'Dünya Ülkeleri · Doğal Kaynaklar ve Ekonomi',
    difficulty: 'Orta',
    question:
      'Doğal kaynak bakımından fakir olmasına rağmen yüksek teknoloji, nitelikli iş gücü ve sanayi yatırımlarıyla dünyanın önde gelen gelişmiş ekonomileri arasında yer alan iki ülke çifti aşağıdakilerden hangisidir?',
    options: [
      'Venezuela ve Nijerya',
      'Japonya ve Güney Kore',
      'Somali ve Fas',
      'Katar ve İran',
      'Kazakistan ve Rusya',
    ],
    correctIndex: 1,
    explanation:
      'Japonya, Güney Kore ve İsviçre yer altı kaynakları sınırlı olmasına karşın sermaye, eğitim ve ileri teknoloji üretimiyle küresel ekonomide üst sıralarda yer alır.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-ulkeleri',
  },
  {
    id: 'osym-dd-8',
    packId: 'osym-dunya-dag-col-bolge',
    examSource: '2016 LYS-3',
    topic: 'Dünya Dağları · Alp-Himalaya Sistemi',
    difficulty: 'Orta',
    question:
      'III. Jeolojik Zaman’da (Tersiyer) Tetis Denizi tabanındaki tortulların Avrasya ile Afrika–Hindistan levhaları arasında sıkışmasıyla oluşan Alp–Himalaya kıvrım sistemine aşağıdaki dağlardan hangisi DAHİLDİR?',
    options: [
      'Apalaş Dağları',
      'İskandinav Dağları',
      'Ural Dağları',
      'Toros, Zagros, Elbruz ve Himalaya Dağları',
      'Drakensberg Dağları',
    ],
    correctIndex: 3,
    explanation:
      'Alp–Himalaya kıvrım kuşağı Avrupa’da Alpler ve Karpatlar’dan başlayıp Türkiye’de Toroslar ve Kuzey Anadolu Dağları, İran’da Zagros ve Elbruz, Asya’da Hindikuş ve Himalayalar boyunca uzanır.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-daglari',
  },
];

export const ALL_OSYM_EXAM_PACKS: ExamPack[] = [
  ...OSYM_EXAM_PACKS,
  ...OSYM_GENERAL_EXAM_PACKS,
];

export const ALL_OSYM_QUIZ_QUESTIONS: QuizQuestion[] = [
  ...OSYM_QUIZ_QUESTIONS,
  ...OSYM_GENERAL_QUIZ_QUESTIONS,
];

export function filterOsymQuestionsByExamType(
  questions: QuizQuestion[],
  filter: OsymExamTypeFilter
): QuizQuestion[] {
  if (filter === 'tumu') return questions;
  return questions.filter((q) => {
    const src = (q.examSource ?? '').toUpperCase();
    if (filter === 'tyt') return src.includes('TYT');
    if (filter === 'ayt') return src.includes('AYT');
    if (filter === 'msu') return src.includes('MSÜ');
    if (filter === 'ygs-lys') return src.includes('YGS') || src.includes('LYS');
    return true;
  });
}

export function getOsymQuestionsForModule(moduleId: AtlasModuleId): QuizQuestion[] {
  return ALL_OSYM_QUIZ_QUESTIONS.filter((q) => q.relatedModuleId === moduleId);
}
