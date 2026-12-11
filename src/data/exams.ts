import type { ExamPack, QuizQuestion } from '../types/geography';
import {
  ALL_OSYM_EXAM_PACKS,
  ALL_OSYM_QUIZ_QUESTIONS,
} from './osymQuestions';

export const RIVER_EXAM_PACKS: ExamPack[] = [
  {
    id: 'havzalar',
    title: 'Havzalar ve Döküldüğü Denizler',
    subtitle: '40 akarsuyun açık ve kapalı havza dağılımı, sınır aşan sular',
    examAlignment: 'TYT / 10. Sınıf',
    durationMin: 6,
    questionCount: 6,
    category: 'konu',
  },
  {
    id: 'delta-baraj',
    title: 'Deltalar, Barajlar ve Hidroelektrik',
    subtitle: 'Bafra, Çarşamba, Çukurova ve GAP-Çoruh enerji barajları',
    examAlignment: 'KPSS / AYT',
    durationMin: 7,
    questionCount: 6,
    category: 'konu',
  },
  {
    id: 'rejim-ozellik',
    title: 'Akarsu Rejimleri ve Jeomorfoloji',
    subtitle: 'Menderesler, karstik beslenme, denge profili ve istisnalar',
    examAlignment: 'YKS / KPSS',
    durationMin: 7,
    questionCount: 6,
    category: 'konu',
  },
];

export const EXAM_PACKS: ExamPack[] = [...ALL_OSYM_EXAM_PACKS, ...RIVER_EXAM_PACKS];

