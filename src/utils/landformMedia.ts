import type { AtlasEntry, AtlasModuleId, River } from '../types/geography';

export interface LandformPhoto {
  src: string;
  alt: string;
  caption: string;
}

/**
 * Fallback generic landform photos (kept only for safety if a custom/unknown entry ID is passed).
 */
export const LANDFORM_IMAGES = {
  volcanicMountain: '/src/assets/images/landform_volcanic_mountain_1795961676035.jpg',
  foldMountain: '/src/assets/images/landform_fold_mountain_1795961677706.jpg',
  karstLake: '/src/assets/images/landform_karst_lake_1795961678323.jpg',
  gulfStrait: '/src/assets/images/landform_gulf_strait_1795961679883.jpg',
  worldRiver: '/src/assets/images/landform_world_river_1795961680383.jpg',
  worldRegion: '/src/assets/images/landform_world_region_1795961680937.jpg',
  alpineLake: '/src/assets/images/turkey_mountains_lakes_1795893172992.jpg',
  riverValley: '/src/assets/images/hero_anatolia_river_valley_1795796682057.jpg',
  egeMenderes: '/src/assets/images/unit_ege_menderes_1795796702024.jpg',
  canyonDam: '/src/assets/images/unit_firat_dam_canyon_1795796683591.jpg',
  riverDelta: '/src/assets/images/unit_karadeniz_delta_1795796684957.jpg',
  coastalBay: '/src/assets/images/hero_atlas_geography_1795893173771.jpg',
  worldLandforms: '/src/assets/images/world_atlas_landforms_1795893175242.jpg',
} as const;

/**
 * Explicit registry of authentic, landmark-specific photographs stored locally in
 * `public/assets/landforms/<id>.jpg` (served at `/assets/landforms/<id>.jpg`).
 * Every Turkish river (40) and every Turkey/World atlas entry (118) maps 1-to-1
 * to a real photograph of that exact geographical landform or landmark.
 */
