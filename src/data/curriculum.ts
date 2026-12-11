import type { LearningUnit } from '../types/geography';

export const LEARNING_UNITS: LearningUnit[] = [
  {
    id: 'unit-genel-ozellikler',
    order: '01',
    title: 'Türkiye Akarsularının Genel Özellikleri',
    subtitle: 'Denge profili, akış hızı, rejim ve hidroelektrik potansiyel',
    durationMin: 6,
    targetBasin: 'tumu',
    highlightRiverIds: ['kizilirmak', 'coruh', 'bartin', 'firat'],
    summary:
      'Türkiye genç oluşumlu, yüksek ve engebeli bir araziye sahiptir. Bu jeomorfolojik yapı akarsularımızın henüz denge profiline ulaşmamasına, hızlı akmasına ve derin vadiler oymasına yol açar.',
    keyPoints: [
      {
        heading: 'Denge Profiline Ulaşmamış Yataklar',
        detail:
          '3. ve 4. jeolojik zamanlardaki toptan yükselme nedeniyle yatak eğimleri fazladır. Bu durum aşındırma gücünü ve hidroelektrik enerji potansiyelini artırır.',
      },
      {
        heading: 'Ulaşıma Elverişlilik ve İstisna',
        detail:
          'Yüksek eğim ve düzensiz rejim sebebiyle Türkiye akarsularında genel olarak ulaşım yapılmaz. Yalnızca Bartın Çayı’nın denize dökülen son ~12 km’lik ağız kesiminde küçük tonajlı gemilerle ulaşım yapılabilir.',
      },
      {
        heading: 'Boyları Kısa, Havzaları Çeşitli',
        detail:
          'Üç tarafın denizlerle çevrili olması ve kıyı dağlarının uzanışı nedeniyle akarsuların çoğu kısa boyludur. Yalnızca Kızılırmak, Sakarya ve Fırat gibi nehirler iç kesimleri geçerek uzun yol kat eder.',
      },
    ],
    examSpotlight:
      'YKS-TYT ve KPSS’de en sık sorulan ilişki: "Denge profiline ulaşmamış olmak" = yüksek eğim + hızlı akış + yüksek hidroelektrik potansiyel + ulaşıma elverişsizlik.',
    conceptChecks: [
      {
        id: 'u1-q1',
        question: 'Türkiye akarsularının genelinde ulaşım yapılamamasının temel nedeni aşağıdakilerden hangisidir?',
        options: [
          'Denge profiline ulaşmamış olmaları ve rejimlerinin düzensiz olması',
          'Kış aylarında tamamen donmaları',
          'Tüm akarsuların kapalı havzalarda yer alması',
          'Akarsu sularının aşırı tuzlu olması',
        ],
        correctIndex: 0,
        explanation:
          'Yatak eğiminin fazla (denge profilinden uzak) olması ve mevsimlik su seviyesi dalgalanmaları ulaşıma engel olur. Bartın Çayı’nın ağız kesimi tek istisnadır.',
      },
      {
        id: 'u1-q2',
        question: 'Ağız kısmında küçük tonajlı gemilerle ulaşım yapılabilen tek akarsuyumuz hangisidir?',
        options: ['Kızılırmak', 'Bartın Çayı', 'Büyük Menderes', 'Çoruh'],
        correctIndex: 1,
        explanation:
          'Bartın Çayı’nın Karadeniz’e döküldüğü son bölümde eğim çok azalır ve derinlik ulaşım için elverişli hale gelir.',
      },
    ],
  },
  {
    id: 'unit-karadeniz-havzasi',
    order: '02',
    title: 'Karadeniz Havzası Akarsuları',
    subtitle: 'Kızılırmak, Yeşilırmak, Sakarya, Çoruh ve Batı Karadeniz',
    durationMin: 8,
    targetBasin: 'karadeniz',
    highlightRiverIds: ['kizilirmak', 'yesilirmak', 'sakarya', 'coruh', 'filyos', 'bartin', 'kelkit', 'harsit', 'porsuk', 'delicay', 'devrez', 'gokirmak', 'cekerek'],
    coverImage: '/src/assets/images/unit_karadeniz_delta_1795796684957.jpg',
    summary:
      'Karadeniz Havzası, Türkiye’de en fazla su toplayan ve en uzun akarsuların yer aldığı açık havzadır. Kuzey Anadolu Dağları’nı boğaz vadilerle yaran bu nehirler, Orta Karadeniz’de verimli deltalar oluşturur.',
    keyPoints: [
      {
        heading: 'Kızılırmak ve Yeşilırmak Deltaları',
        detail:
          'Kızılırmak (1.355 km) ülke sınırlarımız içindeki en uzun nehirdir ve Bafra Deltası’nı oluşturur. Yeşilırmak ise Kelkit koluyla birleşerek Çarşamba Deltası’nı meydana getirir.',
      },
      {
        heading: 'Dört Bölge Geçen Sakarya',
        detail:
          'Sakarya Nehri (Porsuk kolu dahil) İç Anadolu, Ege, Karadeniz ve Marmara bölgelerinden geçerek farklı iklimlerin etkisinde karma rejim kazanır.',
      },
      {
        heading: 'Doğu Karadeniz’in Hızlı Akarsuları',
        detail:
          'Çoruh, ülkemizin en hızlı akan nehridir; üzerinde Türkiye’nin en yüksek barajları olan Yusufeli ve Deriner bulunur. Batum’dan (Gürcistan) Karadeniz’e dökülür.',
      },
    ],
    examSpotlight:
      'Orta Karadeniz’de dağların yükseltisinin azalması ve kıyı gerisinde kalması sayesinde Bafra ve Çarşamba deltaları gelişmiştir; Doğu Karadeniz’de ise kıta sahanlığı dar olduğu için büyük delta oluşmaz.',
    conceptChecks: [
      {
        id: 'u2-q1',
        question: 'Sınırlarımız içinde doğup yine sınırlarımız içinde denize dökülen en uzun akarsuyumuz ve oluşturduğu delta hangisidir?',
        options: [
          'Yeşilırmak — Çarşamba Deltası',
          'Kızılırmak — Bafra Deltası',
          'Fırat — Çukurova Deltası',
          'Sakarya — Karasu Deltası',
        ],
        correctIndex: 1,
        explanation:
          'Kızılırmak 1.355 km uzunluğuyla tamamen Türkiye sınırları içinde akan en uzun nehirdir ve Samsun’da Bafra Deltası’nı oluşturur.',
      },
      {
        id: 'u2-q2',
        question: 'Yusufeli ve Deriner gibi çok yüksek gövdeli barajlar hangi akarsu üzerinde yer alır?',
        options: ['Filyos', 'Harşit', 'Çoruh', 'Porsuk'],
        correctIndex: 2,
        explanation:
          'Çoruh Nehri dar ve derin V profilli vadilerde çok hızlı aktığı için hidroelektrik enerjisi üretiminde dev barajlara ev sahipliği yapar.',
      },
    ],
  },
  {
    id: 'unit-ege-marmara',
    order: '03',
    title: 'Ege ve Marmara Havzaları',
    subtitle: 'Graben ovaları, menderesler ve sınır nehri Meriç',
    durationMin: 7,
    targetBasin: 'ege',
    highlightRiverIds: ['meric', 'ergene', 'susurluk', 'bakircay', 'gediz', 'kucuk-menderes', 'buyuk-menderes'],
    coverImage: '/src/assets/images/unit_ege_menderes_1795796702024.jpg',
    summary:
      'Ege’de dağların kıyıya dik uzanması nedeniyle akarsular geniş tektonik çöküntü (graben) ovalarında düşük eğimle akar. Bu yüzden boyları uzar, menderesler çizer ve kıyıya bol alüvyon taşırlar.',
    keyPoints: [
      {
        heading: 'Kuzeyden Güneye Ege Graben Akarsuları',
        detail:
          'Sırasıyla Bakırçay, Gediz, Küçük Menderes ve Büyük Menderes graben tabanlarında akar. Eğimleri az olduğu için hidroelektrik potansiyelleri diğer bölgelere göre düşüktür.',
      },
      {
        heading: 'Alüvyon Birikimi ve Antik Limanlar',
        detail:
          'Gediz (Menemen), Küçük Menderes (Selçuk/Efes) ve Büyük Menderes (Balat/Milet) taşıdıkları alüvyonlarla deniz kıyısını doldurarak antik limanları içeride bırakmıştır.',
      },
      {
        heading: 'Meriç, Ergene ve Susurluk Farkı',
        detail:
          'Bulgaristan’dan doğan Meriç, Yunanistan sınırımızı çizer ve Ergene kolunu alarak Ege’ye dökülür. Marmara Denizi’ne dökülen en büyük akarsu ise Susurluk’tur.',
      },
    ],
    examSpotlight:
      'Menderes çizen bir akarsuda: yatak eğimi azalmıştır, boyu uzamıştır, akış hızı düşmüştür ve hem aşındırma (çarpan kıyı) hem biriktirme (yığınak kıyı) bir arada görülür.',
    conceptChecks: [
      {
        id: 'u3-q1',
        question: 'Kuzeyden güneye doğru Ege Bölgesi’nin dört büyük graben akarsuyu hangi seçenekte doğru sıralanmıştır?',
        options: [
          'Gediz — Bakırçay — Büyük Menderes — Küçük Menderes',
          'Bakırçay — Gediz — Küçük Menderes — Büyük Menderes',
          'Büyük Menderes — Küçük Menderes — Gediz — Bakırçay',
          'Meriç — Gediz — Bakırçay — Susurluk',
        ],
        correctIndex: 1,
        explanation:
          'Kuzeyden güneye doğru doğru sıralama Bakırçay, Gediz, Küçük Menderes ve Büyük Menderes şeklindedir.',
      },
      {
        id: 'u3-q2',
        question: 'Trakya iç kesimini sulayan Ergene Nehri hangi deniz havzasına dahildir?',
        options: ['Karadeniz Havzası', 'Marmara Havzası', 'Ege Denizi Havzası', 'Kapalı Havza'],
        correctIndex: 2,
        explanation:
          'Ergene, Marmara Bölgesi’nde akmasına rağmen Meriç Nehri’ne katılarak Ege Denizi’ne döküldüğü için Ege Havzası’ndadır.',
      },
    ],
  },
  {
    id: 'unit-akdeniz-havzasi',
    order: '04',
    title: 'Akdeniz Havzası ve Karstik Beslenme',
    subtitle: 'Seyhan, Ceyhan, Göksu, Aksu, Köprü, Manavgat, Tarsus, Eşen ve Asi',
    durationMin: 7,
    targetBasin: 'akdeniz',
    highlightRiverIds: ['dalaman', 'esen', 'aksu', 'kopru', 'manavgat', 'goksu', 'tarsus', 'seyhan', 'zamanti', 'ceyhan', 'asi'],
    summary:
      'Toros Dağları’nın güney yamaçlarından doğan Akdeniz akarsuları kış yağmurları ve yeraltı karstik kaynaklarıyla beslenir. Doğu kesimde Türkiye’nin en büyük delta ovası olan Çukurova uzanır.',
    keyPoints: [
      {
        heading: 'Çukurova ve Silifke Deltaları',
        detail:
          'Seyhan ve Ceyhan nehirleri Türkiye’nin en geniş delta ovası Çukurova’yı; Göksu Nehri ise Silifke Deltası’nı oluşturur.',
      },
      {
        heading: 'Karstik Kaynakların Rolü',
        detail:
          'Batı ve Orta Toroslar’daki kalker (kireçtaşı) yapısı nedeniyle Aksu ve Göksu gibi akarsular yaz kuraklığında bile karstik kaynaklardan beslenerek tamamen kurumaz.',
      },
      {
        heading: 'Güneyden Gelen Asi Nehri',
        detail:
          'Lübnan’dan doğup Suriye üzerinden Hatay’a giren Asi Nehri, Samandağ’dan Akdeniz’e dökülür; Meriç ile birlikte dışarıdan doğup ülkemizden denize ulaşan iki nehirden biridir.',
      },
    ],
    examSpotlight:
      'Antalya Körfezi çevresindeki akarsular (Aksu, Manavgat) neden büyük delta oluşturamaz? Çünkü karstik arazide su kayaçları kimyasal olarak eritir, mekanik alüvyon taşınımı azdır ve kıyı derindir.',
    conceptChecks: [
      {
        id: 'u4-q1',
        question: 'Türkiye’nin en büyük delta ovası olan Çukurova’yı oluşturan iki akarsu hangileridir?',
        options: [
          'Göksu ve Aksu',
          'Seyhan ve Ceyhan',
          'Dalaman ve Asi',
          'Kızılırmak ve Yeşilırmak',
        ],
        correctIndex: 1,
        explanation:
          'Seyhan ve Ceyhan nehirlerinin taşıdığı verimli alüvyonlar Adana’da Çukurova Deltası’nı oluşturmuştur.',
      },
      {
        id: 'u4-q2',
        question: 'Lübnan’dan doğup Suriye üzerinden Hatay’a girerek Akdeniz’e dökülen akarsu hangisidir?',
        options: ['Göksu', 'Ceyhan', 'Asi', 'Dalaman'],
        correctIndex: 2,
        explanation:
          'Asi Nehri güneyden kuzeye akarak Hatay’dan Türkiye’ye girer ve Samandağ’dan Akdeniz’e dökülür.',
      },
    ],
  },
  {
    id: 'unit-basra-hazar',
    order: '05',
    title: 'Basra ve Hazar Havzaları (Sınır Aşan Sular)',
    subtitle: 'Fırat, Dicle, Karasu, Murat, Peri, Uluçay, Zap, Aras ve Kura',
    durationMin: 8,
    targetBasin: 'basra',
    highlightRiverIds: ['firat', 'dicle', 'karasu', 'murat', 'peri', 'botan', 'zap', 'aras', 'kura'],
    coverImage: '/src/assets/images/unit_firat_dam_canyon_1795796683591.jpg',
    summary:
      'Doğu Anadolu’nun yüksek dağlarından kar erimeleriyle doğan nehirler ülkemizin en büyük hidroelektrik ve sulama projelerini besler. Bu havzadaki tüm ana nehirler sınır aşan su statüsündedir.',
    keyPoints: [
      {
        heading: 'Fırat Sistemi (Karasu + Murat + Peri)',
        detail:
          'Erzurum’dan doğan Karasu ile Ağrı’dan doğan Murat, Peri kolunun da katkısıyla Keban’da birleşerek Fırat’ı oluşturur. Fırat, Türkiye’nin su taşıma kapasitesi (debisi) en yüksek nehridir.',
      },
      {
        heading: 'Dicle, Uluçay, Zap ve GAP Barajları',
        detail:
          'Elazığ’dan doğan Dicle, Siirt’te Uluçay ve Hakkâri’den gelen Zap kollarıyla beslenerek Irak’a geçer. Fırat üzerinde Keban, Karakaya, Atatürk ve Birecik; Dicle üzerinde ise Ilısu Barajı yer alır.',
      },
      {
        heading: 'Hazar Kapalı Havzası: Aras ve Kura',
        detail:
          'Erzurum’dan doğan Aras ile Ardahan’dan doğan Kura, ülkemiz sınırlarını terk ederek açık okyanus bağlantısı olmayan Hazar Denizi’ne dökülür.',
      },
    ],
    examSpotlight:
      'Türkiye’den doğup yurt dışında denize/göle dökülen 5 büyük sınır aşan akarsu: Fırat, Dicle (Basra), Çoruh (Karadeniz/Gürcistan), Aras ve Kura (Hazar).',
    conceptChecks: [
      {
        id: 'u5-q1',
        question: 'Keban yakınlarında birleşerek Fırat Nehri’ni oluşturan iki ana kol hangileridir?',
        options: [
          'Aras ve Kura',
          'Karasu ve Murat',
          'Dicle ve Uluçay',
          'Seyhan ve Ceyhan',
        ],
        correctIndex: 1,
        explanation:
          'Kuzeyden gelen Karasu ile doğudan gelen Murat nehirleri Keban Baraj Gölü’nde birleşerek Fırat’ı meydana getirir.',
      },
      {
        id: 'u5-q2',
        question: 'Aşağıdaki akarsu çiftlerinden hangisi Hazar Kapalı Havzası’na dökülür?',
        options: [
          'Fırat ve Dicle',
          'Çoruh ve Harşit',
          'Aras ve Kura',
          'Meriç ve Asi',
        ],
        correctIndex: 2,
        explanation:
          'Aras ve Kura nehirleri Kafkasya üzerinden açık denizle bağlantısı bulunmayan Hazar Denizi’ne ulaşır.',
      },
    ],
  },
  {
    id: 'unit-deltalar-barajlar',
    order: '06',
    title: 'Deltalar, Barajlar ve Sınav Stratejisi',
    subtitle: 'YKS-TYT ve KPSS için kritik akarsu-baraj-delta eşleştirmeleri',
    durationMin: 6,
    targetBasin: 'tumu',
    highlightRiverIds: ['kizilirmak', 'yesilirmak', 'seyhan', 'ceyhan', 'goksu', 'firat', 'dicle', 'coruh'],
    summary:
      'Coğrafya sınavlarında akarsuların haritadaki yerinin yanı sıra hangi barajın hangi nehir üzerinde olduğu ve delta oluşum şartları doğrudan ayırt edici sorular olarak gelir.',
    keyPoints: [
      {
        heading: 'Delta Oluşumu İçin 4 Altın Şart',
        detail:
          '1) Kıta sahanlığı geniş (kıyı sığ) olmalı, 2) Gel-git genliği az olmalı, 3) Akarsu bol alüvyon taşımalı, 4) Güçlü kıyı akıntısı bulunmamalıdır.',
      },
      {
        heading: 'Kritik Baraj Eşleştirmeleri',
        detail:
          'Fırat: Atatürk, Keban, Karakaya, Birecik • Kızılırmak: Hirfanlı, Altınkaya • Yeşilırmak: Hasan Uğurlu, Suat Uğurlu • Çoruh: Yusufeli, Deriner • Dicle: Ilısu • Gediz: Demirköprü.',
      },
      {
        heading: 'Rejim Tiplerini Ayırt Etme',
        detail:
          'Karadeniz akarsuları (Bartın, Filyos, Harşit) düzenli rejime yakın; Ege ve Akdeniz akarsuları kış yağışlı düzensiz; Doğu Anadolu akarsuları (Aras, Murat, Karasu) kar erimesiyle ilkbaharda kabaran düzensiz; Kızılırmak, Sakarya ve Fırat ise karma rejimlidir.',
      },
    ],
    examSpotlight:
      'Kıyı derinliği ve güçlü gel-git delta oluşumunu engeller. Türkiye iç denizlere (Akdeniz, Karadeniz) kıyısı olduğu için gel-git genliği düşüktür; bu da delta oluşumunu kolaylaştırır.',
    conceptChecks: [
      {
        id: 'u6-q1',
        question: 'Hirfanlı ve Altınkaya barajları aşağıdaki akarsulardan hangisi üzerinde inşa edilmiştir?',
        options: ['Sakarya', 'Kızılırmak', 'Yeşilırmak', 'Fırat'],
        correctIndex: 1,
        explanation:
          'Hirfanlı, Kesikköprü, Kapulukaya, Altınkaya ve Derbent barajları Kızılırmak üzerinde yer alır.',
      },
      {
        id: 'u6-q2',
        question: 'Aşağıdakilerden hangisi bir kıyıda delta ovası oluşmasını ZORLAŞTIRAN bir etmendir?',
        options: [
          'Kıta sahanlığının geniş olması',
          'Gel-git genliğinin az olması',
          'Akarsuyun bol alüvyon taşıması',
          'Kıyıda güçlü akıntıların ve derin deniz çukurlarının bulunması',
        ],
        correctIndex: 3,
        explanation:
          'Güçlü kıyı akıntıları ve derin kıyı yapısı taşınan alüvyonların birikmesini engelleyerek delta oluşumunu zorlaştırır.',
      },
    ],
  },
];