const RIVER_QUIZ_QUESTIONS: QuizQuestion[] = [
  // Pack 1: Havzalar
  {
    id: 'q-h1',
    packId: 'havzalar',
    topic: 'Havza Sınıflandırması',
    difficulty: 'Temel',
    question: 'Aşağıdaki akarsulardan hangisi kaynağını Türkiye sınırları dışından alıp ülkemizden denize dökülür?',
    options: ['Çoruh', 'Asi', 'Aras', 'Fırat'],
    correctIndex: 1,
    explanation:
      'Asi Nehri Lübnan’dan doğup Suriye üzerinden Hatay’a girer ve Akdeniz’e dökülür. Çoruh, Aras ve Fırat ise Türkiye’den doğup yurt dışına çıkar.',
    relatedRiverIds: ['asi', 'coruh', 'aras', 'firat'],
  },
  {
    id: 'q-h2',
    packId: 'havzalar',
    topic: 'Kapalı Havzalar',
    difficulty: 'Temel',
    question: 'Türkiye’den doğarak açık denizle bağlantısı olmayan Hazar Denizi’ne dökülen akarsular hangileridir?',
    options: ['Fırat ve Dicle', 'Aras ve Kura', 'Meriç ve Ergene', 'Çoruh ve Harşit'],
    correctIndex: 1,
    explanation:
      'Aras ve Kura nehirleri Kuzeydoğu Anadolu’dan doğarak Hazar Denizi Kapalı Havzası’na ulaşır.',
    relatedRiverIds: ['aras', 'kura'],
  },
  {
    id: 'q-h3',
    packId: 'havzalar',
    topic: 'Bölge ve Havza Farkı',
    difficulty: 'Orta',
    question: 'Marmara Bölgesi topraklarından akmasına rağmen Ege Denizi Havzası’na dahil olan akarsu hangisidir?',
    options: ['Susurluk', 'Ergene', 'Sakarya', 'Filyos'],
    correctIndex: 1,
    explanation:
      'Ergene Nehri Trakya’da akar ancak Meriç Nehri’ne katılarak Ege Denizi’ne boşaldığı için Ege Havzası’ndadır.',
    relatedRiverIds: ['ergene', 'meric', 'susurluk'],
  },
  {
    id: 'q-h4',
    packId: 'havzalar',
    topic: 'Büyük Havza Kolları',
    difficulty: 'Orta',
    question: 'Uluçay aşağıdaki ana nehirlerden hangisinin en önemli koludur?',
    options: ['Fırat', 'Dicle', 'Aras', 'Yeşilırmak'],
    correctIndex: 1,
    explanation:
      'Uluçay, Van ve Siirt dağlarından doğarak Dicle Nehri’ne katılır ve Dicle’nin debisini büyük ölçüde artırır.',
    relatedRiverIds: ['botan', 'dicle'],
  },
  {
    id: 'q-h5',
    packId: 'havzalar',
    topic: 'Sınır Aşan Sular',
    difficulty: 'Orta',
    question: 'Doğu Karadeniz’den doğup Gürcistan topraklarından (Batum) Karadeniz’e dökülen nehir hangisidir?',
    options: ['Harşit', 'Kelkit', 'Çoruh', 'Kura'],
    correctIndex: 2,
    explanation:
      'Çoruh Nehri Erzurum-Bayburt çevresinden doğar, Artvin’den geçerek Gürcistan’ın Batum kenti yakınlarında Karadeniz’e dökülür.',
    relatedRiverIds: ['coruh'],
  },
  {
    id: 'q-h6',
    packId: 'havzalar',
    topic: 'Marmara Havzası',
    difficulty: 'Temel',
    question: 'Güney Marmara’daki suları toplayarak doğrudan Marmara Denizi’ne dökülen başlıca akarsu hangisidir?',
    options: ['Susurluk', 'Bakırçay', 'Meriç', 'Porsuk'],
    correctIndex: 0,
    explanation:
      'Susurluk Çayı (Simav, Nilüfer ve Mustafakemalpaşa kollarıyla) Marmara Denizi Havzası’nın ana akarsuyudur.',
    relatedRiverIds: ['susurluk'],
  },

  // Pack 2: Deltalar & Barajlar
  {
    id: 'q-db1',
    packId: 'delta-baraj',
    topic: 'Delta Eşleştirme',
    difficulty: 'Temel',
    question: 'Aşağıdaki akarsu – delta ovası eşleştirmelerinden hangisi YANLIŞTIR?',
    options: [
      'Kızılırmak — Bafra Deltası',
      'Yeşilırmak — Çarşamba Deltası',
      'Göksu — Silifke Deltası',
      'Gediz — Balat Deltası',
    ],
    correctIndex: 3,
    explanation:
      'Gediz Nehri Menemen Deltası’nı oluşturur. Balat Deltası’nı oluşturan akarsu ise Büyük Menderes’tir.',
    relatedRiverIds: ['gediz', 'buyuk-menderes', 'kizilirmak', 'yesilirmak', 'goksu'],
  },
  {
    id: 'q-db2',
    packId: 'delta-baraj',
    topic: 'Hidroelektrik Barajlar',
    difficulty: 'Orta',
    question: 'Atatürk, Keban, Karakaya ve Birecik barajları hangi akarsuyumuz üzerinde kurulmuştur?',
    options: ['Dicle', 'Fırat', 'Kızılırmak', 'Çoruh'],
    correctIndex: 1,
    explanation:
      'GAP’ın enerji ve sulama omurgasını oluşturan Keban, Karakaya, Atatürk, Birecik ve Karkamış barajları Fırat Nehri üzerindedir.',
    relatedRiverIds: ['firat'],
  },
  {
    id: 'q-db3',
    packId: 'delta-baraj',
    topic: 'Baraj Eşleştirme',
    difficulty: 'Orta',
    question: 'Hasan Uğurlu ve Suat Uğurlu hidroelektrik barajları aşağıdaki akarsulardan hangisi üzerindedir?',
    options: ['Yeşilırmak', 'Kızılırmak', 'Sakarya', 'Seyhan'],
    correctIndex: 0,
    explanation:
      'Samsun ili sınırlarındaki Hasan Uğurlu ve Suat Uğurlu barajları Yeşilırmak üzerinde elektrik üretimi sağlar.',
    relatedRiverIds: ['yesilirmak'],
  },
  {
    id: 'q-db4',
    packId: 'delta-baraj',
    topic: 'KOP ve Su Aktarımı',
    difficulty: 'İleri',
    question: 'Mavi Tünel Projesi ile Konya Ovası’na sulama suyu aktarılan Akdeniz akarsuyu hangisidir?',
    options: ['Aksu', 'Göksu', 'Dalaman', 'Ceyhan'],
    correctIndex: 1,
    explanation:
      'Orta Toroslar’dan doğan Göksu Nehri’nin sularının bir bölümü Mavi Tünel aracılığıyla Konya Kapalı Havzası’na (KOP) aktarılmaktadır.',
    relatedRiverIds: ['goksu'],
  },
  {
    id: 'q-db5',
    packId: 'delta-baraj',
    topic: 'Güneydoğu Barajları',
    difficulty: 'Orta',
    question: 'Ilısu (Veysel Eroğlu) ve Kralkızı barajları hangi nehir üzerinde inşa edilmiştir?',
    options: ['Fırat', 'Dicle', 'Ceyhan', 'Murat'],
    correctIndex: 1,
    explanation:
      'Kralkızı, Dicle, Batman ve Ilısu barajları Dicle Nehri havzasında yer alır.',
    relatedRiverIds: ['dicle'],
  },
  {
    id: 'q-db6',
    packId: 'delta-baraj',
    topic: 'Ege Deltaları',
    difficulty: 'Orta',
    question: 'Taşıdığı alüvyonlarla antik Efes limanının denizden uzaklaşmasına neden olan akarsu hangisidir?',
    options: ['Bakırçay', 'Küçük Menderes', 'Gediz', 'Dalaman'],
    correctIndex: 1,
    explanation:
      'Küçük Menderes Nehri’nin Selçuk ovasında biriktirdiği alüvyonlar, antik Efes limanının zamanla kara içinde kalmasına yol açmıştır.',
    relatedRiverIds: ['kucuk-menderes'],
  },

  // Pack 3: Rejim & Jeomorfoloji
  {
    id: 'q-ro1',
    packId: 'rejim-ozellik',
    topic: 'Coğrafi Bölgeler & Karma Rejim',
    difficulty: 'Orta',
    question: 'İç Anadolu, Ege, Karadeniz ve Marmara olmak üzere dört coğrafi bölgeden geçerek karma rejim özelliği kazanan nehir hangisidir?',
    options: ['Kızılırmak', 'Sakarya', 'Yeşilırmak', 'Susurluk'],
    correctIndex: 1,
    explanation:
      'Sakarya Nehri dört farklı coğrafi bölgeden geçerek farklı iklim koşullarından beslenir ve karma rejimli bir yapı kazanır.',
    relatedRiverIds: ['sakarya'],
  },
  {
    id: 'q-ro2',
    packId: 'rejim-ozellik',
    topic: 'Tektonik Hat ve Akarsu',
    difficulty: 'İleri',
    question: 'Kuzey Anadolu Fay Hattı (KAF) boyunca doğu-batı yönlü tektonik olukta akarak Yeşilırmak’a katılan kol hangisidir?',
    options: ['Porsuk', 'Deliçay', 'Kelkit', 'Harşit'],
    correctIndex: 2,
    explanation:
      'Kelkit Çayı, Kuzey Anadolu Fay Zonu’nun oluşturduğu oluk boyunca akarak Erbaa yakınlarında Yeşilırmak’a katılır.',
    relatedRiverIds: ['kelkit', 'yesilirmak'],
  },
  {
    id: 'q-ro3',
    packId: 'rejim-ozellik',
    topic: 'Akarsu Ulaşımı',
    difficulty: 'Temel',
    question: 'Aşağıdaki akarsulardan hangisinin ağız kesiminde küçük tonajlı gemilerle ulaşım yapılabilmektedir?',
    options: ['Bartın Çayı', 'Filyos Çayı', 'Büyük Menderes', 'Meriç'],
    correctIndex: 0,
    explanation:
      'Bartın Çayı, Karadeniz’e döküldüğü son ~12 kilometrelik bölümde eğimin çok düşmesi sayesinde ulaşıma elverişli tek akarsuyumuzdur.',
    relatedRiverIds: ['bartin'],
  },
  {
    id: 'q-ro4',
    packId: 'rejim-ozellik',
    topic: 'Menderes Oluşumu',
    difficulty: 'Temel',
    question: 'Büyük Menderes ve Gediz gibi Ege akarsularında hidroelektrik potansiyelinin Doğu Anadolu’ya göre düşük olmasının temel sebebi nedir?',
    options: [
      'Yağış miktarının sıfıra yakın olması',
      'Geniş graben ovalarında yatak eğimlerinin az olması',
      'Akarsuların kışın donması',
      'Sularının tamamen yeraltına sızması',
    ],
    correctIndex: 1,
    explanation:
      'Ege akarsuları çöküntü (graben) ovalarında düşük eğimle menderesler çizerek aktıkları için akış hızları ve hidroelektrik enerji potansiyelleri düşüktür.',
    relatedRiverIds: ['buyuk-menderes', 'gediz'],
  },
  {
    id: 'q-ro5',
    packId: 'rejim-ozellik',
    topic: 'Kar Erimesi ve Debi',
    difficulty: 'Orta',
    question: 'Karasu, Murat ve Aras nehirlerinin debilerinin (akım miktarının) ilkbahar sonu ve yaz başında en yüksek seviyeye çıkmasının sebebi nedir?',
    options: [
      'Yaz muson yağışları',
      'Yüksek dağlardaki karların erimesi',
      'Akdeniz cephe yağışları',
      'Karstik obrukların boşalması',
    ],
    correctIndex: 1,
    explanation:
      'Doğu Anadolu’nun yüksek dağlarında kış boyunca biriken karlar ilkbahar-yaz başında eriyerek Karasu, Murat ve Aras’ın debisini zirveye taşır.',
    relatedRiverIds: ['karasu', 'murat', 'aras'],
  },
  {
    id: 'q-ro6',
    packId: 'rejim-ozellik',
    topic: 'Akış Hızı & Enerji',
    difficulty: 'Temel',
    question: 'Ülkemizde akış hızı en yüksek olan ve üzerinde Yusufeli ile Deriner barajlarını barındıran nehir hangisidir?',
    options: ['Fırat', 'Çoruh', 'Kızılırmak', 'Seyhan'],
    correctIndex: 1,
    explanation:
      'Çoruh Nehri çok yüksek eğimli dar vadilerden aktığı için Türkiye’nin akış hızı en yüksek akarsuyudur.',
    relatedRiverIds: ['coruh'],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  ...ALL_OSYM_QUIZ_QUESTIONS,
  ...RIVER_QUIZ_QUESTIONS,
];