export const LANDMARK_PHOTO_BY_ID: Record<string, string> = {
  // Türkiye Akarsuları (40)
  kizilirmak: '/assets/landforms/kizilirmak.jpg',
  yesilirmak: '/assets/landforms/yesilirmak.jpg',
  sakarya: '/assets/landforms/sakarya.jpg',
  coruh: '/assets/landforms/coruh.jpg',
  filyos: '/assets/landforms/filyos.jpg',
  bartin: '/assets/landforms/bartin.jpg',
  kelkit: '/assets/landforms/kelkit.jpg',
  harsit: '/assets/landforms/harsit.jpg',
  porsuk: '/assets/landforms/porsuk.jpg',
  delicay: '/assets/landforms/delicay.jpg',
  devrez: '/assets/landforms/devrez.jpg',
  gokirmak: '/assets/landforms/gokirmak.jpg',
  cekerek: '/assets/landforms/cekerek.jpg',
  meric: '/assets/landforms/meric.jpg',
  ergene: '/assets/landforms/ergene.jpg',
  susurluk: '/assets/landforms/susurluk.jpg',
  bakircay: '/assets/landforms/bakircay.jpg',
  gediz: '/assets/landforms/gediz.jpg',
  'kucuk-menderes': '/assets/landforms/kucuk-menderes.jpg',
  'buyuk-menderes': '/assets/landforms/buyuk-menderes.jpg',
  dalaman: '/assets/landforms/dalaman.jpg',
  esen: '/assets/landforms/esen.jpg',
  aksu: '/assets/landforms/aksu.jpg',
  kopru: '/assets/landforms/kopru.jpg',
  manavgat: '/assets/landforms/manavgat.jpg',
  goksu: '/assets/landforms/goksu.jpg',
  tarsus: '/assets/landforms/tarsus.jpg',
  seyhan: '/assets/landforms/seyhan.jpg',
  ceyhan: '/assets/landforms/ceyhan.jpg',
  asi: '/assets/landforms/asi.jpg',
  zamanti: '/assets/landforms/zamanti.jpg',
  firat: '/assets/landforms/firat.jpg',
  karasu: '/assets/landforms/karasu.jpg',
  murat: '/assets/landforms/murat.jpg',
  peri: '/assets/landforms/peri.jpg',
  dicle: '/assets/landforms/dicle.jpg',
  botan: '/assets/landforms/botan.jpg',
  zap: '/assets/landforms/zap.jpg',
  aras: '/assets/landforms/aras.jpg',
  kura: '/assets/landforms/kura.jpg',

  // Türkiye Gölleri (25)
  'van-golu': '/assets/landforms/van-golu.jpg',
  'tuz-golu': '/assets/landforms/tuz-golu.jpg',
  'beysehir-golu': '/assets/landforms/beysehir-golu.jpg',
  'egirdir-golu': '/assets/landforms/egirdir-golu.jpg',
  'salda-golu': '/assets/landforms/salda-golu.jpg',
  'iznik-golu': '/assets/landforms/iznik-golu.jpg',
  'sapanca-golu': '/assets/landforms/sapanca-golu.jpg',
  'nemrut-krater': '/assets/landforms/nemrut-krater.jpg',
  'tortum-golu': '/assets/landforms/tortum-golu.jpg',
  'bafa-golu': '/assets/landforms/bafa-golu.jpg',
  'buyukcekmece-golu': '/assets/landforms/buyukcekmece-golu.jpg',
  'terkos-golu': '/assets/landforms/terkos-golu.jpg',
  'manyas-kus-golu': '/assets/landforms/manyas-kus-golu.jpg',
  'uluabat-golu': '/assets/landforms/uluabat-golu.jpg',
  'cildir-golu': '/assets/landforms/cildir-golu.jpg',
  'marmara-golu': '/assets/landforms/marmara-golu.jpg',
  'koycegiz-golu': '/assets/landforms/koycegiz-golu.jpg',
  'eber-golu': '/assets/landforms/eber-golu.jpg',
  'aksehir-golu': '/assets/landforms/aksehir-golu.jpg',
  'ercek-golu': '/assets/landforms/ercek-golu.jpg',
  'hazar-golu-elazig': '/assets/landforms/hazar-golu-elazig.jpg',
  'balik-golu': '/assets/landforms/balik-golu.jpg',
  acigol: '/assets/landforms/acigol.jpg',
  'burdur-golu': '/assets/landforms/burdur-golu.jpg',
  'seyfe-golu': '/assets/landforms/seyfe-golu.jpg',

  // Türkiye Dağları (32)
  'kackar-daglari': '/assets/landforms/kackar-daglari.jpg',
  'kure-daglari': '/assets/landforms/kure-daglari.jpg',
  'ilgaz-daglari': '/assets/landforms/ilgaz-daglari.jpg',
  'koroglu-daglari': '/assets/landforms/koroglu-daglari.jpg',
  'canik-daglari': '/assets/landforms/canik-daglari.jpg',
  'yildiz-daglari': '/assets/landforms/yildiz-daglari.jpg',
  'samanli-daglari': '/assets/landforms/samanli-daglari.jpg',
  'bey-daglari': '/assets/landforms/bey-daglari.jpg',
  akdaglar: '/assets/landforms/akdaglar.jpg',
  'sogut-daglari': '/assets/landforms/sogut-daglari.jpg',
  'sultan-daglari': '/assets/landforms/sultan-daglari.jpg',
  'emir-daglari': '/assets/landforms/emir-daglari.jpg',
  'murat-dagi': '/assets/landforms/murat-dagi.jpg',
  'bolkar-daglari': '/assets/landforms/bolkar-daglari.jpg',
  aladaglar: '/assets/landforms/aladaglar.jpg',
  'tahtali-daglari': '/assets/landforms/tahtali-daglari.jpg',
  'malatya-daglari': '/assets/landforms/malatya-daglari.jpg',
  'munzur-daglari': '/assets/landforms/munzur-daglari.jpg',
  'otlukbeli-daglari': '/assets/landforms/otlukbeli-daglari.jpg',
  'mescit-daglari': '/assets/landforms/mescit-daglari.jpg',
  'palandoken-daglari': '/assets/landforms/palandoken-daglari.jpg',
  'allahuekber-daglari': '/assets/landforms/allahuekber-daglari.jpg',
  'aras-guneyi-daglari': '/assets/landforms/aras-guneyi-daglari.jpg',
  'van-dogusu-daglari': '/assets/landforms/van-dogusu-daglari.jpg',
  'guneydogu-toroslar': '/assets/landforms/guneydogu-toroslar.jpg',
  'cilo-sat': '/assets/landforms/cilo-sat.jpg',
  'kaz-daglari': '/assets/landforms/kaz-daglari.jpg',
  'madra-yunt-daglari': '/assets/landforms/madra-yunt-daglari.jpg',
  bozdaglar: '/assets/landforms/bozdaglar.jpg',
  'aydin-daglari': '/assets/landforms/aydin-daglari.jpg',
  'mentese-daglari': '/assets/landforms/mentese-daglari.jpg',
  'nur-amanos': '/assets/landforms/nur-amanos.jpg',

  // Türkiye Volkanik Dağları (12)
  'agri-dagi': '/assets/landforms/agri-dagi.jpg',
  'tendurek-dagi': '/assets/landforms/tendurek-dagi.jpg',
  'suphan-dagi': '/assets/landforms/suphan-dagi.jpg',
  'nemrut-volkani': '/assets/landforms/nemrut-volkani.jpg',
  'erciyes-dagi': '/assets/landforms/erciyes-dagi.jpg',
  'melendiz-dagi': '/assets/landforms/melendiz-dagi.jpg',
  'hasan-dagi': '/assets/landforms/hasan-dagi.jpg',
  'karacadag-konya': '/assets/landforms/karacadag-konya.jpg',
  'karadag-karaman': '/assets/landforms/karadag-karaman.jpg',
  karacadag: '/assets/landforms/karacadag.jpg',
  'kula-volkanlari': '/assets/landforms/kula-volkanlari.jpg',
  'uludag-batolit': '/assets/landforms/uludag-batolit.jpg',

  // Türkiye Ovaları ve Platoları (33)
  'cukurova-deltasi': '/assets/landforms/cukurova-deltasi.jpg',
  'bafra-ovasi': '/assets/landforms/bafra-ovasi.jpg',
  'carsamba-ovasi': '/assets/landforms/carsamba-ovasi.jpg',
  'silifke-ovasi': '/assets/landforms/silifke-ovasi.jpg',
  'gediz-menemen-ovasi': '/assets/landforms/gediz-menemen-ovasi.jpg',
  'konya-ovasi': '/assets/landforms/konya-ovasi.jpg',
  'igdir-ovasi': '/assets/landforms/igdir-ovasi.jpg',
  'harran-altinbasak-ovasi': '/assets/landforms/harran-altinbasak-ovasi.jpg',
  'amik-ovasi': '/assets/landforms/amik-ovasi.jpg',
  'elmali-ovasi': '/assets/landforms/elmali-ovasi.jpg',
  'pasinler-erzurum-ovasi': '/assets/landforms/pasinler-erzurum-ovasi.jpg',
  'ergene-ovasi': '/assets/landforms/ergene-ovasi.jpg',
  'buyuk-menderes-ovasi': '/assets/landforms/buyuk-menderes-ovasi.jpg',
  'kucuk-menderes-ovasi': '/assets/landforms/kucuk-menderes-ovasi.jpg',
  'sakarya-ovasi': '/assets/landforms/sakarya-ovasi.jpg',
  'bursa-ovasi': '/assets/landforms/bursa-ovasi.jpg',
  'antalya-ovasi': '/assets/landforms/antalya-ovasi.jpg',
  yuksekova: '/assets/landforms/yuksekova.jpg',
  'mus-ovasi': '/assets/landforms/mus-ovasi.jpg',
  'aksaray-ovasi': '/assets/landforms/aksaray-ovasi.jpg',
  'catalca-platosu': '/assets/landforms/catalca-platosu.jpg',
  'kocaeli-platosu': '/assets/landforms/kocaeli-platosu.jpg',
  'cihanbeyli-platosu': '/assets/landforms/cihanbeyli-platosu.jpg',
  'bozok-platosu': '/assets/landforms/bozok-platosu.jpg',
  'yazilikaya-platosu': '/assets/landforms/yazilikaya-platosu.jpg',
  'uzunyayla-platosu': '/assets/landforms/uzunyayla-platosu.jpg',
  'obruk-platosu': '/assets/landforms/obruk-platosu.jpg',
  'haymana-platosu': '/assets/landforms/haymana-platosu.jpg',
  'gaziantep-platosu': '/assets/landforms/gaziantep-platosu.jpg',
  'sanliurfa-platosu': '/assets/landforms/sanliurfa-platosu.jpg',
  'teke-platosu': '/assets/landforms/teke-platosu.jpg',
  'taseli-platosu': '/assets/landforms/taseli-platosu.jpg',
  'erzurum-kars-platosu': '/assets/landforms/erzurum-kars-platosu.jpg',

  // Türkiye Körfez ve Yarımadaları (21)
  'saros-korfezi': '/assets/landforms/saros-korfezi.jpg',
  'edremit-korfezi': '/assets/landforms/edremit-korfezi.jpg',
  'candarli-korfezi': '/assets/landforms/candarli-korfezi.jpg',
  'izmir-korfezi': '/assets/landforms/izmir-korfezi.jpg',
  'gokova-korfezi': '/assets/landforms/gokova-korfezi.jpg',
  'fethiye-korfezi': '/assets/landforms/fethiye-korfezi.jpg',
  'izmit-korfezi': '/assets/landforms/izmit-korfezi.jpg',
  'gemlik-korfezi': '/assets/landforms/gemlik-korfezi.jpg',
  'antalya-korfezi': '/assets/landforms/antalya-korfezi.jpg',
  'iskenderun-korfezi': '/assets/landforms/iskenderun-korfezi.jpg',
  'gelibolu-yarimadasi': '/assets/landforms/gelibolu-yarimadasi.jpg',
  'biga-yarimadasi': '/assets/landforms/biga-yarimadasi.jpg',
  'catalca-yarimadasi': '/assets/landforms/catalca-yarimadasi.jpg',
  'kocaeli-yarimadasi': '/assets/landforms/kocaeli-yarimadasi.jpg',
  'kapidag-yarimadasi': '/assets/landforms/kapidag-yarimadasi.jpg',
  'sinop-yarimadasi': '/assets/landforms/sinop-yarimadasi.jpg',
  'teke-yarimadasi': '/assets/landforms/teke-yarimadasi.jpg',
  'taseli-yarimadasi': '/assets/landforms/taseli-yarimadasi.jpg',
  'bodrum-yarimadasi': '/assets/landforms/bodrum-yarimadasi.jpg',
  'datca-yarimadasi': '/assets/landforms/datca-yarimadasi.jpg',
  'cesme-karaburun': '/assets/landforms/cesme-karaburun.jpg',

  // Dünya Akarsuları (35)
  nil: '/assets/landforms/nil.jpg',
  amazon: '/assets/landforms/amazon.jpg',
  kongo: '/assets/landforms/kongo.jpg',
  mississippi: '/assets/landforms/mississippi.jpg',
  missouri: '/assets/landforms/missouri.jpg',
  colorado: '/assets/landforms/colorado.jpg',
  yukon: '/assets/landforms/yukon.jpg',
  mackenzie: '/assets/landforms/mackenzie.jpg',
  parana: '/assets/landforms/parana.jpg',
  'rio-de-la-plata': '/assets/landforms/rio-de-la-plata.jpg',
  orange: '/assets/landforms/orange.jpg',
  nijer: '/assets/landforms/nijer.jpg',
  yangtze: '/assets/landforms/yangtze.jpg',
  'hoang-ho': '/assets/landforms/hoang-ho.jpg',
  ganj: '/assets/landforms/ganj.jpg',
  indus: '/assets/landforms/indus.jpg',
  brahmaputra: '/assets/landforms/brahmaputra.jpg',
  mekong: '/assets/landforms/mekong.jpg',
  amur: '/assets/landforms/amur.jpg',
  'firat-nehri': '/assets/landforms/firat-nehri.jpg',
  'dicle-nehri': '/assets/landforms/dicle-nehri.jpg',
  amuderya: '/assets/landforms/amuderya.jpg',
  siriderya: '/assets/landforms/siriderya.jpg',
  tuna: '/assets/landforms/tuna.jpg',
  ren: '/assets/landforms/ren.jpg',
  volga: '/assets/landforms/volga.jpg',
  don: '/assets/landforms/don.jpg',
  dinyeper: '/assets/landforms/dinyeper.jpg',
  dinyester: '/assets/landforms/dinyester.jpg',
  obi: '/assets/landforms/obi.jpg',
  yenisey: '/assets/landforms/yenisey.jpg',
  lena: '/assets/landforms/lena.jpg',
  zambezi: '/assets/landforms/zambezi.jpg',
  darling: '/assets/landforms/darling.jpg',
  murray: '/assets/landforms/murray.jpg',

  // Dünya Gölleri (21)
  hazar: '/assets/landforms/hazar.jpg',
  superior: '/assets/landforms/superior.jpg',
  michigan: '/assets/landforms/michigan.jpg',
  huron: '/assets/landforms/huron.jpg',
  erie: '/assets/landforms/erie.jpg',
  ontario: '/assets/landforms/ontario.jpg',
  baykal: '/assets/landforms/baykal.jpg',
  victoria: '/assets/landforms/victoria.jpg',
  tanganyika: '/assets/landforms/tanganyika.jpg',
  aral: '/assets/landforms/aral.jpg',
  'lut-golu': '/assets/landforms/lut-golu.jpg',
  titicaca: '/assets/landforms/titicaca.jpg',
  'finlandiya-golleri': '/assets/landforms/finlandiya-golleri.jpg',
  balkas: '/assets/landforms/balkas.jpg',
  issik: '/assets/landforms/issik.jpg',
  malavi: '/assets/landforms/malavi.jpg',
  ladoga: '/assets/landforms/ladoga.jpg',
  onega: '/assets/landforms/onega.jpg',
  'buyuk-tuz': '/assets/landforms/buyuk-tuz.jpg',
  cad: '/assets/landforms/cad.jpg',
  turkana: '/assets/landforms/turkana.jpg',

  // Dünya Dağları (16)
  himalayalar: '/assets/landforms/himalayalar.jpg',
  'and-daglari': '/assets/landforms/and-daglari.jpg',
  'kayalik-daglari': '/assets/landforms/kayalik-daglari.jpg',
  alpler: '/assets/landforms/alpler.jpg',
  'atlas-daglari': '/assets/landforms/atlas-daglari.jpg',
  'kafkas-daglari': '/assets/landforms/kafkas-daglari.jpg',
  'ural-daglari': '/assets/landforms/ural-daglari.jpg',
  'apalas-daglari': '/assets/landforms/apalas-daglari.jpg',
  'iskandinav-daglari': '/assets/landforms/iskandinav-daglari.jpg',
  kilimanjaro: '/assets/landforms/kilimanjaro.jpg',
  'hindikus-daglari': '/assets/landforms/hindikus-daglari.jpg',
  'altay-daglari': '/assets/landforms/altay-daglari.jpg',
  'tanri-daglari': '/assets/landforms/tanri-daglari.jpg',
  'toros-daglari': '/assets/landforms/toros-daglari.jpg',
  'elbruz-daglari': '/assets/landforms/elbruz-daglari.jpg',
  'karpat-daglari': '/assets/landforms/karpat-daglari.jpg',

  // Dünya Deniz ve Körfezleri (16)
  'akdeniz-dunya': '/assets/landforms/akdeniz-dunya.jpg',
  kizildeniz: '/assets/landforms/kizildeniz.jpg',
  'baltik-denizi': '/assets/landforms/baltik-denizi.jpg',
  'kuzey-denizi': '/assets/landforms/kuzey-denizi.jpg',
  'karayip-denizi': '/assets/landforms/karayip-denizi.jpg',
  'guney-cin-denizi': '/assets/landforms/guney-cin-denizi.jpg',
  'japon-denizi': '/assets/landforms/japon-denizi.jpg',
  'adriyatik-denizi': '/assets/landforms/adriyatik-denizi.jpg',
  'basra-korfezi': '/assets/landforms/basra-korfezi.jpg',
  'meksika-korfezi': '/assets/landforms/meksika-korfezi.jpg',
  'bengal-korfezi': '/assets/landforms/bengal-korfezi.jpg',
  'gine-korfezi': '/assets/landforms/gine-korfezi.jpg',
  'hudson-korfezi': '/assets/landforms/hudson-korfezi.jpg',
  'alaska-korfezi': '/assets/landforms/alaska-korfezi.jpg',
  'aden-korfezi': '/assets/landforms/aden-korfezi.jpg',
  'tayland-korfezi': '/assets/landforms/tayland-korfezi.jpg',

  // Dünya Kanal ve Boğazları (15)
  'suveys-kanali': '/assets/landforms/suveys-kanali.jpg',
  'panama-kanali': '/assets/landforms/panama-kanali.jpg',
  'kiel-kanali': '/assets/landforms/kiel-kanali.jpg',
  'korint-kanali': '/assets/landforms/korint-kanali.jpg',
  'turk-bogazlari': '/assets/landforms/turk-bogazlari.jpg',
  'cebelitarik-bogazi': '/assets/landforms/cebelitarik-bogazi.jpg',
  'dover-bogazi': '/assets/landforms/dover-bogazi.jpg',
  'babulmendep-bogazi': '/assets/landforms/babulmendep-bogazi.jpg',
  'hurmuz-bogazi': '/assets/landforms/hurmuz-bogazi.jpg',
  'malakka-bogazi': '/assets/landforms/malakka-bogazi.jpg',
  'bering-bogazi': '/assets/landforms/bering-bogazi.jpg',
  'macellan-bogazi': '/assets/landforms/macellan-bogazi.jpg',
  'umit-burnu': '/assets/landforms/umit-burnu.jpg',
  'luzon-bogazi': '/assets/landforms/luzon-bogazi.jpg',
  'makassar-bogazi': '/assets/landforms/makassar-bogazi.jpg',

  // Dünya Ülkeleri (30)
  almanya: '/assets/landforms/almanya.jpg',
  norvec: '/assets/landforms/norvec.jpg',
  japonya: '/assets/landforms/japonya.jpg',
  cin: '/assets/landforms/cin.jpg',
  hindistan: '/assets/landforms/hindistan.jpg',
  rusya: '/assets/landforms/rusya.jpg',
  abd: '/assets/landforms/abd.jpg',
  brezilya: '/assets/landforms/brezilya.jpg',
  misir: '/assets/landforms/misir.jpg',
  nijerya: '/assets/landforms/nijerya.jpg',
  'guney-afrika': '/assets/landforms/guney-afrika.jpg',
  avustralya: '/assets/landforms/avustralya.jpg',
  isvicre: '/assets/landforms/isvicre.jpg',
  'birlesik-krallik': '/assets/landforms/birlesik-krallik.jpg',
  fransa: '/assets/landforms/fransa.jpg',
  ispanya: '/assets/landforms/ispanya.jpg',
  italya: '/assets/landforms/italya.jpg',
  katar: '/assets/landforms/katar.jpg',
  iran: '/assets/landforms/iran.jpg',
  kazakistan: '/assets/landforms/kazakistan.jpg',
  'guney-kore': '/assets/landforms/guney-kore.jpg',
  malezya: '/assets/landforms/malezya.jpg',
  endonezya: '/assets/landforms/endonezya.jpg',
  fas: '/assets/landforms/fas.jpg',
  somali: '/assets/landforms/somali.jpg',
  meksika: '/assets/landforms/meksika.jpg',
  venezuela: '/assets/landforms/venezuela.jpg',
  sili: '/assets/landforms/sili.jpg',
  'yeni-zelanda': '/assets/landforms/yeni-zelanda.jpg',
  kuba: '/assets/landforms/kuba.jpg',

  // Dünya Önemli Bölgeleri (10)
  'amazon-havzasi': '/assets/landforms/amazon-havzasi.jpg',
  'kongo-havzasi': '/assets/landforms/kongo-havzasi.jpg',
  'sahra-col-kusagi': '/assets/landforms/sahra-col-kusagi.jpg',
  'tundra-siberya': '/assets/landforms/tundra-siberya.jpg',
  'muson-asyasi': '/assets/landforms/muson-asyasi.jpg',
  'bati-avrupa-sanayi': '/assets/landforms/bati-avrupa-sanayi.jpg',
  'kuzey-amerika-dogu': '/assets/landforms/kuzey-amerika-dogu.jpg',
  'ortadogu-petrol': '/assets/landforms/ortadogu-petrol.jpg',
  'pasifik-ates-cemberi': '/assets/landforms/pasifik-ates-cemberi.jpg',
  'alp-himalaya-deprem': '/assets/landforms/alp-himalaya-deprem.jpg',

  // Dünya Çölleri (12)
  'sahra-colu': '/assets/landforms/sahra-colu.jpg',
  'arabistan-colu': '/assets/landforms/arabistan-colu.jpg',
  'avustralya-colleri': '/assets/landforms/avustralya-colleri.jpg',
  'kalahari-colu': '/assets/landforms/kalahari-colu.jpg',
  'tar-colu': '/assets/landforms/tar-colu.jpg',
  'sonora-mojave-colu': '/assets/landforms/sonora-mojave-colu.jpg',
  'namib-colu': '/assets/landforms/namib-colu.jpg',
  'atacama-colu': '/assets/landforms/atacama-colu.jpg',
  'patagonya-colu': '/assets/landforms/patagonya-colu.jpg',
  'gobi-colu': '/assets/landforms/gobi-colu.jpg',
  'taklamakan-colu': '/assets/landforms/taklamakan-colu.jpg',
  'kizilkum-karakum-colu': '/assets/landforms/kizilkum-karakum-colu.jpg',
};

