import type { ExamPack, QuizQuestion } from '../types/geography';

export const OSYM_GENERAL_EXAM_PACKS: ExamPack[] = [
  {
    id: 'osym-doga-konum-harita',
    title: 'Çıkmış Sorular — Doğa-İnsan, Konum, Dünya’nın Hareketleri ve Harita',
    subtitle:
      'Coğrafyanın alt dalları, mutlak-göreceli konum, eksen eğikliği, yerel saat, izohipsler ve projeksiyonlar',
    examAlignment: 'TYT / MSÜ / YGS',
    durationMin: 10,
    questionCount: 8,
    category: 'osym',
  },
  {
    id: 'osym-iklim-bitki',
    title: 'Çıkmış Sorular — Atmosfer, İklim Bilgisi ve Bitki Örtüsü',
    subtitle:
      'Atmosfer katmanları, basınç-rüzgarlar, yağış tipleri, büyük iklim kuşakları, Türkiye iklimi ve doğal bitki örtüsü',
    examAlignment: 'TYT / AYT / MSÜ',
    durationMin: 10,
    questionCount: 8,
    category: 'osym',
  },
  {
    id: 'osym-kuvvetler-afetler',
    title: 'Çıkmış Sorular — İç-Dış Kuvvetler, Toprak Tipleri ve Doğal Afetler',
    subtitle:
      'Levha tektoniği, jeolojik zamanlar, rüzgar-buzul-dalga şekilleri, zonal-azonal topraklar ve afet yönetimi',
    examAlignment: 'TYT / AYT / YGS',
    durationMin: 10,
    questionCount: 8,
    category: 'osym',
  },
  {
    id: 'osym-nufus-yerlesme',
    title: 'Çıkmış Sorular — Nüfus Piramitleri, Göçler ve Yerleşme',
    subtitle:
      'Demografik dönüşüm, nüfus artış hızı, Türkiye’nin nüfus politikaları, göç nedenleri ve şehir fonksiyonları',
    examAlignment: 'TYT / AYT / MSÜ',
    durationMin: 10,
    questionCount: 8,
    category: 'osym',
  },
  {
    id: 'osym-turkiye-ekonomi',
    title: 'Çıkmış Sorular — Türkiye Ekonomisi: Tarım, Maden, Enerji, Sanayi ve Turizm',
    subtitle:
      'Tarım ürünleri, yer altı kaynakları, yenilenebilir enerji, GAP-KOP-DOKAP projeleri, ulaşım ve kültür turizmi',
    examAlignment: 'AYT / LYS',
    durationMin: 10,
    questionCount: 8,
    category: 'osym',
  },
  {
    id: 'osym-kuresel-cevre-orgutler',
    title: 'Çıkmış Sorular — Ekosistem, Madde Döngüleri, Örgütler ve Çevre Sorunları',
    subtitle:
      'Biyoçeşitlilik, karbon-azot döngüsü, BM-NATO-AB-OPEC-OECD, küresel iklim değişikliği ve sürdürülebilirlik',
    examAlignment: 'AYT / TYT / LYS',
    durationMin: 10,
    questionCount: 8,
    category: 'osym',
  },
];