/**
 * Resolves the authentic photograph belonging to a specific Turkish river.
 */
export function getRiverLandformPhoto(river: River): LandformPhoto {
  const exactSrc = LANDMARK_PHOTO_BY_ID[river.id];
  const caption = river.delta
    ? `${river.name} · ${river.delta}`
    : `${river.name} · ${river.basinLabel} Havzası`;

  if (exactSrc) {
    return {
      src: exactSrc,
      alt: `${river.name} akarsuyu gerçek görünümü`,
      caption,
    };
  }

  return {
    src: LANDFORM_IMAGES.riverValley,
    alt: `${river.name} akarsuyu görünümü`,
    caption,
  };
}

/**
 * Resolves the authentic photograph belonging to a specific Turkey or World atlas module entry.
 */
export function getAtlasEntryPhoto(
  moduleId: AtlasModuleId,
  entry: AtlasEntry
): LandformPhoto {
  const exactSrc = LANDMARK_PHOTO_BY_ID[entry.id];
  const caption = `${entry.name} · ${entry.category}`;

  if (exactSrc) {
    return {
      src: exactSrc,
      alt: `${entry.name} (${entry.region}) gerçek görünümü`,
      caption,
    };
  }

  // Fallback only if an unexpected ID is passed
  const fallbackByModule: Partial<Record<AtlasModuleId, string>> = {
    'turkiye-daglari': LANDFORM_IMAGES.foldMountain,
    'turkiye-volkanik-daglari': LANDFORM_IMAGES.volcanicMountain,
    'turkiye-ovalari': LANDFORM_IMAGES.riverDelta,
    'turkiye-platolari': LANDFORM_IMAGES.foldMountain,
    'turkiye-golleri': LANDFORM_IMAGES.karstLake,
    'turkiye-korfez-yarimada': LANDFORM_IMAGES.gulfStrait,
    'dunya-akarsulari': LANDFORM_IMAGES.worldRiver,
    'dunya-golleri': LANDFORM_IMAGES.alpineLake,
    'dunya-daglari': LANDFORM_IMAGES.foldMountain,
    'dunya-deniz-korfez': LANDFORM_IMAGES.coastalBay,
    'dunya-kanal-bogaz': LANDFORM_IMAGES.gulfStrait,
    'dunya-ulkeleri': LANDFORM_IMAGES.worldLandforms,
    'dunya-onemli-bolgeleri': LANDFORM_IMAGES.worldRegion,
    'dunya-colleri': LANDFORM_IMAGES.worldRegion,
  };

  return {
    src: fallbackByModule[moduleId] ?? LANDFORM_IMAGES.riverValley,
    alt: `${entry.name} görünümü`,
    caption,
  };
}