export const OSYM_GENERAL_QUIZ_QUESTIONS: QuizQuestion[] = [
  // =========================================================================
  // PACK 5: Doğa-İnsan, Konum, Dünya’nın Hareketleri ve Harita Bilgisi (8 Soru)
  // =========================================================================
  {
    id: 'osym-dk-1',
    packId: 'osym-doga-konum-harita',
    examSource: '2022 TYT',
    topic: 'Doğa ve İnsan · Coğrafyanın Alt Dalları',
    difficulty: 'Temel',
    question:
      'Karstik bölgelerde yüzeyde birbirine yakın çok sayıda dolinin bir arada bulunması “delikli karst”, tropikal bölgelerde koni şekilli karstik tepelerin yaygın olması ise “kuleli karst” olarak adlandırılır. Bu yer şekillerinin oluşumunu ve dağılışını inceleyen fiziki coğrafyanın alt dalı hangisidir?',
    options: [
      'Klimatoloji',
      'Hidrografya',
      'Jeomorfoloji',
      'Biyocoğrafya',
      'Kartografya',
    ],
    correctIndex: 2,
    explanation:
      'Yeryüzü şekillerinin (karstik şekiller, dağlar, vadiler, ovalar, platolar) oluşumunu, gelişimini ve dağılışını inceleyen fiziki coğrafya alt dalı jeomorfolojidir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-dk-2',
    packId: 'osym-doga-konum-harita',
    examSource: '2019 TYT',
    topic: 'Doğa ve İnsan · Doğal Ortam Etkileşimi',
    difficulty: 'Temel',
    question:
      'Aşağıdaki insan faaliyetlerinden hangisi doğal çevrenin insan yaşamı üzerindeki etkisine örnek olarak gösterilebilir?',
    options: [
      'Hollanda’da denizden setlerle tarım alanları (polder) kazanılması',
      'Marmaray ve Avrasya Tüneli ile İstanbul Boğazı’nın altından geçilmesi',
      'Sibirya ve Kanada’nın kuzeyinde soğuk iklim nedeniyle yerleşmelerin seyrek olması',
      'Süveyş ve Panama kanallarının açılarak deniz yollarının kısaltılması',
      'Kurak tarım alanlarına baraj ve kanallarla sulama suyu taşınması',
    ],
    correctIndex: 2,
    explanation:
      'Soğuk iklim koşullarının nüfus ve yerleşmeyi kısıtlaması doğanın insana etkisidir. Diğer dört seçenekte ise insanın teknoloji ve mühendislik yoluyla doğayı değiştirmesi söz konusudur.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-dk-3',
    packId: 'osym-doga-konum-harita',
    examSource: '2020 TYT',
    topic: 'Harita Bilgisi · İzohips (Eş Yükselti) Eğrileri',
    difficulty: 'Orta',
    question:
      'Bir topoğrafya haritasında izohips (eş yükselti) eğrilerinin birbirine çok yaklaştığı ve akarsuyu keserken yükseltinin arttığı yöne doğru “V” biçiminde büklüm yaptığı bir kesimle ilgili aşağıdakilerden hangisi kesinlikle doğrudur?',
    options: [
      'Arazide eğim çok azalmış ve geniş bir delta ovası oluşmuştur.',
      'Eğim fazladır ve akarsu derin bir vadi içinde akmaktadır.',
      'Bu kesimde mutlaka kapalı bir çukur (krater veya obruk) bulunur.',
      'Haritanın ölçeği kesinlikle 1/1.000.000’dan küçüktür.',
      'Deniz kıyısında falez oluşumu imkânsızdır.',
    ],
    correctIndex: 1,
    explanation:
      'İzohipslerin sıklaşması eğimin arttığını, eğrilerin akarsu boyunca yükseltinin arttığı yöne “V” çizmesi ise vadi tabanını gösterir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-dk-4',
    packId: 'osym-doga-konum-harita',
    examSource: '2018 TYT',
    topic: 'Harita Bilgisi · Ölçek ve Projeksiyonlar',
    difficulty: 'Orta',
    question:
      'Dünya’nın küresel şeklinden dolayı harita çizimlerinde oluşan bozulmaları en aza indirmek için farklı projeksiyon yöntemleri kullanılır. Ekvator ve çevresindeki ülkelerin (ör. Brezilya, Endonezya) en az bozulmayla çizilebildiği, kutuplara doğru ise alan bozulmasının büyüdüğü projeksiyon yöntemi hangisidir?',
    options: [
      'Silindirik (Merkatör) projeksiyon',
      'Konik projeksiyon',
      'Düzlem (Azimutal) projeksiyon',
      'İzohips projeksiyonu',
      'Kabartma yöntemi',
    ],
    correctIndex: 0,
    explanation:
      'Silindirik projeksiyonda silindir Ekvator’a teğet olduğu için Ekvator çevresi gerçeğe çok yakın çizilir; kutuplara gidildikçe alanlar (ör. Grönland) olduğundan çok büyük görünür.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-dk-5',
    packId: 'osym-doga-konum-harita',
    examSource: '2021 MSÜ',
    topic: 'Coğrafi Konum · Türkiye’nin Mutlak (Matematik) Konumu',
    difficulty: 'Temel',
    question:
      'Türkiye 36°–42° kuzey paralelleri ile 26°–45° doğu meridyenleri arasında yer alır. Aşağıdakilerden hangisi Türkiye’nin yalnızca MUTLAK (matematik) konumunun bir sonucudur?',
    options: [
      'Aynı anda farklı mevsim özelliklerinin yaşanması',
      'Dağların güney yamaçlarının yıl boyunca bakı etkisiyle daha fazla güneşlenmesi',
      'Batıdan doğuya doğru yükseltinin artmasına bağlı sıcaklığın düşmesi',
      'Üç tarafının denizlerle çevrili olması ve boğazlara sahip olması',
      'Maden çeşitliliğinin ve jeotermal kaynakların zengin olması',
    ],
    correctIndex: 1,
    explanation:
      'Türkiye Yengeç Dönencesi’nin kuzeyinde yer aldığı için güneş ışınlarını yıl boyunca güneyden alır ve dağların güney yamaçları bakı konumundadır. Bu doğrudan enlem (mutlak konum) sonucudur.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-dk-6',
    packId: 'osym-doga-konum-harita',
    examSource: '2017 YGS',
    topic: 'Dünya’nın Hareketleri · Eksen Eğikliği ve 21 Haziran',
    difficulty: 'Orta',
    question:
      '21 Haziran tarihinde Türkiye’de bulunan bir gözlemci gün boyunca aşağıdaki durumlardan hangisini gözlemler?',
    options: [
      'Güneş ışınlarının öğle vakti 90° açıyla dik gelmesini',
      'Yıl içindeki en uzun gündüzün ve en kısa gecenin yaşanmasını',
      'Kuzeye doğru gidildikçe gündüz süresinin kısalmasını',
      'Gece ve gündüz sürelerinin tüm enlemlerde eşit olmasını',
      'Gölge boylarının yıl içindeki en uzun değerine ulaşmasını',
    ],
    correctIndex: 1,
    explanation:
      '21 Haziran yaz gündönümünde güneş ışınları Yengeç Dönencesi’ne dik gelir; Kuzey Yarım Küre’deki Türkiye’de yılın en uzun gündüzü yaşanır ve kuzeye (Sinop’a) gidildikçe gündüz süresi uzar.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-dk-7',
    packId: 'osym-doga-konum-harita',
    examSource: '2016 YGS',
    topic: 'Coğrafi Koordinatlar · Yerel Saat ve Meridyen',
    difficulty: 'Orta',
    question:
      '26° Doğu meridyenindeki Gökçeada ile 45° Doğu meridyenindeki Iğdır arasında 19 meridyenlik fark bulunmaktadır. Iğdır’da güneşin Gökçeada’dan 76 dakika daha önce doğup batmasının temel nedeni aşağıdakilerden hangisidir?',
    options: [
      'Iğdır’ın yükseltisinin Gökçeada’dan fazla olması',
      'Dünya’nın kendi ekseni etrafında batıdan doğuya doğru dönmesi',
      'Türkiye’nin Kuzey Yarım Küre’de yer alması',
      'Dünya’nın Güneş etrafındaki yörüngesinin elips olması',
      'Iğdır’da karasal iklimin etkili olması',
    ],
    correctIndex: 1,
    explanation:
      'Dünya batıdan doğuya doğru döndüğü için doğudaki merkezler Güneş’in karşısından daha erken geçer; her meridyen arası 4 dakika olduğundan 19 × 4 = 76 dakikalık yerel saat farkı doğar.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-dk-8',
    packId: 'osym-doga-konum-harita',
    examSource: '2015 YGS',
    topic: 'Dünya’nın Şekli · Enlem Etkisi',
    difficulty: 'Temel',
    question:
      'Ekvator’dan kutuplara doğru gidildikçe aşağıdakilerden hangisinin ARTMASI beklenir?',
    options: [
      'Dünya’nın çizgisel dönüş hızı',
      'Deniz sularının tuzluluk oranı',
      'Kalıcı kar alt sınırı yükseltisi',
      'Gece ile gündüz süresi arasındaki zaman farkı',
      'Güneş ışınlarının yere düşme açısı',
    ],
    correctIndex: 3,
    explanation:
      'Ekvator’da yıl boyunca 12 saat gece – 12 saat gündüz yaşanır (fark 0). Kutuplara doğru gidildikçe eksen eğikliğine bağlı gece-gündüz süre farkı artar ve kutup noktalarında 6 aya ulaşır.',
    relatedRiverIds: [],
  },

  // =========================================================================
  // PACK 6: Atmosfer, İklim Bilgisi ve Doğal Bitki Örtüsü (8 Soru)
  // =========================================================================
  {
    id: 'osym-ib-1',
    packId: 'osym-iklim-bitki',
    examSource: '2024 TYT',
    topic: 'Atmosfer ve İklim · Atmosfer Katmanları',
    difficulty: 'Temel',
    question:
      'Su buharının neredeyse tamamını barındırması nedeniyle yağış, rüzgar, sis ve bulutluluk gibi iklim olaylarının gerçekleştiği ve yerden yükseldikçe sıcaklığın her 100 metrede yaklaşık 0,5 °C azaldığı atmosfer katmanı hangisidir?',
    options: [
      'Troposfer',
      'Stratosfer',
      'Mezosfer',
      'Termosfer',
      'Ekzosfer',
    ],
    correctIndex: 0,
    explanation:
      'Troposfer atmosferin en alt ve en yoğun katmanıdır; su buharının tamamına yakını burada bulunduğu için hava ve iklim olayları yalnızca troposferde gerçekleşir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ib-2',
    packId: 'osym-iklim-bitki',
    examSource: '2023 TYT',
    topic: 'İklim Bilgisi · Bağıl Nem ve Yağış Oluşumu',
    difficulty: 'Orta',
    question:
      'Hava kütlesinin taşıyabileceği en fazla nem miktarına (maksimum nem) sıcaklıkla doğru orantılı olarak ulaşılır. Buna göre, mutlak nemi değişmeyen bir hava kütlesinin sıcaklığı hızla düşürülürse aşağıdakilerden hangisi gerçekleşir?',
    options: [
      'Maksimum nem artar ve hava kuraklaşır.',
      'Bağıl nem artar; %100’ü aştığında yoğunlaşma ve yağış başlar.',
      'Nem açığı sürekli büyür.',
      'Buharlaşma şiddeti en üst düzeye çıkar.',
      'Hava kütlesi alçalarak fön etkisi oluşturur.',
    ],
    correctIndex: 1,
    explanation:
      'Sıcaklık düştükçe havanın taşıyabileceği maksimum nem azalır; mutlak nem sabit kaldığından bağıl nem hızla yükselir ve %100 doyma noktasını aşınca yoğunlaşma (bulut, sis, yağış) başlar.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ib-3',
    packId: 'osym-iklim-bitki',
    examSource: '2021 TYT',
    topic: 'Büyük İklim Tipleri · Akdeniz İklimi Dağılışı',
    difficulty: 'Orta',
    question:
      'Yazları sıcak ve kurak, kışları ılık ve yağışlı geçen Akdeniz iklimi ile maki bitki örtüsü yalnızca Akdeniz havzasında değil, 30°–40° enlemleri çevresindeki diğer kıtalarda da görülür. Aşağıdaki yerlerden hangisinde Akdeniz iklimi GÖRÜLMEZ?',
    options: [
      'ABD’nin Kaliforniya kıyıları',
      'Orta Şili kıyıları',
      'Güney Afrika’nın Kap Bölgesi',
      'Avustralya’nın güneybatı ve güneydoğu kıyıları',
      'Güneydoğu Asya’daki Hindistan ve Bangladeş kıyıları',
    ],
    correctIndex: 4,
    explanation:
      'Hindistan ve Bangladeş kıyılarında yazları aşırı yağışlı Muson iklimi görülür. Akdeniz havzası, Kaliforniya, Orta Şili, Kap Bölgesi ve Güney Avustralya ise Akdeniz ikliminin 5 klasik sahasıdır.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ib-4',
    packId: 'osym-iklim-bitki',
    examSource: '2022 MSÜ',
    topic: 'Rüzgarlar · Fön Rüzgarı ve Mikroklima',
    difficulty: 'Orta',
    question:
      'Bir dağ yamacını aşıp diğer yamaçtan aşağıya doğru alçalan hava kütlesi sürtünme ve sıkışma etkisiyle her 100 metrede yaklaşık 1 °C ısınarak kurutucu etki yapar. Doğu Karadeniz kıyılarında Rize çevresinde turunçgil yetişebilmesinde ve kışın ani kar erimelerinde etkili olan bu yerel rüzgar hangisidir?',
    options: [
      'Poyraz',
      'Karayel',
      'Fön rüzgarı',
      'Yıldız',
      'Etezyen',
    ],
    correctIndex: 2,
    explanation:
      'Kaçkar ve Doğu Karadeniz dağlarından kıyıya inen fön rüzgarları kış sıcaklıklarını artırarak Rize çevresinde turunçgil ve kivi yetişmesine olanak tanıyan mikroklima koşulları yaratır.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ib-5',
    packId: 'osym-iklim-bitki',
    examSource: '2024 TYT',
    topic: 'Türkiye’nin Bitki Örtüsü · Maki, Bozkır ve Ormanlar',
    difficulty: 'Orta',
    question:
      'Türkiye’de doğal bitki örtüsünün dağılışı iklim ve yer şekillerine bağlı olarak büyük çeşitlilik gösterir. Kızılçam ormanlarının tahrip edildiği Akdeniz ve Ege kıyılarında gelişen kısa boylu, daima yeşil ve kuraklığa dayanıklı çalı topluluğu aşağıdakilerden hangisidir?',
    options: [
      'Tayga (Boreal) ormanları',
      'Maki',
      'Tundra',
      'Savan',
      'Alpin çayır',
    ],
    correctIndex: 1,
    explanation:
      'Maki (zeytin, defne, zakkum, kocayemiş, mersin, keçiboynuzu), Akdeniz ikliminde kızılçam ormanlarının tahribiyle yaygınlaşan, yaprakları tüylü/cilalı kurakçıl çalı topluluğudur.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ib-6',
    packId: 'osym-iklim-bitki',
    examSource: '2020 TYT',
    topic: 'İklim Bilgisi · Yağış Oluşum Tipleri',
    difficulty: 'Temel',
    question:
      'Nemli hava kütlelerinin kıyıya paralel uzanan dağ sıraları boyunca yükselip soğumasıyla oluşan yamaç (orografik) yağışlarının Türkiye’de en yoğun görüldüğü yerler aşağıdakilerden hangisidir?',
    options: [
      'Konya Ovası ve Tuz Gölü çevresi',
      'Doğu ve Batı Karadeniz ile Batı Toroslar’ın denize bakan yamaçları',
      'Güneydoğu Anadolu’nun güney ovaları',
      'Ergene Havzası’nın orta kesimi',
      'Iğdır Ovası tabanı',
    ],
    correctIndex: 1,
    explanation:
      'Doğu Karadeniz (Rize–Artvin), Batı Karadeniz ve Toroslar’ın denize dönük yamaçları nemli deniz havasının dağa çarpıp yükselmesiyle Türkiye’nin en fazla yamaç yağışı alan yerleridir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ib-7',
    packId: 'osym-iklim-bitki',
    examSource: '2018 TYT',
    topic: 'İklim Bilgisi · Basınç ve Rüzgar Yönü',
    difficulty: 'Orta',
    question:
      'Kuzey Yarım Küre’de yüksek basınç merkezinden çevreye doğru esen rüzgarların hareket yönünün SAĞA doğru sapmasının temel sebebi nedir?',
    options: [
      'Dünya’nın kendi ekseni etrafındaki günlük dönüşü (Coriolis kuvveti)',
      'Ay’ın çekim gücü',
      'Deniz ve karaların farklı ısınması',
      'Ekvator’un kutuplardan daha sıcak olması',
      'Dağ sıralarının doğu-batı yönlü uzanması',
    ],
    correctIndex: 0,
    explanation:
      'Dünya’nın eksen hareketinden doğan Coriolis (sapma) etkisi sürekli rüzgarları ve okyanus akıntılarını Kuzey Yarım Küre’de sağa, Güney Yarım Küre’de sola saptırır.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ib-8',
    packId: 'osym-iklim-bitki',
    examSource: '2023 AYT',
    topic: 'Biyomlar · Savan, Tundra ve Muson',
    difficulty: 'Orta',
    question:
      'Yılın yaklaşık 9–10 ayı donmuş toprakların bulunduğu, kısa yaz döneminde toprağın üst kısmının çözülmesiyle yosun, liken ve cüce çalıların ortaya çıktığı, ren geyiği ve kutup tilkisinin yaşadığı biyom hangisidir?',
    options: [
      'Savan biyomu',
      'Çalı (Maki) biyomu',
      'Tundra biyomu',
      'Ilıman çayır biyomu',
      'Tropikal yağmur ormanı biyomu',
    ],
    correctIndex: 2,
    explanation:
      'Tundra biyomu 65°–75° kuzey enlemlerinde (Sibirya, Kanada kuzeyi, Grönland kıyıları) permafrost topraklar üzerinde kısa yazda yeşeren yosun ve likenlerden oluşur.',
    relatedRiverIds: [],
  },

  // =========================================================================
  // PACK 7: İç-Dış Kuvvetler, Toprak Tipleri ve Doğal Afetler (8 Soru)
  // =========================================================================
  {
    id: 'osym-ka-1',
    packId: 'osym-kuvvetler-afetler',
    examSource: '2023 TYT',
    topic: 'Doğal Afetler · Erozyon ve Heyelan Farkı',
    difficulty: 'Temel',
    question:
      'Türkiye’de sıkça karıştırılan heyelan (kütle hareketi) ve erozyon (toprak aşınımı) ile ilgili aşağıdaki karşılaştırmalardan hangisi DOĞRUDUR?',
    options: [
      'Ağaçlandırma çalışması derin tabakalı heyelanları kesin olarak durdurur.',
      'Heyelan en çok bol yağışlı, killi ve eğimli Doğu Karadeniz’de; erozyon ise bitki örtüsünün cılız olduğu İç ve Güneydoğu Anadolu’da yaygındır.',
      'Erozyon birkaç saniyede aniden gerçekleşir, heyelan ise yüzyıllar sürer.',
      'Heyelan yalnızca yaz kuraklığında meydana gelir.',
      'Erozyon sadece kireçtaşlı karstik mağaralarda görülür.',
    ],
    correctIndex: 1,
    explanation:
      'Heyelan eğim, yağış/kar erimesi ve killi tabaka nedeniyle Doğu Karadeniz’de (ilkbahar) yoğunlaşır; erozyon ise bitki örtüsünün zayıf olduğu kurak-yarı kurak iç bölgelerde verimli üst toprağın yavaşça süpürülmesidir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ka-2',
    packId: 'osym-kuvvetler-afetler',
    examSource: '2024 TYT',
    topic: 'Doğal Afetler · Afet Türleri ve Oluşum Kökeni',
    difficulty: 'Temel',
    question:
      'Doğal afetler jeolojik/jeomorfolojik ve meteorolojik/klimatolojik kökenli olarak sınıflandırılır. Aşağıdaki afetlerden hangisi doğrudan JEOLOJİK kökenlidir?',
    options: [
      'Tropikal kasırga (Tayfun)',
      'Kuraklık ve çölleşme',
      'Deprem ve tsunami',
      'Dolu ve don olayı',
      'Aşırı sıcak hava dalgası',
    ],
    correctIndex: 2,
    explanation:
      'Deprem, volkanik patlama ve deniz tabanındaki tektonik kırılmalarla oluşan tsunami yerin iç yapısından kaynaklanan jeolojik afetlerdir; kasırga, kuraklık ve dolu ise meteorolojiktir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ka-3',
    packId: 'osym-kuvvetler-afetler',
    examSource: '2022 MSÜ',
    topic: 'Toprak Tipleri · Terra Rossa, Çernezyom ve Alüvyal',
    difficulty: 'Orta',
    question:
      'Akdeniz iklim bölgesinde kalkerli (kireçtaşı) ana kaya üzerinde demir oksitlenmesine bağlı olarak kırmızı renk alan toprak tipi aşağıdakilerden hangisidir?',
    options: [
      'Podzol',
      'Çernezyom',
      'Terra Rossa (Kırmızı Akdeniz Toprağı)',
      'Laterit',
      'Tundra toprağı',
    ],
    correctIndex: 2,
    explanation:
      'Terra Rossa, Akdeniz ikliminde kalkerli araziler üzerinde demir oksitçe zengin olduğu için kırmızı renk alan zonal toprak türüdür.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ka-4',
    packId: 'osym-kuvvetler-afetler',
    examSource: '2020 MSÜ',
    topic: 'Dış Kuvvetler · Rüzgar ve Buzul Şekilleri',
    difficulty: 'Orta',
    question:
      'Mantar kaya, şahit tepe, tafoni, barkan ve lös gibi yer şekillerinin oluşmasında etkili olan temel dış kuvvet ve bu şekillerin en yaygın görüldüğü ortam hangisidir?',
    options: [
      'Buzullar — Kutup kuşakları ve yüksek dağ zirveleri',
      'Rüzgarlar — Bitki örtüsünden yoksun kurak ve yarı kurak bölgeler (çöller)',
      'Dalgalar — Okyanus kıyılarındaki falezler',
      'Yeraltı suları — Kalkerli karstik platolar',
      'Akarsular — Ekvatoral yağmur ormanları',
    ],
    correctIndex: 1,
    explanation:
      'Mantar kaya, şahit tepe ve tafoni rüzgar aşındırma; barkan, kumul ve lös ise rüzgar biriktirme şekilleridir ve bitki örtüsünün cılız olduğu çöl/step sahalarında gelişir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ka-5',
    packId: 'osym-kuvvetler-afetler',
    examSource: '2019 TYT',
    topic: 'İç Kuvvetler · Levha Tektoniği ve Jeolojik Zamanlar',
    difficulty: 'Orta',
    question:
      'Türkiye’de taş kömürü yataklarının Zonguldak çevresinde I. Jeolojik Zaman’da (Paleozoik) oluşmasına karşın, linyit, petrol, tuz ve bor yataklarının yaygın olarak oluştuğu, Alp-Himalaya dağlarının yükseldiği jeolojik zaman hangisidir?',
    options: [
      'Prekambriyen (İlkel Zaman)',
      'Paleozoik (I. Zaman)',
      'Mezozoik (II. Zaman)',
      'Tersiyer / Senozoik (III. Zaman)',
      'Kuvaterner (IV. Zaman başı)',
    ],
    correctIndex: 3,
    explanation:
      'Tersiyer’de (III. Jeolojik Zaman) Alp-Himalaya orojeneziyle Toroslar ve Kuzey Anadolu Dağları oluşmuş; ayrıca Türkiye’nin zengin linyit, bor, tuz ve petrol yatakları bu dönemde meydana gelmiştir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ka-6',
    packId: 'osym-kuvvetler-afetler',
    examSource: '2018 TYT',
    topic: 'Doğal Afetler · Çığ ve Orman Yangını',
    difficulty: 'Temel',
    question:
      'Türkiye’de çığ afetinin en sık yaşandığı bölge ile yaz aylarında orman yangını riskinin en yüksek olduğu bölgeler aşağıdakilerin hangisinde doğru eşleştirilmiştir?',
    options: [
      'Marmara — Doğu Karadeniz',
      'Doğu Anadolu’nun yüksek eğimli kesimleri — Akdeniz ve Ege kıyıları',
      'Güneydoğu Anadolu — İç Anadolu',
      'Ege — Batı Karadeniz',
      'İç Anadolu — Doğu Karadeniz',
    ],
    correctIndex: 1,
    explanation:
      'Yoğun kar yağışı ve dik yamaçlar nedeniyle çığ en çok Doğu Anadolu ve Doğu Karadeniz’in iç yükseklerinde; sıcak-kurak yazlar ve reçineli kızılçam ormanları nedeniyle orman yangınları en çok Akdeniz ve Ege’de görülür.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ka-7',
    packId: 'osym-kuvvetler-afetler',
    examSource: '2017 YGS',
    topic: 'Toprak Tipleri · Azonal (Taşınmış) Topraklar',
    difficulty: 'Orta',
    question:
      'Akarsuların taşıyıp delta ve taban seviyesi ovalarında biriktirdiği, mineral bakımından çok zengin, tarımsal verimi yüksek ancak belirgin horizonlara (katmanlara) sahip olmayan taşınmış toprak türü hangisidir?',
    options: [
      'Alüvyal toprak',
      'Podzol toprak',
      'Laterit toprak',
      'Çöl toprağı',
      'Kestane renkli bozkır toprağı',
    ],
    correctIndex: 0,
    explanation:
      'Alüvyal topraklar dış kuvvetlerle sürekli taşınıp biriktirildiği için A-B-C horizonları tam gelişmemiştir; ancak farklı kayaçlardan gelen mineralleri harmanladığından tarım için çok verimlidir.',
    relatedRiverIds: ['seyhan', 'ceyhan', 'kizilirmak'],
  },
  {
    id: 'osym-ka-8',
    packId: 'osym-kuvvetler-afetler',
    examSource: '2016 LYS-3',
    topic: 'Dış Kuvvetler · Kıyı Biriktirme ve Aşındırma Şekilleri',
    difficulty: 'Orta',
    question:
      'Bir adanın dalgaların biriktirdiği kıyı oku (kum seti) ile ana karaya bağlanması sonucunda oluşan yarımadaya “tombolo (saplı ada)” denir. Türkiye’de tombolo oluşumunun en bilinen iki örneği hangileridir?',
    options: [
      'Datça ve Bozburun yarımadaları',
      'Kapıdağ Yarımadası ve Sinop Yarımadası',
      'Gelibolu ve Çatalca yarımadaları',
      'Karaburun ve Teke yarımadaları',
      'Biga ve Kocaeli yarımadaları',
    ],
    correctIndex: 1,
    explanation:
      'Marmara Denizi’ndeki Kapıdağ (Belkıs) Yarımadası ile Karadeniz’deki Sinop Yarımadası Türkiye’nin en klasik tombolo (saplı ada) örnekleridir.',
    relatedRiverIds: [],
    relatedModuleId: 'turkiye-korfez-yarimada',
  },

  // =========================================================================
  // PACK 8: Nüfus Piramitleri, Göçler ve Yerleşme (8 Soru)
  // =========================================================================
  {
    id: 'osym-ny-1',
    packId: 'osym-nufus-yerlesme',
    examSource: '2024 TYT',
    topic: 'Nüfus · Nüfus Piramitlerinin Yorumlanması',
    difficulty: 'Temel',
    question:
      'Bir ülkenin nüfus piramidinde son 15–20 yıl içinde tabanın hızla daraldığı, buna karşılık orta yaş ve 65+ yaş gruplarının oranının belirgin biçimde genişlediği gözlenmektedir. Bu ülkeyle ilgili aşağıdakilerden hangisi kesin olarak söylenebilir?',
    options: [
      'Doğum oranları hızla artmaktadır.',
      'Ortalama yaşam süresi kısalmıştır.',
      'Doğum oranları azalmış, ortanca yaş yükselmiş ve nüfus yaşlanmaya başlamıştır.',
      'Nüfusun büyük çoğunluğu tarım sektöründe çalışmaktadır.',
      'Ülke yoğun biçimde dışarıya işçi göçü vermektedir.',
    ],
    correctIndex: 2,
    explanation:
      'Piramit tabanının daralması doğum hızının düştüğünü, üst kısmın genişlemesi ise sağlık ve yaşam standartlarının yükselerek yaşlı nüfus payının ve ortanca yaşın arttığını gösterir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ny-2',
    packId: 'osym-nufus-yerlesme',
    examSource: '2023 TYT',
    topic: 'Nüfus · Nüfus Artış Hızı ve Toplam Nüfus İlişkisi',
    difficulty: 'Orta',
    question:
      'Bir ülkenin yıllık nüfus artış hızı grafiğinde, 2000–2020 yılları arasında artış hızı binde 22’den binde 8’e gerilemiş ancak hiçbir yıl sıfırın (0) altına düşmemiştir. Bu döneme ilişkin aşağıdakilerden hangisi DOĞRUDUR?',
    options: [
      'Ülkenin toplam nüfus miktarı 2000 yılından itibaren sürekli azalmıştır.',
      'Nüfus artış hızı yavaşlamış ancak toplam nüfus miktarı her yıl artmaya devam etmiştir.',
      '2020 yılında ülkenin toplam nüfusu en düşük seviyesine inmiştir.',
      'Ölüm oranları doğum oranlarının üzerine çıkmıştır.',
      'Çalışma çağındaki nüfus sıfırlanmıştır.',
    ],
    correctIndex: 1,
    explanation:
      'En klasik grafik tuzağıdır: Nüfus artış hızının düşmesi nüfusun azaldığı anlamına gelmez; artış hızı 0’ın üzerinde kaldığı sürece toplam nüfus artmaya devam eder.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ny-3',
    packId: 'osym-nufus-yerlesme',
    examSource: '2022 AYT',
    topic: 'Nüfus Politikaları · Gelişmiş ve Gelişmekte Olan Ülkeler',
    difficulty: 'Temel',
    question:
      'Doğurganlık hızının çok düşük olması, genç ve dinamik iş gücünün azalması ve yaşlı bağımlı nüfus oranının yükselmesi nedeniyle nüfus artış hızını ARTIRMAYA yönelik (pronatalist) politika izleyen ülke grubu aşağıdakilerden hangisidir?',
    options: [
      'Nijerya, Somali, Afganistan',
      'Japonya, Almanya, Fransa, Rusya',
      'Hindistan, Bangladeş, Pakistan',
      'Mısır, Sudan, Etiyopya',
      'Endonezya, Filipinler, Kenya',
    ],
    correctIndex: 1,
    explanation:
      'Japonya ve Batı/Kuzey Avrupa ülkeleri ile Rusya yaşlanan nüfus ve azalan iş gücü nedeniyle çocuk yardımı, vergi indirimi ve uzun doğum izni gibi nüfus artışını teşvik edici politikalar uygular.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ny-4',
    packId: 'osym-nufus-yerlesme',
    examSource: '2021 TYT',
    topic: 'Türkiye’de Nüfus Dağılışı · Seyrek Nüfuslu Yerler',
    difficulty: 'Orta',
    question:
      'Türkiye’de kıyı bölgeler genellikle yoğun nüfuslu olmasına karşın, Menteşe Yöresi (Muğla çevresi), Teke Yarımadası ve Taşeli Platosu kıyıya yakın olmalarına rağmen seyrek nüfusludur. Bu durumun temel sebebi nedir?',
    options: [
      'Yıllık yağış miktarının 100 mm’nin altında olması',
      'Engebeli dağlık yapı, karstik arazi ve ulaşım zorluğu',
      'Kış sıcaklıklarının sürekli -20 °C’nin altında seyretmesi',
      'Aktif volkanik patlamaların yaşanması',
      'Kıyıların tamamen bataklıklarla kaplı olması',
    ],
    correctIndex: 1,
    explanation:
      'Menteşe Yöresi dağlık-engebeli yapısı ve ana ulaşım yollarına sapa kalması; Teke ve Taşeli ise engebeli ve su tutmayan karstik yapısı nedeniyle kıyı bölgeler içinde seyrek nüfuslu alanlardır.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ny-5',
    packId: 'osym-nufus-yerlesme',
    examSource: '2020 TYT',
    topic: 'Göçler · Göç Türleri ve Örnekler',
    difficulty: 'Temel',
    question:
      '1923 Lozan Antlaşması çerçevesinde Türkiye ile Yunanistan arasında karşılıklı olarak gerçekleştirilen zorunlu nüfus değişimi aşağıdaki göç türlerinden hangisine girer?',
    options: [
      'Beyin göçü',
      'Mevsimlik tarım göçü',
      'Mübadele göçü',
      'İşçi göçü',
      'İç turizm hareketi',
    ],
    correctIndex: 2,
    explanation:
      'Devletler arasında yapılan ikili anlaşmalar uyarınca nüfusun karşılıklı yer değiştirmesine mübadele göçü denir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ny-6',
    packId: 'osym-nufus-yerlesme',
    examSource: '2019 TYT',
    topic: 'Yerleşme · Kır Yerleşmeleri (Toplu ve Dağınık)',
    difficulty: 'Temel',
    question:
      'Su kaynaklarının bol, arazinin çok engebeli ve tarım alanlarının parçalı olduğu Doğu Karadeniz kıyılarında aşağıdaki kırsal yerleşme dokularından hangisi hakimdir?',
    options: [
      'Toplu yerleşme',
      'Dağınık yerleşme',
      'Dairesel planlı yerleşme',
      'Kıyı ovası ızgara yerleşmesi',
      'Vaha yerleşmesi',
    ],
    correctIndex: 1,
    explanation:
      'Doğu Karadeniz’de su her yerde bulunduğu ve arazi çok engebeli-parçalı olduğu için evler birbirinden uzak (dağınık yerleşme) kurulur. İç Anadolu’da ise su kıtlığı ve düz arazi nedeniyle toplu yerleşme görülür.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ny-7',
    packId: 'osym-nufus-yerlesme',
    examSource: '2022 MSÜ',
    topic: 'Yerleşme · Şehirlerin Fonksiyonları ve Küresel Etki',
    difficulty: 'Orta',
    question:
      'Dünyadaki bazı şehirler sahip oldukları finans, borsa, teknoloji, kültür ve diplomasi kurumları nedeniyle yalnızca bulundukları ülkeyi değil tüm dünyayı etkiler. Aşağıdaki şehir–baskın fonksiyon eşleştirmelerinden hangisi YANLIŞTIR?',
    options: [
      'New York — Finans ve küresel ticaret',
      'Mekke ve Vatikan — Dini fonksiyon',
      'Oxford ve Cambridge — Eğitim ve bilim',
      'Essen ve Detroit — Sanayi ve madencilik',
      'Rotterdam — Yalnızca kış kayak turizmi',
    ],
    correctIndex: 4,
    explanation:
      'Hollanda’daki Rotterdam, Ren-Meuse deltası üzerinde yer alan Avrupa’nın en büyük liman ve ticaret şehirlerinden biridir; kış kayak turizmi merkezi değildir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-ny-8',
    packId: 'osym-nufus-yerlesme',
    examSource: '2023 AYT',
    topic: 'Göçler · Beyin Göçü',
    difficulty: 'Temel',
    question:
      'İyi eğitim almış bilim insanı, mühendis, hekim ve yazılımcıların daha iyi araştırma olanakları ve gelir düzeyine sahip gelişmiş ülkelere göç etmesine “beyin göçü” denir. Aşağıdaki ülkelerden hangisi dünyada en fazla beyin göçü ALAN ülkeler arasındadır?',
    options: [
      'ABD, Kanada ve Almanya',
      'Somali, Sudan ve Yemen',
      'Afganistan, Nepal ve Bolivya',
      'Nijer, Çad ve Mali',
      'Kamboçya, Laos ve Myanmar',
    ],
    correctIndex: 0,
    explanation:
      'ABD, Kanada, Almanya, Birleşik Krallık, İsviçre ve Avustralya yüksek Ar-Ge bütçeleri ve üniversite/teknoloji ekosistemleriyle en fazla beyin göçü çeken ülkelerdir.',
    relatedRiverIds: [],
  },

  // =========================================================================
  // PACK 9: Türkiye Ekonomisi: Tarım, Maden, Enerji, Sanayi ve Turizm (8 Soru)
  // =========================================================================
  {
    id: 'osym-te-1',
    packId: 'osym-turkiye-ekonomi',
    examSource: '2023 AYT',
    topic: 'Türkiye’de Tarım · İklim Seçiciliği ve Ürün Dağılışı',
    difficulty: 'Temel',
    question:
      'Türkiye’de bazı tarım ürünleri iklim istekleri çok seçici olduğu için yalnızca belirli kıyı şeritlerinde yetiştirilebilir. Yıl boyunca düzenli yağış, yüksek nem ve yıkanmış asitli toprak istediği için üretiminin tamamına yakını Doğu Karadeniz kıyılarında (Rize–Trabzon–Artvin) yoğunlaşan ürün hangisidir?',
    options: [
      'Buğday',
      'Şeker pancarı',
      'Çay',
      'Ayçiçeği',
      'Kırmızı mercimek',
    ],
    correctIndex: 2,
    explanation:
      'Çay bitkisi her mevsim bol yağış, yüksek nem ve kireçsiz asitli toprak istediği için Türkiye’de yalnızca Doğu Karadeniz kıyı kuşağında (özellikle Rize) yetiştirilir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-te-2',
    packId: 'osym-turkiye-ekonomi',
    examSource: '2022 AYT',
    topic: 'Türkiye’de Tarım · GAP ve Sulama Etkisi',
    difficulty: 'Orta',
    question:
      'Güneydoğu Anadolu Projesi (GAP) kapsamında Atatürk Barajı ve Şanlıurfa tünelleriyle Harran Ovası’nın sulamaya açılmasının ardından bölgede üretiminde en büyük sıçrama yaşanan ve Türkiye birinciliğine yükselen sanayi bitkisi hangisidir?',
    options: [
      'Çay',
      'Fındık',
      'Pamuk',
      'Muz',
      'Kivi',
    ],
    correctIndex: 2,
    explanation:
      'GAP sulamasıyla birlikte Şanlıurfa (Harran Ovası) ve Güneydoğu Anadolu’da yaz sıcaklığı ile su birleşince pamuk üretimi hızla artmış ve bölge Türkiye pamuk üretiminde açık ara ilk sıraya yükselmiştir.',
    relatedRiverIds: ['firat'],
    relatedModuleId: 'turkiye-ovalari',
  },
  {
    id: 'osym-te-3',
    packId: 'osym-turkiye-ekonomi',
    examSource: '2021 AYT',
    topic: 'Türkiye’de Madencilik · Bor Mineralleri',
    difficulty: 'Temel',
    question:
      'Dünya rezervlerinin yaklaşık %70’inden fazlasının Türkiye’de (Balıkesir-Bigadiç, Eskişehir-Kırka, Kütahya-Emet, Bursa-Kestelek) bulunduğu; cam, seramik, tarım, temizlik ve uzay/enerji teknolojilerinde kullanılan stratejik maden hangisidir?',
    options: [
      'Taş kömürü',
      'Bor mineralleri',
      'Boksit',
      'Kükürt',
      'Doğal gaz',
    ],
    correctIndex: 1,
    explanation:
      'Türkiye dünya bor rezervlerinde lider konumdadır; başlıca yataklar Güney Marmara ve İç Batı Anadolu (Kırka, Bigadiç, Emet, Kestelek) çevresinde yoğunlaşır.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-te-4',
    packId: 'osym-turkiye-ekonomi',
    examSource: '2022 AYT',
    topic: 'Türkiye’de Enerji · Yenilenebilir Enerji Kaynakları',
    difficulty: 'Orta',
    question:
      'Türkiye’de yer kabuğunun kırıklı (faylı) yapısına bağlı olarak sıcak su kaynaklarının yoğunlaştığı Batı Anadolu’daki (Aydın-Germencik, Denizli-Sarayköy, Manisa-Alaşehir) santrallerde aşağıdaki yenilenebilir enerji kaynaklarından hangisinden elektrik üretilir?',
    options: [
      'Dalga enerjisi',
      'Jeotermal enerji',
      'Gelgit enerjisi',
      'Nükleer enerji',
      'Taş kömürü',
    ],
    correctIndex: 1,
    explanation:
      'Batı Anadolu’daki Büyük Menderes ve Gediz grabenleri aktif fay hatları boyunca yüksek jeotermal potansiyele sahiptir; Denizli-Sarayköy ve Aydın-Germencik Türkiye’nin önde gelen jeotermal santralleridir.',
    relatedRiverIds: ['buyuk-menderes', 'gediz'],
  },
  {
    id: 'osym-te-5',
    packId: 'osym-turkiye-ekonomi',
    examSource: '2020 AYT',
    topic: 'Türkiye’de Sanayi · Ham Madde ve Pazar İlişkisi',
    difficulty: 'Orta',
    question:
      'Sanayi tesislerinin kuruluş yeri seçiminde ham maddeye yakınlık, enerji, ulaşım ve pazar belirleyicidir. Çabuk bozulabilme özelliği nedeniyle aşağıdaki sanayi kollarından hangisinin ham madde üretim alanlarına ÇOK YAKIN kurulması zorunludur?',
    options: [
      'Otomotiv montaj sanayisi',
      'Çay, şeker pancarı ve konserve/salça sanayisi',
      'Tekstil ve hazır giyim sanayisi',
      'Elektronik ve yazılım sanayisi',
      'Gemi inşa sanayisi',
    ],
    correctIndex: 1,
    explanation:
      'Çay yaprağı, şeker pancarı, et-süt ve yaş sebze-meyve hasattan kısa süre sonra bozulduğu için bu fabrikalar mutlaka üretim sahasının hemen yakınına kurulur.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-te-6',
    packId: 'osym-turkiye-ekonomi',
    examSource: '2019 AYT',
    topic: 'Bölgesel Kalkınma Projeleri · KOP, DOKAP, ZBK, GAP',
    difficulty: 'Orta',
    question:
      'Türkiye’de bölgeler arası gelişmişlik farklarını azaltmak amacıyla çeşitli bölgesel kalkınma projeleri uygulanmaktadır. Aşağıdaki proje–temel odak alanı eşleştirmelerinden hangisi YANLIŞTIR?',
    options: [
      'GAP — Fırat ve Dicle sularıyla tarımsal sulama ve hidroelektrik enerji',
      'KOP — Konya Ovası ve çevresine su aktarımı (Mavi Tünel) ile modern tarım',
      'DOKAP — Doğu Karadeniz’de yayla turizmi, çay-fındık verimliliği ve ulaşım',
      'ZBK — Zonguldak, Bartın ve Karabük’te taş kömürü ve demir-çelik sanayisini çeşitlendirme',
      'DAP — Akdeniz kıyılarında yalnızca kruvaziyer yat limanı inşası',
    ],
    correctIndex: 4,
    explanation:
      'DAP (Doğu Anadolu Projesi) Doğu Anadolu Bölgesi’nde tarım, modern hayvancılık (mera ve besi), eğitim ve altyapı yatırımlarını geliştirmeyi amaçlar; Akdeniz yat limanı projesi değildir.',
    relatedRiverIds: ['firat', 'dicle', 'goksu'],
  },
  {
    id: 'osym-te-7',
    packId: 'osym-turkiye-ekonomi',
    examSource: '2021 AYT',
    topic: 'Türkiye’de Ulaşım · Demir Yolu ve Limanlar',
    difficulty: 'Orta',
    question:
      'Bir limanın gelişmesinde hinterlandı (art bölgesi) ile olan kara ve demir yolu bağlantıları büyük önem taşır. Doğal liman özelliğine sahip olmasına rağmen arkasındaki Küre Dağları nedeniyle hinterlandı dar kaldığı için ticari olarak yeterince gelişemeyen Karadeniz limanı hangisidir?',
    options: [
      'İzmir Limanı',
      'Mersin Limanı',
      'Sinop Limanı',
      'İstanbul (Ambarlı) Limanı',
      'İskenderun Limanı',
    ],
    correctIndex: 2,
    explanation:
      'Sinop Karadeniz’in tek büyük doğal limanı olmasına karşın Küre Dağları’nın iç kesimlerle demir yolu ve kolay kara yolu bağlantısını engellemesi yüzünden hinterlandı dar kalmıştır.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-te-8',
    packId: 'osym-turkiye-ekonomi',
    examSource: '2018 AYT',
    topic: 'Türkiye’de Turizm · UNESCO Dünya Mirası',
    difficulty: 'Temel',
    question:
      'Hem volkanik tüfler üzerinde gelişen peribacaları gibi benzersiz doğal yer şekillerini hem de kaya oyma kilise ve yeraltı şehirleri gibi kültürel mirası bir arada barındırdığı için UNESCO Dünya Mirası Listesi’nde “karma (doğal + kültürel)” miras olarak yer alan iki alan hangileridir?',
    options: [
      'Göreme Millî Parkı (Kapadokya) ve Pamukkale–Hierapolis',
      'Efes Antik Kenti ve Troya',
      'Göbeklitepe ve Nemrut Dağı',
      'Safranbolu Evleri ve Cumalıkızık',
      'Divriği Ulu Camii ve Selimiye Camii',
    ],
    correctIndex: 0,
    explanation:
      'Türkiye’de UNESCO Dünya Mirası Listesi’nde hem doğal hem kültürel (karma) statüde yer alan iki alan Nevşehir’deki Göreme–Kapadokya ile Denizli’deki Pamukkale–Hierapolis’tir.',
    relatedRiverIds: [],
  },

  // =========================================================================
  // PACK 10: Ekosistem, Madde Döngüleri, Örgütler ve Çevre Sorunları (8 Soru)
  // =========================================================================
  {
    id: 'osym-kc-1',
    packId: 'osym-kuresel-cevre-orgutler',
    examSource: '2023 AYT',
    topic: 'Ekosistem ve Madde Döngüleri · Karbon Döngüsü',
    difficulty: 'Orta',
    question:
      'Doğadaki karbon döngüsünde bazı olaylar atmosferdeki karbondioksit (CO₂) miktarını artırırken bazı olaylar tüketir. Aşağıdaki süreçlerden hangisi atmosferdeki karbonun TÜKETİLMESİNİ sağlar?',
    options: [
      'Fosil yakıtların (kömür, petrol, doğal gaz) termik santrallerde yakılması',
      'Orman yangınları ve canlıların solunumu',
      'Yeşil bitkilerin ve denizlerdeki fitoplanktonların fotosentez yapması',
      'Volkanik patlamalarla yer altından gaz çıkışı',
      'Ölü organizmaların ayrıştırıcılar tarafından çürütülmesi',
    ],
    correctIndex: 2,
    explanation:
      'Fotosentez (bitkiler ve fitoplanktonlar) ile karbonatlı kayaçların ve deniz kabuklarının oluşumu atmosferdeki karbonu tüketir; fosil yakıt tüketimi, solunum ve yangınlar ise karbon salımı yapar.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-kc-2',
    packId: 'osym-kuresel-cevre-orgutler',
    examSource: '2022 AYT',
    topic: 'Ekosistem · Besin Zinciri ve Enerji Akışı',
    difficulty: 'Orta',
    question:
      'Ekosistemlerde güneş enerjisi üreticilerden (bitkiler) başlayarak tüketicilere doğru aktarılır. Besin piramidinde alt basamaktan üst basamağa doğru çıkıldıkça aşağıdakilerden hangisi AZALIR?',
    options: [
      'Aktarılan enerji miktarı ve toplam biyokütle',
      'Canlı dokularında biriken zararlı madde (biyolojik birikim) oranı',
      'Genellikle canlıların vücut büyüklüğü',
      'Besin zincirindeki basamak numarası',
      'Avcı türlerin hareket alanı genişliği',
    ],
    correctIndex: 0,
    explanation:
      'Enerji piramidinde her basamakta enerjinin yaklaşık %90’ı yaşam faaliyetleri ve ısı olarak harcanır, üst basamağa yalnızca ~%10’u aktarılır; dolayısıyla aktarılan enerji ve biyokütle yukarı çıkıldıkça azalır.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-kc-3',
    packId: 'osym-kuresel-cevre-orgutler',
    examSource: '2023 AYT',
    topic: 'Uluslararası Örgütler · Küresel ve Bölgesel Kuruluşlar',
    difficulty: 'Temel',
    question:
      'II. Dünya Savaşı sonrasında 1949’da Kuzey Atlantik bölgesinde ortak savunma ve güvenlik amacıyla kurulan, Türkiye’nin 1952 yılında üye olduğu uluslararası askeri örgüt hangisidir?',
    options: [
      'OPEC',
      'NATO',
      'OECD',
      'KEİ (Karadeniz Ekonomik İşbirliği)',
      'NAFTA',
    ],
    correctIndex: 1,
    explanation:
      'NATO (Kuzey Atlantik Antlaşması Örgütü) 1949’da kurulan askeri savunma ittifakıdır; Türkiye 1952’de üye olmuştur. OPEC petrol ihracatçıları, OECD ve KEİ ise ekonomik iş birliği örgütleridir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-kc-4',
    packId: 'osym-kuresel-cevre-orgutler',
    examSource: '2021 AYT',
    topic: 'Uluslararası Örgütler · OPEC ve Enerji',
    difficulty: 'Temel',
    question:
      'Dünya petrol üretimini ve fiyat politikalarını koordine etmek amacıyla 1960 yılında Bağdat’ta kurulan OPEC (Petrol İhraç Eden Ülkeler Örgütü) üyeleri arasında aşağıdakilerden hangisi yer alır?',
    options: [
      'Suudi Arabistan, İran, Irak, Kuveyt ve Venezuela',
      'Japonya, Güney Kore, İsviçre ve Almanya',
      'Fransa, İtalya, İspanya ve Yunanistan',
      'Yeni Zelanda, Avustralya ve Kanada',
      'İsveç, Finlandiya ve İzlanda',
    ],
    correctIndex: 0,
    explanation:
      'Suudi Arabistan, İran, Irak, Kuveyt ve Venezuela 1960’ta OPEC’in beş kurucu ülkesidir; örgüt küresel petrol piyasasında belirleyici rol oynar.',
    relatedRiverIds: [],
    relatedModuleId: 'dunya-ulkeleri',
  },
  {
    id: 'osym-kc-5',
    packId: 'osym-kuresel-cevre-orgutler',
    examSource: '2022 AYT',
    topic: 'Çevre Sorunları · Küresel İklim Değişikliği ve Sera Etkisi',
    difficulty: 'Temel',
    question:
      'Atmosferde karbondioksit (CO₂), metan (CH₄) ve azot oksit gibi sera gazlarının insan faaliyetleriyle artması sonucu yaşanan küresel ısınmanın beklenen etkileri arasında aşağıdakilerden hangisi YER ALMAZ?',
    options: [
      'Kutup buzullarının ve dağ buzullarının hızla erimesi',
      'Ortalama deniz seviyesinin yükselerek alçak kıyı ovalarını tehdit etmesi',
      'Kuraklık, sıcak hava dalgaları ve aşırı yağış gibi ekstrem hava olaylarının artması',
      'Bazı canlı türlerinin yaşam alanlarının daralması ve biyoçeşitlilik kaybı',
      'Tektonik levha hareketlerinin ve volkanik patlamaların tamamen durması',
    ],
    correctIndex: 4,
    explanation:
      'Levha hareketleri, depremler ve volkanizma yerin mantosundaki iç enerjiyle gerçekleşir; atmosferdeki sera gazı artışından etkilenerek durmaz.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-kc-6',
    packId: 'osym-kuresel-cevre-orgutler',
    examSource: '2020 AYT',
    topic: 'Çevre Sorunları · Asit Yağmurları',
    difficulty: 'Orta',
    question:
      'Sanayi tesisleri, termik santraller ve motorlu taşıtlardan atmosfere salınan kükürt dioksit (SO₂) ve azot oksit (NOₓ) gazlarının su buharıyla birleşerek yeryüzüne inmesiyle oluşan çevre sorunu hangisidir?',
    options: [
      'Asit yağmurları',
      'Tsunami',
      'Gelgit yükselmesi',
      'İzostatik yükselme',
      'Epirojenez',
    ],
    correctIndex: 0,
    explanation:
      'SO₂ ve NOₓ gazları bulutlardaki su buharıyla tepkimeye girerek sülfürik ve nitrik asit oluşturur; asit yağmurları ormanlara, tatlı su göllerine, toprağa ve tarihi yapılara zarar verir.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-kc-7',
    packId: 'osym-kuresel-cevre-orgutler',
    examSource: '2019 AYT',
    topic: 'Madde Döngüleri · Azot Döngüsü',
    difficulty: 'İleri',
    question:
      'Atmosferin yaklaşık %78’ini oluşturan azot gazı (N₂) canlılar tarafından doğrudan solunumla kullanılamaz. Atmosferdeki azotun toprağa bağlanarak bitkilerin alabileceği nitrat tuzlarına dönüşmesinde aşağıdakilerden hangileri etkili olur?',
    options: [
      'Yalnızca gelgit dalgaları',
      'Yıldırım/şimşek olayları ve baklagil köklerindeki azot bağlayıcı bakteriler',
      'Yalnızca rüzgar aşındırması',
      'Okyanus tabanındaki mercan resifleri',
      'Buzul aşındırması ve moren birikimi',
    ],
    correctIndex: 1,
    explanation:
      'Azot döngüsünde atmosferik N₂, şimşek/yıldırım enerjisiyle yağışlarla toprağa iner veya baklagil köklerinde yaşayan Rhizobium bakterileri tarafından bitkilerin kullanabileceği azot bileşiklerine dönüştürülür.',
    relatedRiverIds: [],
  },
  {
    id: 'osym-kc-8',
    packId: 'osym-kuresel-cevre-orgutler',
    examSource: '2017 LYS-3',
    topic: 'Sürdürülebilirlik · Geri Dönüşüm ve Doğal Kaynak Yönetimi',
    difficulty: 'Temel',
    question:
      'Gelecek nesillerin ihtiyaçlarını karşılama olanağını tehlikeye atmadan bugünün gereksinimlerini karşılayan kalkınma anlayışına “sürdürülebilir kalkınma” denir. Aşağıdaki uygulamalardan hangisi bu anlayışla ÇELİŞİR?',
    options: [
      'Güneş, rüzgar ve jeotermal gibi yenilenebilir enerji payının artırılması',
      'Kâğıt, cam, metal ve plastik atıkların geri dönüştürülmesi',
      'Tarımda damlama sulama sistemlerinin yaygınlaştırılması',
      'Sulak alanların kurutularak plansız sanayi ve yerleşime açılması',
      'Biyoçeşitliliği korumak için millî park ve Ramsar alanlarının genişletilmesi',
    ],
    correctIndex: 3,
    explanation:
      'Sulak alanların (ör. Ramsar sahaları) kurutulması su döngüsünü, yerel iklimi ve göçmen kuşların yaşam alanlarını tahrip ettiği için sürdürülebilir kalkınma ilkesiyle tamamen çelişir.',
    relatedRiverIds: [],
  },
];
