import type {
  AtlasFeatureOverride,
  BuiltInAtlasModuleId,
  RiverGeometry,
} from '../types/geography';
import type { HiddenBlockMap, TextOverrideMap } from '../utils/textOverrides';
import type { AtlasCatalogOverridesMap } from '../utils/mapCatalogOverrides';

type NonRiverAtlasModuleId = Exclude<BuiltInAtlasModuleId, 'turkiye-akarsulari'>;

/**
 * Published default overrides baked into source defaults so every fresh visitor
 * sees the built-in maps, cover images, texts, catalog exclusions, and layout.
 * Anchored to the real UTC timestamp of the latest baked map release so older
 * remote snapshots do not overwrite newer baked maps, while any subsequent live
 * Admin Panel save in Cloudflare KV immediately takes precedence.
 */
export const PUBLISHED_DEFAULTS_VERSION = "2026-12-14T17:35:00.000Z";

export const PUBLISHED_DEFAULT_ATLAS_CATALOG_OVERRIDES: AtlasCatalogOverridesMap = {
  "dunya-akarsulari": {
    "added": [
      {
        "entry": {
          "id": "custom-item-kongo-nehri",
          "name": "Kongo Nehri",
          "category": "Afrika",
          "region": "Orta Afrika",
          "metric": "Özel unsur",
          "summary": "Orta Afrika haritasında eklenen afrika unsuru.",
          "examTip": "Harita üzerindeki konumunu komşu coğrafi unsurlarla birlikte tekrar edin."
        },
        "feature": {
          "entryId": "custom-item-kongo-nehri",
          "pinNumber": 32,
          "shape": "line",
          "coords": [
            1073,
            633
          ],
          "lines": [
            [
              [
                1046,
                670
              ],
              [
                1061,
                655
              ],
              [
                1060,
                648
              ],
              [
                1069,
                639
              ],
              [
                1077,
                610
              ],
              [
                1102,
                617
              ],
              [
                1134,
                617
              ]
            ],
            [
              [
                1084,
                699
              ],
              [
                1093,
                695
              ],
              [
                1092,
                682
              ],
              [
                1084,
                671
              ],
              [
                1087,
                663
              ],
              [
                1064,
                655
              ]
            ],
            [
              [
                1120,
                672
              ],
              [
                1115,
                654
              ],
              [
                1111,
                637
              ],
              [
                1095,
                625
              ],
              [
                1081,
                626
              ],
              [
                1070,
                638
              ]
            ]
          ],
          "accentColor": "#0369A1"
        }
      },
      {
        "entry": {
          "id": "custom-item-parana-nehri",
          "name": "Parana Nehri",
          "category": "Amerika",
          "region": "Güney Amerika",
          "metric": "Özel unsur",
          "summary": "Güney Amerika haritasında eklenen amerika unsuru.",
          "examTip": "Harita üzerindeki konumunu komşu coğrafi unsurlarla birlikte tekrar edin."
        },
        "feature": {
          "entryId": "custom-item-parana-nehri",
          "pinNumber": 31,
          "shape": "line",
          "coords": [
            658,
            782
          ],
          "lines": [
            [
              [
                664,
                718
              ],
              [
                669,
                727
              ],
              [
                661,
                738
              ],
              [
                656,
                762
              ],
              [
                663,
                775
              ],
              [
                658,
                782
              ],
              [
                653,
                797
              ],
              [
                646,
                813
              ],
              [
                644,
                824
              ],
              [
                655,
                834
              ]
            ],
            [
              [
                716,
                769
              ],
              [
                699,
                767
              ],
              [
                687,
                778
              ],
              [
                677,
                793
              ],
              [
                661,
                798
              ],
              [
                653,
                802
              ]
            ]
          ],
          "accentColor": "#9333EA"
        }
      }
    ],
    "renamed": {},
    "deletedIds": [
      "murray",
      "firat-nehri",
      "dicle-nehri",
      "kongo",
      "rio-de-la-plata",
      "parana"
    ]
  },
  "turkiye-daglari": {
    "added": [
      {
        "entry": {
          "id": "custom-item-geyik-daglari",
          "name": "Geyik Dağları",
          "category": "Kıvrım Dağları",
          "region": "Akdeniz",
          "metric": "Özel unsur",
          "summary": "Akdeniz haritasında eklenen kıvrım dağları unsuru.",
          "examTip": "Harita üzerindeki konumunu komşu coğrafi unsurlarla birlikte tekrar edin."
        },
        "feature": {
          "entryId": "custom-item-geyik-daglari",
          "pinNumber": 33,
          "shape": "line",
          "coords": [
            623,
            662
          ],
          "lines": [
            [
              [
                551,
                593
              ],
              [
                583,
                633
              ],
              [
                623,
                662
              ],
              [
                696,
                680
              ]
            ]
          ],
          "accentColor": "#0284C7"
        }
      },
      {
        "entry": {
          "id": "custom-item-dedegol-daglari",
          "name": "Dedegöl Dağları",
          "category": "Kıvrım Dağları",
          "region": "Akdeniz",
          "metric": "Özel unsur",
          "summary": "Akdeniz haritasında eklenen kıvrım dağları unsuru.",
          "examTip": "Harita üzerindeki konumunu komşu coğrafi unsurlarla birlikte tekrar edin."
        },
        "feature": {
          "entryId": "custom-item-dedegol-daglari",
          "pinNumber": 34,
          "shape": "line",
          "coords": [
            514,
            583
          ],
          "lines": [
            [
              [
                498,
                520
              ],
              [
                510,
                551
              ],
              [
                514,
                583
              ],
              [
                536,
                641
              ]
            ]
          ],
          "accentColor": "#0D9488"
        }
      }
    ],
    "renamed": {
      "kackar-daglari": {
        "name": "Doğu Karadeniz Dağları",
        "category": "Kıvrım Dağları",
        "region": "Doğu Karadeniz (Rize – Artvin)"
      },
      "sogut-daglari": {
        "name": "Katrancık Dağları",
        "category": "Kıvrım Dağları",
        "region": "Batı Akdeniz / Göller Yöresi (Burdur – Antalya)"
      }
    },
    "deletedIds": []
  },
  "turkiye-ovalari": {
    "added": [
      {
        "entry": {
          "id": "custom-item-karacabey-ovasi",
          "name": "Karacabey Ovası",
          "category": "Tektonik Ovalar",
          "region": "Güney Narmara",
          "metric": "Özel unsur",
          "summary": "Güney Narmara haritasında eklenen tektonik ovaları unsuru.",
          "examTip": "Harita üzerindeki konumunu komşu coğrafi unsurlarla birlikte tekrar edin."
        },
        "feature": {
          "entryId": "custom-item-karacabey-ovasi",
          "pinNumber": 20,
          "shape": "zone",
          "coords": [
            256,
            274
          ],
          "zones": [
            {
              "center": [
                256,
                274
              ],
              "rx": 37,
              "ry": 23,
              "rotation": 0
            }
          ],
          "accentColor": "#4F46E5"
        }
      },
      {
        "entry": {
          "id": "custom-item-bakircay-ovasi",
          "name": "Bakırçay Ovası",
          "category": "Tektonik Ovalar",
          "region": "ege",
          "metric": "Özel unsur",
          "summary": "ege haritasında eklenen delta ovaları unsuru.",
          "examTip": "Harita üzerindeki konumunu komşu coğrafi unsurlarla birlikte tekrar edin."
        },
        "feature": {
          "entryId": "custom-item-bakircay-ovasi",
          "pinNumber": 21,
          "shape": "zone",
          "coords": [
            182,
            395
          ],
          "zones": [
            {
              "center": [
                182,
                395
              ],
              "rx": 33,
              "ry": 13,
              "rotation": -27
            }
          ],
          "accentColor": "#DC2626"
        }
      }
    ],
    "renamed": {
      "gediz-menemen-ovasi": {
        "name": "Menemen (Gediz) Deltası",
        "category": "Tektonik Ovalar",
        "region": "Kıyı Ege (İzmir)"
      },
      "buyuk-menderes-ovasi": {
        "name": "Büyük Menderes Ovası",
        "category": "Tektonik Ovalar",
        "region": "Ege (Aydın – Denizli)"
      },
      "kucuk-menderes-ovasi": {
        "name": "Küçük Menderes Ovası",
        "category": "Tektonik Ovalar",
        "region": "Ege (İzmir – Ödemiş – Tire)"
      },
      "amik-ovasi": {
        "name": "Amik Ovası",
        "category": "Tektonik Ovalar",
        "region": "Doğu Akdeniz (Hatay)"
      },
      "pasinler-erzurum-ovasi": {
        "name": "Erzurum–Pasinler Ovası",
        "category": "Tektonik Ovalar",
        "region": "Doğu Anadolu (Erzurum)"
      },
      "sakarya-ovasi": {
        "name": "Sakarya (Adapazarı) Ovası",
        "category": "Tektonik Ovalar",
        "region": "Doğu Marmara (Sakarya)"
      },
      "aksaray-ovasi": {
        "name": "Aksaray Ovası",
        "category": "Tektonik Ovalar",
        "region": "İç Anadolu (Aksaray)"
      },
      "konya-ovasi": {
        "name": "Konya Ovası",
        "category": "Tektonik Ovalar",
        "region": "İç Anadolu (Konya)"
      },
      "elmali-ovasi": {
        "name": "Elmalı Karstik Ovası (Polye)",
        "category": "Karstik Ovalar",
        "region": "Batı Akdeniz (Antalya)"
      },
      "igdir-ovasi": {
        "name": "Iğdır Ovası",
        "category": "Tektonik Ovalar",
        "region": "Doğu Anadolu (Iğdır)"
      },
      "harran-altinbasak-ovasi": {
        "name": "Harran (Altınbaşak) Ovası",
        "category": "Tektonik Ovalar",
        "region": "Güneydoğu Anadolu (Şanlıurfa)"
      },
      "ergene-ovasi": {
        "name": "Ergene Ovası",
        "category": "Tektonik Ovalar",
        "region": "Marmara / Trakya (Tekirdağ – Edirne – Kırklareli)"
      },
      "bursa-ovasi": {
        "name": "Bursa Ovası",
        "category": "Tektonik Ovalar",
        "region": "Güney Marmara (Bursa)"
      },
      "antalya-ovasi": {
        "name": "Antalya Ovası",
        "category": "Karstik Ovalar",
        "region": "Batı Akdeniz (Antalya)"
      },
      "yuksekova": {
        "name": "Yüksekova",
        "category": "Tektonik Ovalar",
        "region": "Doğu Anadolu (Hakkâri)"
      },
      "mus-ovasi": {
        "name": "Muş Ovası",
        "category": "Tektonik Ovalar",
        "region": "Doğu Anadolu (Muş)"
      }
    },
    "deletedIds": [
      "silifke-ovasi"
    ]
  },
  "turkiye-platolari": {
    "added": [],
    "renamed": {
      "erzurum-kars-platosu": {
        "name": "Erzurum–Kars Lav Platosu",
        "category": "Volkanik Platolar",
        "region": "Kuzeydoğu Anadolu (Erzurum – Kars – Ardahan)"
      },
      "teke-platosu": {
        "name": "Teke Platosu",
        "category": "Karstik Platolar",
        "region": "Batı Akdeniz (Antalya – Burdur)"
      },
      "taseli-platosu": {
        "name": "Taşeli Platosu",
        "category": "Karstik Platolar",
        "region": "Orta Akdeniz (Mersin – Karaman)"
      }
    },
    "deletedIds": []
  }
};

export const PUBLISHED_DEFAULT_TEXT_OVERRIDES: TextOverrideMap = {
  "anasayfa::p::jnib5g": "40 akarsu, 25 göl, 32 kıvrım-kırık dağı, 12 volkanik dağ, 20 ova, 13 plato ve 25 körfez-yarımadayla Türkiye’nin fiziki coğrafyasını haritalar üzerinde oynayarak öğrenin.",
  "anasayfa::p::54z40p": "Coğrafya Atlası · Eğitim Platformu ( Türkiye ve Dünya Coğrafyası Modülleri )",
  "anasayfa::span::1d4mozu": "Soru Bankası",
  "anasayfa::span::1jjaqs7": "Soru Bankası",
  "turkiye::p::1e4wai5": "Türkiye’nin akarsuları, gölleri, dağları, volkanik dağları, ova ve platoları ile körfez-yarımadalarını etkileşimli dilsiz haritalar üzerinde eşleştirerek öğrenin.",
  "turkiye::span::3tgoyp": "Soru Bankası",
  "turkiye::p::ca93mk": "7 etkileşimli Türkiye  harita modülü",
  "turkiye::p::9kgs4r": "40 akarsu, 6 su havzası ve etkileşimli harita oyunu",
  "anasayfa::p::12c8ox6": "Coğrafya Atlası: Türkiye ve Dünya Coğrafyası Modülleri",
  "oyun::h2::beijnl": "Türkiye Akarsu Rehberi",
  "anasayfa::p::8xbbgu": "Coğrafya Atlası: Türkiye ve Dünya Coğrafyası Modülleri",
  "anasayfa::span::192t9vl": "Sorular",
  "oyun::p::4sbu5c": "Renkli kutuyu tutup haritadaki akarsuya sürükleyin veya tıklayarak eşleştirin"
};

export const PUBLISHED_DEFAULT_HIDDEN_BLOCKS: HiddenBlockMap = {
  "anasayfa::p::lgntbt": "Yazı: Lise Coğrafya Portalı · 9–12.…",
  "turkiye::p::wgxktq": "Yazı: Türkiye Coğrafyası · 10–11. S…",
  "turkiye::span::1b02d9j": "Yazı: 10–11. Sınıf · TYT/AYT",
  "turkiye::span::ld0ik7": "Yazı: 10. Sınıf · TYT",
  "turkiye::span::m5xxlx": "Yazı: 10–11. Sınıf · TYT / AYT",
  "dunya::span::1gnir69": "Yazı: 0 1 · 10–11. Sınıf · TYT/AYT",
  "dunya::span::kd6buu": "Yazı: 0 2 · 10–11. Sınıf · TYT/AYT",
  "dunya::span::1ld7wne": "Yazı: 0 3 · 10. Sınıf · TYT/AYT",
  "dunya::span::145056g": "Yazı: 0 4 · 10–11. Sınıf · TYT/AYT",
  "dunya::span::fhgior": "Yazı: 0 5 · 11–12. Sınıf · AYT",
  "dunya::span::q6cdo0": "Yazı: 0 6 · 9–11. Sınıf · TYT/AYT",
  "dunya::span::y8qtiv": "Yazı: 0 7 · 10–11. Sınıf · TYT/AYT",
  "dunya::span::1wdfity": "Yazı: 0 8 · 9–11. Sınıf · TYT/AYT",
  "atlas:dunya-ulkeleri::span::6uuk4": "Yazı: Sınav Notu:",
  "atlas:dunya-ulkeleri::p::16mt6du": "Yazı: Dünya Atlası · 11–12. Sınıf ·…",
  "atlas:dunya-ulkeleri::span::158hkfx": "Yazı: 11–12. Sınıf · AYT",
  "atlas:dunya-akarsulari::p::paczwo": "Yazı: Dünya Atlası · 10–11. Sınıf ·…",
  "atlas:dunya-akarsulari::span::1b02d9j": "Yazı: 10–11. Sınıf · TYT/AYT",
  "atlas:dunya-golleri::p::paczwo": "Yazı: Dünya Atlası · 10–11. Sınıf ·…",
  "atlas:dunya-golleri::span::1b02d9j": "Yazı: 10–11. Sınıf · TYT/AYT",
  "atlas:dunya-daglari::p::18p262n": "Yazı: Dünya Atlası · 10. Sınıf · TY…",
  "atlas:dunya-daglari::span::p5n492": "Yazı: 10. Sınıf · TYT/AYT",
  "atlas:dunya-deniz-korfez::p::paczwo": "Yazı: Dünya Atlası · 10–11. Sınıf ·…",
  "atlas:dunya-deniz-korfez::span::1b02d9j": "Yazı: 10–11. Sınıf · TYT/AYT",
  "atlas:dunya-onemli-bolgeleri::p::139u86y": "Yazı: Dünya Atlası · 9–11. Sınıf ·…",
  "atlas:dunya-onemli-bolgeleri::span::13jbvfb": "Yazı: 9–11. Sınıf · TYT/AYT",
  "atlas:dunya-kanal-bogaz::p::paczwo": "Yazı: Dünya Atlası · 10–11. Sınıf ·…",
  "atlas:dunya-kanal-bogaz::span::1b02d9j": "Yazı: 10–11. Sınıf · TYT/AYT",
  "atlas:dunya-colleri::p::139u86y": "Yazı: Dünya Atlası · 9–11. Sınıf ·…",
  "atlas:dunya-colleri::span::13jbvfb": "Yazı: 9–11. Sınıf · TYT/AYT",
  "atlas:turkiye-platolari::p::1y14t3e": "Yazı: Türkiye Atlası · 10–11. Sınıf…",
  "atlas:turkiye-platolari::span::m5xxlx": "Yazı: 10–11. Sınıf · TYT / AYT",
  "atlas:turkiye-golleri::span::ld0ik7": "Yazı: 10. Sınıf · TYT",
  "atlas:turkiye-golleri::p::21my06": "Yazı: Türkiye Atlası · 10. Sınıf ·…",
  "atlas:turkiye-daglari::span::ld0ik7": "Yazı: 10. Sınıf · TYT",
  "atlas:turkiye-daglari::p::21my06": "Yazı: Türkiye Atlası · 10. Sınıf ·…",
  "atlas:turkiye-volkanik-daglari::p::21my06": "Yazı: Türkiye Atlası · 10. Sınıf ·…",
  "atlas:turkiye-volkanik-daglari::span::ld0ik7": "Yazı: 10. Sınıf · TYT",
  "atlas:turkiye-ovalari::p::1y14t3e": "Yazı: Türkiye Atlası · 10–11. Sınıf…",
  "atlas:turkiye-ovalari::span::m5xxlx": "Yazı: 10–11. Sınıf · TYT / AYT",
  "atlas:turkiye-korfez-yarimada::p::21my06": "Yazı: Türkiye Atlası · 10. Sınıf ·…",
  "atlas:turkiye-korfez-yarimada::span::ld0ik7": "Yazı: 10. Sınıf · TYT",
  "oyun::p::bp5l08": "Yazı: 40 akarsuyu havza, uzunluk, d…"
};

export const PUBLISHED_DEFAULT_RIVER_GEOMETRY: Record<string, RiverGeometry> = {
  "kizilirmak": {
    "pinX": 889,
    "pinY": 501,
    "branches": [
      [
        {
          "x": 1052,
          "y": 136
        },
        {
          "x": 1044,
          "y": 146
        },
        {
          "x": 1040,
          "y": 159
        },
        {
          "x": 1034,
          "y": 176
        },
        {
          "x": 1016,
          "y": 179
        },
        {
          "x": 998,
          "y": 191
        },
        {
          "x": 985,
          "y": 194
        },
        {
          "x": 964,
          "y": 172
        },
        {
          "x": 949,
          "y": 185
        },
        {
          "x": 939,
          "y": 200
        },
        {
          "x": 929,
          "y": 209
        },
        {
          "x": 903,
          "y": 212
        },
        {
          "x": 918,
          "y": 222
        },
        {
          "x": 940,
          "y": 230
        },
        {
          "x": 940,
          "y": 248
        },
        {
          "x": 930,
          "y": 265
        },
        {
          "x": 912,
          "y": 274
        },
        {
          "x": 895,
          "y": 287
        },
        {
          "x": 866,
          "y": 296
        },
        {
          "x": 852,
          "y": 310
        },
        {
          "x": 839,
          "y": 312
        },
        {
          "x": 819,
          "y": 313
        },
        {
          "x": 814,
          "y": 330
        },
        {
          "x": 799,
          "y": 345
        },
        {
          "x": 795,
          "y": 367
        },
        {
          "x": 805,
          "y": 385
        },
        {
          "x": 800,
          "y": 406
        },
        {
          "x": 794,
          "y": 424
        },
        {
          "x": 801,
          "y": 440
        },
        {
          "x": 807,
          "y": 459
        },
        {
          "x": 824,
          "y": 472
        },
        {
          "x": 840,
          "y": 482
        },
        {
          "x": 856,
          "y": 490
        },
        {
          "x": 874,
          "y": 495
        },
        {
          "x": 896,
          "y": 510
        },
        {
          "x": 913,
          "y": 520
        },
        {
          "x": 937,
          "y": 524
        },
        {
          "x": 951,
          "y": 523
        },
        {
          "x": 976,
          "y": 510
        },
        {
          "x": 987,
          "y": 499
        },
        {
          "x": 1009,
          "y": 490
        },
        {
          "x": 1016,
          "y": 483
        },
        {
          "x": 1037,
          "y": 474
        },
        {
          "x": 1051,
          "y": 461
        },
        {
          "x": 1070,
          "y": 450
        },
        {
          "x": 1085,
          "y": 440
        },
        {
          "x": 1096,
          "y": 421
        },
        {
          "x": 1111,
          "y": 409
        },
        {
          "x": 1129,
          "y": 397
        },
        {
          "x": 1146,
          "y": 394
        },
        {
          "x": 1158,
          "y": 394
        },
        {
          "x": 1181,
          "y": 382
        },
        {
          "x": 1202,
          "y": 377
        },
        {
          "x": 1224,
          "y": 374
        },
        {
          "x": 1241,
          "y": 368
        },
        {
          "x": 1258,
          "y": 365
        },
        {
          "x": 1280,
          "y": 368
        },
        {
          "x": 1294,
          "y": 377
        }
      ]
    ]
  },
  "yesilirmak": {
    "pinX": 1111,
    "pinY": 241,
    "branches": [
      [
        {
          "x": 1121,
          "y": 186
        },
        {
          "x": 1130,
          "y": 204
        },
        {
          "x": 1120,
          "y": 221
        },
        {
          "x": 1119,
          "y": 238
        },
        {
          "x": 1108,
          "y": 244
        },
        {
          "x": 1101,
          "y": 254
        },
        {
          "x": 1103,
          "y": 261
        },
        {
          "x": 1094,
          "y": 262
        },
        {
          "x": 1080,
          "y": 261
        },
        {
          "x": 1062,
          "y": 261
        },
        {
          "x": 1040,
          "y": 272
        },
        {
          "x": 1030,
          "y": 287
        },
        {
          "x": 1065,
          "y": 296
        },
        {
          "x": 1070,
          "y": 313
        },
        {
          "x": 1083,
          "y": 319
        },
        {
          "x": 1102,
          "y": 313
        },
        {
          "x": 1114,
          "y": 312
        },
        {
          "x": 1126,
          "y": 307
        },
        {
          "x": 1136,
          "y": 301
        },
        {
          "x": 1158,
          "y": 306
        },
        {
          "x": 1176,
          "y": 314
        },
        {
          "x": 1187,
          "y": 314
        },
        {
          "x": 1209,
          "y": 318
        }
      ]
    ]
  },
  "zap": {
    "pinX": 1885,
    "pinY": 627,
    "branches": [
      [
        {
          "x": 1905,
          "y": 561
        },
        {
          "x": 1903,
          "y": 567
        },
        {
          "x": 1900,
          "y": 575
        },
        {
          "x": 1897,
          "y": 583
        },
        {
          "x": 1899,
          "y": 597
        },
        {
          "x": 1901,
          "y": 611
        },
        {
          "x": 1897,
          "y": 623
        },
        {
          "x": 1884,
          "y": 634
        },
        {
          "x": 1872,
          "y": 642
        },
        {
          "x": 1865,
          "y": 655
        },
        {
          "x": 1854,
          "y": 658
        },
        {
          "x": 1841,
          "y": 663
        },
        {
          "x": 1858,
          "y": 697
        },
        {
          "x": 1890,
          "y": 713
        },
        {
          "x": 1918,
          "y": 730
        },
        {
          "x": 1935,
          "y": 737
        },
        {
          "x": 1941,
          "y": 749
        },
        {
          "x": 1930,
          "y": 761
        },
        {
          "x": 1915,
          "y": 762
        },
        {
          "x": 1900,
          "y": 778
        },
        {
          "x": 1891,
          "y": 798
        },
        {
          "x": 1874,
          "y": 819
        },
        {
          "x": 1858,
          "y": 847
        }
      ]
    ]
  },
  "dicle": {
    "pinX": 1584,
    "pinY": 644,
    "branches": [
      [
        {
          "x": 1416,
          "y": 545
        },
        {
          "x": 1437,
          "y": 565
        },
        {
          "x": 1447,
          "y": 561
        },
        {
          "x": 1461,
          "y": 558
        },
        {
          "x": 1474,
          "y": 562
        },
        {
          "x": 1480,
          "y": 573
        },
        {
          "x": 1485,
          "y": 578
        },
        {
          "x": 1487,
          "y": 585
        },
        {
          "x": 1486,
          "y": 591
        },
        {
          "x": 1496,
          "y": 598
        },
        {
          "x": 1495,
          "y": 609
        },
        {
          "x": 1495,
          "y": 627
        },
        {
          "x": 1499,
          "y": 631
        },
        {
          "x": 1510,
          "y": 632
        },
        {
          "x": 1514,
          "y": 635
        },
        {
          "x": 1518,
          "y": 635
        },
        {
          "x": 1523,
          "y": 631
        },
        {
          "x": 1533,
          "y": 631
        },
        {
          "x": 1537,
          "y": 628
        },
        {
          "x": 1542,
          "y": 628
        },
        {
          "x": 1551,
          "y": 633
        },
        {
          "x": 1576,
          "y": 631
        },
        {
          "x": 1586,
          "y": 637
        },
        {
          "x": 1598,
          "y": 637
        },
        {
          "x": 1608,
          "y": 642
        },
        {
          "x": 1615,
          "y": 643
        },
        {
          "x": 1639,
          "y": 641
        },
        {
          "x": 1645,
          "y": 635
        },
        {
          "x": 1649,
          "y": 635
        },
        {
          "x": 1651,
          "y": 637
        },
        {
          "x": 1658,
          "y": 638
        },
        {
          "x": 1665,
          "y": 646
        },
        {
          "x": 1670,
          "y": 662
        },
        {
          "x": 1669,
          "y": 673
        },
        {
          "x": 1676,
          "y": 677
        }
      ],
      [
        {
          "x": 1677,
          "y": 675
        },
        {
          "x": 1684,
          "y": 675
        },
        {
          "x": 1699,
          "y": 681
        },
        {
          "x": 1708,
          "y": 689
        },
        {
          "x": 1722,
          "y": 696
        },
        {
          "x": 1725,
          "y": 713
        },
        {
          "x": 1731,
          "y": 731
        },
        {
          "x": 1741,
          "y": 739
        },
        {
          "x": 1750,
          "y": 750
        },
        {
          "x": 1761,
          "y": 754
        },
        {
          "x": 1774,
          "y": 761
        },
        {
          "x": 1787,
          "y": 770
        },
        {
          "x": 1779,
          "y": 785
        },
        {
          "x": 1777,
          "y": 795
        },
        {
          "x": 1784,
          "y": 793
        },
        {
          "x": 1798,
          "y": 795
        },
        {
          "x": 1807,
          "y": 806
        },
        {
          "x": 1817,
          "y": 805
        },
        {
          "x": 1830,
          "y": 830
        },
        {
          "x": 1840,
          "y": 838
        },
        {
          "x": 1847,
          "y": 850
        },
        {
          "x": 1854,
          "y": 853
        }
      ]
    ]
  },
  "kura": {
    "pinX": 1717,
    "pinY": 214,
    "branches": [
      [
        {
          "x": 1723,
          "y": 178
        },
        {
          "x": 1734,
          "y": 175
        },
        {
          "x": 1752,
          "y": 175
        },
        {
          "x": 1757,
          "y": 171
        },
        {
          "x": 1763,
          "y": 148
        },
        {
          "x": 1769,
          "y": 141
        },
        {
          "x": 1766,
          "y": 134
        },
        {
          "x": 1767,
          "y": 131
        },
        {
          "x": 1772,
          "y": 130
        },
        {
          "x": 1783,
          "y": 133
        },
        {
          "x": 1788,
          "y": 140
        },
        {
          "x": 1788,
          "y": 147
        },
        {
          "x": 1791,
          "y": 149
        },
        {
          "x": 1812,
          "y": 151
        },
        {
          "x": 1814,
          "y": 149
        },
        {
          "x": 1813,
          "y": 142
        },
        {
          "x": 1816,
          "y": 138
        },
        {
          "x": 1814,
          "y": 130
        },
        {
          "x": 1823,
          "y": 117
        },
        {
          "x": 1823,
          "y": 112
        },
        {
          "x": 1826,
          "y": 108
        }
      ],
      [
        {
          "x": 1726,
          "y": 232
        },
        {
          "x": 1719,
          "y": 228
        },
        {
          "x": 1708,
          "y": 211
        },
        {
          "x": 1704,
          "y": 204
        },
        {
          "x": 1693,
          "y": 200
        },
        {
          "x": 1692,
          "y": 191
        },
        {
          "x": 1707,
          "y": 184
        },
        {
          "x": 1718,
          "y": 180
        }
      ],
      [
        {
          "x": 1822,
          "y": 115
        },
        {
          "x": 1828,
          "y": 107
        },
        {
          "x": 1854,
          "y": 105
        },
        {
          "x": 1854,
          "y": 112
        },
        {
          "x": 1862,
          "y": 120
        },
        {
          "x": 1877,
          "y": 126
        },
        {
          "x": 1959,
          "y": 123
        },
        {
          "x": 1988,
          "y": 143
        },
        {
          "x": 2001,
          "y": 147
        }
      ]
    ]
  },
  "botan": {
    "pinX": 1731,
    "pinY": 609,
    "branches": [
      [
        {
          "x": 1688,
          "y": 558
        },
        {
          "x": 1673,
          "y": 573
        },
        {
          "x": 1665,
          "y": 578
        },
        {
          "x": 1665,
          "y": 581
        },
        {
          "x": 1669,
          "y": 585
        },
        {
          "x": 1672,
          "y": 598
        },
        {
          "x": 1668,
          "y": 602
        },
        {
          "x": 1666,
          "y": 607
        },
        {
          "x": 1672,
          "y": 617
        },
        {
          "x": 1669,
          "y": 623
        },
        {
          "x": 1658,
          "y": 636
        }
      ],
      [
        {
          "x": 1738,
          "y": 601
        },
        {
          "x": 1722,
          "y": 601
        },
        {
          "x": 1713,
          "y": 605
        },
        {
          "x": 1691,
          "y": 604
        },
        {
          "x": 1678,
          "y": 609
        },
        {
          "x": 1676,
          "y": 612
        }
      ],
      [
        {
          "x": 1732,
          "y": 603
        },
        {
          "x": 1758,
          "y": 609
        },
        {
          "x": 1791,
          "y": 601
        },
        {
          "x": 1810,
          "y": 577
        },
        {
          "x": 1821,
          "y": 573
        },
        {
          "x": 1833,
          "y": 580
        },
        {
          "x": 1830,
          "y": 592
        }
      ]
    ]
  },
  "seyhan": {
    "pinX": 1004,
    "pinY": 708,
    "branches": [
      [
        {
          "x": 1119,
          "y": 543
        },
        {
          "x": 1102,
          "y": 570
        },
        {
          "x": 1092,
          "y": 579
        },
        {
          "x": 1084,
          "y": 592
        },
        {
          "x": 1092,
          "y": 607
        },
        {
          "x": 1074,
          "y": 639
        },
        {
          "x": 1058,
          "y": 638
        },
        {
          "x": 1038,
          "y": 659
        },
        {
          "x": 1018,
          "y": 666
        },
        {
          "x": 1008,
          "y": 696
        },
        {
          "x": 994,
          "y": 721
        },
        {
          "x": 990,
          "y": 763
        },
        {
          "x": 948,
          "y": 785
        }
      ]
    ]
  },
  "zamanti": {
    "pinX": 1056,
    "pinY": 552,
    "branches": [
      [
        {
          "x": 1144,
          "y": 474
        },
        {
          "x": 1123,
          "y": 488
        },
        {
          "x": 1108,
          "y": 488
        },
        {
          "x": 1106,
          "y": 501
        },
        {
          "x": 1109,
          "y": 509
        },
        {
          "x": 1100,
          "y": 522
        },
        {
          "x": 1074,
          "y": 539
        },
        {
          "x": 1063,
          "y": 546
        },
        {
          "x": 1057,
          "y": 561
        },
        {
          "x": 1048,
          "y": 573
        },
        {
          "x": 1044,
          "y": 588
        },
        {
          "x": 1033,
          "y": 592
        },
        {
          "x": 1018,
          "y": 589
        },
        {
          "x": 1014,
          "y": 610
        },
        {
          "x": 1008,
          "y": 622
        },
        {
          "x": 1009,
          "y": 636
        },
        {
          "x": 999,
          "y": 652
        },
        {
          "x": 1008,
          "y": 665
        },
        {
          "x": 1016,
          "y": 675
        }
      ]
    ]
  },
  "tarsus": {
    "pinX": 917,
    "pinY": 735,
    "branches": [
      [
        {
          "x": 884,
          "y": 722
        },
        {
          "x": 898,
          "y": 728
        },
        {
          "x": 904,
          "y": 731
        },
        {
          "x": 914,
          "y": 736
        },
        {
          "x": 928,
          "y": 744
        },
        {
          "x": 940,
          "y": 752
        },
        {
          "x": 948,
          "y": 771
        },
        {
          "x": 942,
          "y": 779
        }
      ]
    ]
  },
  "goksu": {
    "pinX": 748,
    "pinY": 752,
    "branches": [
      [
        {
          "x": 697,
          "y": 734
        },
        {
          "x": 705,
          "y": 743
        },
        {
          "x": 712,
          "y": 746
        },
        {
          "x": 719,
          "y": 741
        },
        {
          "x": 723,
          "y": 739
        },
        {
          "x": 729,
          "y": 746
        },
        {
          "x": 755,
          "y": 761
        },
        {
          "x": 764,
          "y": 778
        },
        {
          "x": 772,
          "y": 778
        },
        {
          "x": 784,
          "y": 789
        },
        {
          "x": 786,
          "y": 805
        },
        {
          "x": 796,
          "y": 809
        },
        {
          "x": 813,
          "y": 823
        },
        {
          "x": 829,
          "y": 829
        },
        {
          "x": 842,
          "y": 830
        },
        {
          "x": 851,
          "y": 834
        }
      ]
    ]
  },
  "buyuk-menderes": {
    "pinX": 313,
    "pinY": 603,
    "branches": [
      [
        {
          "x": 136,
          "y": 651
        },
        {
          "x": 147,
          "y": 648
        },
        {
          "x": 162,
          "y": 647
        },
        {
          "x": 168,
          "y": 631
        },
        {
          "x": 176,
          "y": 617
        },
        {
          "x": 200,
          "y": 616
        },
        {
          "x": 212,
          "y": 622
        },
        {
          "x": 259,
          "y": 613
        },
        {
          "x": 302,
          "y": 607
        },
        {
          "x": 326,
          "y": 606
        },
        {
          "x": 333,
          "y": 588
        },
        {
          "x": 360,
          "y": 574
        },
        {
          "x": 356,
          "y": 561
        },
        {
          "x": 367,
          "y": 550
        },
        {
          "x": 383,
          "y": 549
        },
        {
          "x": 404,
          "y": 528
        },
        {
          "x": 414,
          "y": 511
        },
        {
          "x": 426,
          "y": 498
        }
      ],
      [
        {
          "x": 213,
          "y": 625
        },
        {
          "x": 225,
          "y": 639
        },
        {
          "x": 237,
          "y": 662
        },
        {
          "x": 234,
          "y": 678
        },
        {
          "x": 241,
          "y": 689
        },
        {
          "x": 247,
          "y": 701
        }
      ],
      [
        {
          "x": 256,
          "y": 616
        },
        {
          "x": 265,
          "y": 632
        },
        {
          "x": 277,
          "y": 646
        },
        {
          "x": 292,
          "y": 666
        },
        {
          "x": 305,
          "y": 661
        },
        {
          "x": 319,
          "y": 653
        },
        {
          "x": 330,
          "y": 659
        },
        {
          "x": 341,
          "y": 651
        },
        {
          "x": 353,
          "y": 649
        }
      ],
      [
        {
          "x": 475,
          "y": 525
        },
        {
          "x": 463,
          "y": 529
        },
        {
          "x": 446,
          "y": 542
        },
        {
          "x": 428,
          "y": 548
        },
        {
          "x": 414,
          "y": 563
        },
        {
          "x": 404,
          "y": 580
        },
        {
          "x": 381,
          "y": 590
        },
        {
          "x": 374,
          "y": 574
        },
        {
          "x": 362,
          "y": 572
        }
      ]
    ]
  },
  "kucuk-menderes": {
    "pinX": 201,
    "pinY": 569,
    "branches": [
      [
        {
          "x": 150,
          "y": 592
        },
        {
          "x": 163,
          "y": 588
        },
        {
          "x": 170,
          "y": 580
        },
        {
          "x": 170,
          "y": 568
        },
        {
          "x": 186,
          "y": 567
        },
        {
          "x": 208,
          "y": 570
        },
        {
          "x": 227,
          "y": 566
        },
        {
          "x": 252,
          "y": 575
        },
        {
          "x": 257,
          "y": 569
        },
        {
          "x": 248,
          "y": 560
        },
        {
          "x": 252,
          "y": 549
        },
        {
          "x": 272,
          "y": 554
        },
        {
          "x": 282,
          "y": 558
        }
      ]
    ]
  },
  "gediz": {
    "pinX": 296,
    "pinY": 508,
    "branches": [
      [
        {
          "x": 115,
          "y": 502
        },
        {
          "x": 130,
          "y": 498
        },
        {
          "x": 146,
          "y": 500
        },
        {
          "x": 180,
          "y": 500
        },
        {
          "x": 202,
          "y": 514
        },
        {
          "x": 225,
          "y": 518
        },
        {
          "x": 237,
          "y": 521
        },
        {
          "x": 249,
          "y": 522
        },
        {
          "x": 262,
          "y": 515
        },
        {
          "x": 285,
          "y": 498
        },
        {
          "x": 296,
          "y": 506
        },
        {
          "x": 310,
          "y": 512
        },
        {
          "x": 322,
          "y": 521
        },
        {
          "x": 343,
          "y": 513
        },
        {
          "x": 359,
          "y": 505
        },
        {
          "x": 364,
          "y": 490
        },
        {
          "x": 373,
          "y": 476
        },
        {
          "x": 393,
          "y": 473
        },
        {
          "x": 410,
          "y": 473
        }
      ]
    ]
  },
  "susurluk": {
    "pinX": 283,
    "pinY": 371,
    "branches": [
      [
        {
          "x": 340,
          "y": 458
        },
        {
          "x": 325,
          "y": 443
        },
        {
          "x": 302,
          "y": 442
        },
        {
          "x": 276,
          "y": 430
        },
        {
          "x": 260,
          "y": 426
        },
        {
          "x": 248,
          "y": 424
        },
        {
          "x": 250,
          "y": 412
        },
        {
          "x": 255,
          "y": 394
        },
        {
          "x": 254,
          "y": 377
        },
        {
          "x": 263,
          "y": 368
        },
        {
          "x": 263,
          "y": 353
        },
        {
          "x": 263,
          "y": 340
        },
        {
          "x": 270,
          "y": 322
        },
        {
          "x": 274,
          "y": 309
        },
        {
          "x": 299,
          "y": 285
        }
      ]
    ]
  },
  "bakircay": {
    "pinX": 184,
    "pinY": 428,
    "branches": [
      [
        {
          "x": 225,
          "y": 432
        },
        {
          "x": 223,
          "y": 437
        },
        {
          "x": 215,
          "y": 444
        },
        {
          "x": 211,
          "y": 443
        },
        {
          "x": 200,
          "y": 431
        },
        {
          "x": 196,
          "y": 431
        },
        {
          "x": 184,
          "y": 436
        },
        {
          "x": 166,
          "y": 436
        },
        {
          "x": 159,
          "y": 440
        },
        {
          "x": 156,
          "y": 445
        },
        {
          "x": 145,
          "y": 445
        },
        {
          "x": 135,
          "y": 457
        }
      ]
    ]
  },
  "sakarya": {
    "pinX": 472,
    "pinY": 293,
    "branches": [
      [
        {
          "x": 520,
          "y": 464
        },
        {
          "x": 516,
          "y": 450
        },
        {
          "x": 508,
          "y": 442
        },
        {
          "x": 511,
          "y": 427
        },
        {
          "x": 529,
          "y": 408
        },
        {
          "x": 544,
          "y": 403
        },
        {
          "x": 556,
          "y": 419
        },
        {
          "x": 573,
          "y": 426
        },
        {
          "x": 585,
          "y": 436
        },
        {
          "x": 590,
          "y": 449
        },
        {
          "x": 614,
          "y": 456
        },
        {
          "x": 633,
          "y": 459
        },
        {
          "x": 649,
          "y": 456
        },
        {
          "x": 657,
          "y": 444
        },
        {
          "x": 650,
          "y": 433
        },
        {
          "x": 651,
          "y": 418
        },
        {
          "x": 650,
          "y": 401
        },
        {
          "x": 648,
          "y": 371
        },
        {
          "x": 632,
          "y": 360
        },
        {
          "x": 617,
          "y": 342
        },
        {
          "x": 580,
          "y": 341
        },
        {
          "x": 542,
          "y": 340
        },
        {
          "x": 525,
          "y": 338
        },
        {
          "x": 503,
          "y": 343
        },
        {
          "x": 475,
          "y": 331
        },
        {
          "x": 455,
          "y": 309
        },
        {
          "x": 459,
          "y": 296
        },
        {
          "x": 452,
          "y": 291
        },
        {
          "x": 465,
          "y": 281
        },
        {
          "x": 482,
          "y": 272
        },
        {
          "x": 490,
          "y": 264
        },
        {
          "x": 500,
          "y": 240
        },
        {
          "x": 510,
          "y": 230
        },
        {
          "x": 520,
          "y": 223
        },
        {
          "x": 511,
          "y": 219
        },
        {
          "x": 515,
          "y": 212
        },
        {
          "x": 519,
          "y": 206
        },
        {
          "x": 528,
          "y": 200
        }
      ]
    ]
  },
  "porsuk": {
    "pinX": 481,
    "pinY": 387,
    "branches": [
      [
        {
          "x": 444,
          "y": 436
        },
        {
          "x": 445,
          "y": 431
        },
        {
          "x": 453,
          "y": 422
        },
        {
          "x": 453,
          "y": 420
        },
        {
          "x": 448,
          "y": 415
        },
        {
          "x": 448,
          "y": 411
        },
        {
          "x": 451,
          "y": 405
        },
        {
          "x": 455,
          "y": 401
        },
        {
          "x": 458,
          "y": 401
        },
        {
          "x": 460,
          "y": 399
        },
        {
          "x": 469,
          "y": 392
        },
        {
          "x": 488,
          "y": 390
        },
        {
          "x": 489,
          "y": 382
        },
        {
          "x": 492,
          "y": 377
        },
        {
          "x": 507,
          "y": 376
        },
        {
          "x": 522,
          "y": 370
        },
        {
          "x": 539,
          "y": 371
        },
        {
          "x": 559,
          "y": 384
        },
        {
          "x": 568,
          "y": 388
        },
        {
          "x": 577,
          "y": 388
        },
        {
          "x": 580,
          "y": 386
        },
        {
          "x": 600,
          "y": 387
        },
        {
          "x": 607,
          "y": 381
        },
        {
          "x": 613,
          "y": 381
        },
        {
          "x": 626,
          "y": 391
        },
        {
          "x": 638,
          "y": 390
        },
        {
          "x": 640,
          "y": 392
        },
        {
          "x": 644,
          "y": 392
        }
      ]
    ]
  },
  "filyos": {
    "pinX": 683,
    "pinY": 205,
    "branches": [
      [
        {
          "x": 668,
          "y": 146
        },
        {
          "x": 671,
          "y": 152
        },
        {
          "x": 668,
          "y": 157
        },
        {
          "x": 670,
          "y": 169
        },
        {
          "x": 673,
          "y": 178
        },
        {
          "x": 664,
          "y": 186
        },
        {
          "x": 650,
          "y": 196
        },
        {
          "x": 645,
          "y": 218
        },
        {
          "x": 657,
          "y": 225
        },
        {
          "x": 644,
          "y": 240
        },
        {
          "x": 635,
          "y": 248
        },
        {
          "x": 622,
          "y": 254
        },
        {
          "x": 609,
          "y": 257
        },
        {
          "x": 591,
          "y": 265
        }
      ],
      [
        {
          "x": 673,
          "y": 181
        },
        {
          "x": 680,
          "y": 188
        },
        {
          "x": 692,
          "y": 192
        },
        {
          "x": 705,
          "y": 201
        },
        {
          "x": 723,
          "y": 196
        },
        {
          "x": 732,
          "y": 203
        },
        {
          "x": 758,
          "y": 200
        },
        {
          "x": 767,
          "y": 210
        },
        {
          "x": 793,
          "y": 219
        },
        {
          "x": 782,
          "y": 228
        },
        {
          "x": 756,
          "y": 229
        },
        {
          "x": 738,
          "y": 232
        },
        {
          "x": 720,
          "y": 237
        },
        {
          "x": 702,
          "y": 243
        },
        {
          "x": 685,
          "y": 252
        },
        {
          "x": 680,
          "y": 257
        }
      ]
    ]
  },
  "devrez": {
    "pinX": 830,
    "pinY": 236,
    "branches": [
      [
        {
          "x": 754,
          "y": 270
        },
        {
          "x": 771,
          "y": 272
        },
        {
          "x": 782,
          "y": 261
        },
        {
          "x": 790,
          "y": 248
        },
        {
          "x": 804,
          "y": 242
        },
        {
          "x": 818,
          "y": 238
        },
        {
          "x": 832,
          "y": 238
        },
        {
          "x": 846,
          "y": 232
        },
        {
          "x": 860,
          "y": 230
        },
        {
          "x": 867,
          "y": 224
        },
        {
          "x": 877,
          "y": 222
        },
        {
          "x": 887,
          "y": 218
        },
        {
          "x": 893,
          "y": 215
        },
        {
          "x": 899,
          "y": 211
        }
      ]
    ]
  },
  "gokirmak": {
    "pinX": 901,
    "pinY": 153,
    "branches": [
      [
        {
          "x": 795,
          "y": 165
        },
        {
          "x": 812,
          "y": 162
        },
        {
          "x": 826,
          "y": 162
        },
        {
          "x": 835,
          "y": 164
        },
        {
          "x": 854,
          "y": 160
        },
        {
          "x": 870,
          "y": 164
        },
        {
          "x": 882,
          "y": 152
        },
        {
          "x": 896,
          "y": 152
        },
        {
          "x": 908,
          "y": 144
        },
        {
          "x": 922,
          "y": 146
        },
        {
          "x": 932,
          "y": 156
        },
        {
          "x": 942,
          "y": 166
        },
        {
          "x": 956,
          "y": 172
        },
        {
          "x": 963,
          "y": 175
        }
      ]
    ]
  },
  "bartin": {
    "pinX": 798,
    "pinY": 129,
    "branches": [
      [
        {
          "x": 856,
          "y": 143
        },
        {
          "x": 832,
          "y": 144
        },
        {
          "x": 827,
          "y": 141
        },
        {
          "x": 823,
          "y": 141
        },
        {
          "x": 811,
          "y": 146
        },
        {
          "x": 791,
          "y": 144
        },
        {
          "x": 782,
          "y": 138
        },
        {
          "x": 773,
          "y": 136
        },
        {
          "x": 770,
          "y": 133
        },
        {
          "x": 765,
          "y": 124
        },
        {
          "x": 765,
          "y": 117
        },
        {
          "x": 761,
          "y": 115
        },
        {
          "x": 757,
          "y": 109
        }
      ]
    ]
  },
  "cekerek": {
    "pinX": 1044,
    "pinY": 359,
    "branches": [
      [
        {
          "x": 1029,
          "y": 287
        },
        {
          "x": 1018,
          "y": 290
        },
        {
          "x": 1014,
          "y": 306
        },
        {
          "x": 1002,
          "y": 316
        },
        {
          "x": 996,
          "y": 319
        },
        {
          "x": 999,
          "y": 331
        },
        {
          "x": 1016,
          "y": 328
        },
        {
          "x": 1022,
          "y": 333
        },
        {
          "x": 1015,
          "y": 345
        },
        {
          "x": 1011,
          "y": 358
        },
        {
          "x": 1019,
          "y": 369
        },
        {
          "x": 1030,
          "y": 368
        },
        {
          "x": 1055,
          "y": 364
        },
        {
          "x": 1067,
          "y": 356
        },
        {
          "x": 1081,
          "y": 352
        },
        {
          "x": 1095,
          "y": 348
        },
        {
          "x": 1119,
          "y": 344
        }
      ]
    ]
  },
  "kelkit": {
    "pinX": 1261,
    "pinY": 320,
    "branches": [
      [
        {
          "x": 1105,
          "y": 254
        },
        {
          "x": 1111,
          "y": 261
        },
        {
          "x": 1119,
          "y": 268
        },
        {
          "x": 1134,
          "y": 275
        },
        {
          "x": 1148,
          "y": 280
        },
        {
          "x": 1159,
          "y": 293
        },
        {
          "x": 1180,
          "y": 300
        },
        {
          "x": 1238,
          "y": 316
        },
        {
          "x": 1260,
          "y": 322
        },
        {
          "x": 1281,
          "y": 320
        },
        {
          "x": 1310,
          "y": 329
        },
        {
          "x": 1312,
          "y": 338
        },
        {
          "x": 1332,
          "y": 332
        },
        {
          "x": 1362,
          "y": 338
        },
        {
          "x": 1379,
          "y": 335
        },
        {
          "x": 1390,
          "y": 335
        },
        {
          "x": 1403,
          "y": 331
        },
        {
          "x": 1415,
          "y": 329
        },
        {
          "x": 1429,
          "y": 321
        },
        {
          "x": 1436,
          "y": 315
        }
      ]
    ]
  },
  "delicay": {
    "pinX": 905,
    "pinY": 399,
    "branches": [
      [
        {
          "x": 869,
          "y": 297
        },
        {
          "x": 867,
          "y": 302
        },
        {
          "x": 869,
          "y": 311
        },
        {
          "x": 861,
          "y": 332
        },
        {
          "x": 865,
          "y": 350
        },
        {
          "x": 859,
          "y": 371
        },
        {
          "x": 867,
          "y": 381
        },
        {
          "x": 884,
          "y": 393
        },
        {
          "x": 902,
          "y": 397
        },
        {
          "x": 912,
          "y": 411
        },
        {
          "x": 923,
          "y": 412
        },
        {
          "x": 935,
          "y": 420
        },
        {
          "x": 949,
          "y": 419
        },
        {
          "x": 962,
          "y": 408
        },
        {
          "x": 973,
          "y": 412
        },
        {
          "x": 1012,
          "y": 420
        },
        {
          "x": 1030,
          "y": 411
        }
      ]
    ]
  },
  "harsit": {
    "pinX": 1395,
    "pinY": 278,
    "branches": [
      [
        {
          "x": 1339,
          "y": 221
        },
        {
          "x": 1341,
          "y": 240
        },
        {
          "x": 1346,
          "y": 250
        },
        {
          "x": 1356,
          "y": 256
        },
        {
          "x": 1376,
          "y": 267
        },
        {
          "x": 1387,
          "y": 274
        },
        {
          "x": 1398,
          "y": 287
        },
        {
          "x": 1407,
          "y": 295
        },
        {
          "x": 1423,
          "y": 294
        },
        {
          "x": 1437,
          "y": 289
        },
        {
          "x": 1448,
          "y": 285
        }
      ]
    ]
  },
  "coruh": {
    "pinX": 1559,
    "pinY": 264,
    "branches": [
      [
        {
          "x": 1531,
          "y": 286
        },
        {
          "x": 1548,
          "y": 284
        },
        {
          "x": 1561,
          "y": 270
        },
        {
          "x": 1588,
          "y": 252
        },
        {
          "x": 1604,
          "y": 234
        },
        {
          "x": 1611,
          "y": 233
        },
        {
          "x": 1625,
          "y": 220
        },
        {
          "x": 1631,
          "y": 203
        },
        {
          "x": 1637,
          "y": 184
        },
        {
          "x": 1614,
          "y": 158
        },
        {
          "x": 1617,
          "y": 132
        },
        {
          "x": 1606,
          "y": 126
        }
      ],
      [
        {
          "x": 1550,
          "y": 300
        },
        {
          "x": 1539,
          "y": 307
        },
        {
          "x": 1524,
          "y": 316
        },
        {
          "x": 1494,
          "y": 323
        },
        {
          "x": 1484,
          "y": 316
        },
        {
          "x": 1482,
          "y": 296
        },
        {
          "x": 1514,
          "y": 293
        },
        {
          "x": 1525,
          "y": 289
        },
        {
          "x": 1535,
          "y": 287
        }
      ]
    ]
  },
  "aras": {
    "pinX": 1743,
    "pinY": 314,
    "branches": [
      [
        {
          "x": 1600,
          "y": 415
        },
        {
          "x": 1597,
          "y": 406
        },
        {
          "x": 1599,
          "y": 396
        },
        {
          "x": 1631,
          "y": 386
        },
        {
          "x": 1642,
          "y": 385
        },
        {
          "x": 1646,
          "y": 368
        },
        {
          "x": 1643,
          "y": 360
        },
        {
          "x": 1649,
          "y": 354
        },
        {
          "x": 1653,
          "y": 341
        },
        {
          "x": 1667,
          "y": 331
        },
        {
          "x": 1678,
          "y": 330
        },
        {
          "x": 1713,
          "y": 311
        },
        {
          "x": 1729,
          "y": 310
        },
        {
          "x": 1744,
          "y": 317
        },
        {
          "x": 1769,
          "y": 304
        },
        {
          "x": 1783,
          "y": 303
        },
        {
          "x": 1796,
          "y": 308
        },
        {
          "x": 1827,
          "y": 304
        },
        {
          "x": 1832,
          "y": 306
        },
        {
          "x": 1840,
          "y": 306
        },
        {
          "x": 1849,
          "y": 311
        },
        {
          "x": 1896,
          "y": 308
        },
        {
          "x": 1903,
          "y": 311
        },
        {
          "x": 1922,
          "y": 329
        },
        {
          "x": 1929,
          "y": 333
        },
        {
          "x": 1961,
          "y": 364
        }
      ]
    ]
  },
  "karasu": {
    "pinX": 1488,
    "pinY": 371,
    "branches": [
      [
        {
          "x": 1577,
          "y": 383
        },
        {
          "x": 1535,
          "y": 396
        },
        {
          "x": 1519,
          "y": 393
        },
        {
          "x": 1516,
          "y": 380
        },
        {
          "x": 1502,
          "y": 378
        },
        {
          "x": 1492,
          "y": 380
        },
        {
          "x": 1489,
          "y": 382
        },
        {
          "x": 1487,
          "y": 387
        },
        {
          "x": 1482,
          "y": 388
        },
        {
          "x": 1479,
          "y": 391
        },
        {
          "x": 1479,
          "y": 401
        },
        {
          "x": 1476,
          "y": 404
        },
        {
          "x": 1466,
          "y": 404
        },
        {
          "x": 1450,
          "y": 403
        },
        {
          "x": 1434,
          "y": 395
        },
        {
          "x": 1425,
          "y": 395
        },
        {
          "x": 1414,
          "y": 389
        },
        {
          "x": 1406,
          "y": 388
        },
        {
          "x": 1390,
          "y": 396
        },
        {
          "x": 1374,
          "y": 401
        },
        {
          "x": 1366,
          "y": 401
        },
        {
          "x": 1358,
          "y": 406
        },
        {
          "x": 1344,
          "y": 407
        },
        {
          "x": 1330,
          "y": 417
        },
        {
          "x": 1317,
          "y": 417
        },
        {
          "x": 1313,
          "y": 421
        },
        {
          "x": 1306,
          "y": 423
        },
        {
          "x": 1299,
          "y": 430
        },
        {
          "x": 1299,
          "y": 436
        },
        {
          "x": 1309,
          "y": 446
        },
        {
          "x": 1314,
          "y": 448
        },
        {
          "x": 1322,
          "y": 457
        },
        {
          "x": 1332,
          "y": 463
        },
        {
          "x": 1344,
          "y": 502
        }
      ],
      [
        {
          "x": 1496,
          "y": 379
        },
        {
          "x": 1485,
          "y": 373
        },
        {
          "x": 1479,
          "y": 368
        },
        {
          "x": 1469,
          "y": 362
        },
        {
          "x": 1490,
          "y": 350
        },
        {
          "x": 1514,
          "y": 350
        },
        {
          "x": 1539,
          "y": 353
        },
        {
          "x": 1569,
          "y": 347
        },
        {
          "x": 1585,
          "y": 342
        },
        {
          "x": 1596,
          "y": 332
        },
        {
          "x": 1609,
          "y": 314
        }
      ]
    ]
  },
  "peri": {
    "pinX": 1501,
    "pinY": 438,
    "branches": [
      [
        {
          "x": 1586,
          "y": 408
        },
        {
          "x": 1567,
          "y": 425
        },
        {
          "x": 1550,
          "y": 420
        },
        {
          "x": 1533,
          "y": 426
        },
        {
          "x": 1512,
          "y": 418
        },
        {
          "x": 1501,
          "y": 420
        },
        {
          "x": 1505,
          "y": 431
        },
        {
          "x": 1502,
          "y": 446
        },
        {
          "x": 1487,
          "y": 451
        },
        {
          "x": 1476,
          "y": 456
        },
        {
          "x": 1467,
          "y": 462
        },
        {
          "x": 1453,
          "y": 466
        },
        {
          "x": 1458,
          "y": 475
        },
        {
          "x": 1451,
          "y": 494
        },
        {
          "x": 1425,
          "y": 501
        }
      ]
    ]
  },
  "murat": {
    "pinX": 1533,
    "pinY": 500,
    "branches": [
      [
        {
          "x": 1701,
          "y": 353
        },
        {
          "x": 1730,
          "y": 359
        },
        {
          "x": 1753,
          "y": 364
        },
        {
          "x": 1769,
          "y": 364
        },
        {
          "x": 1766,
          "y": 375
        },
        {
          "x": 1753,
          "y": 389
        },
        {
          "x": 1733,
          "y": 400
        },
        {
          "x": 1730,
          "y": 404
        },
        {
          "x": 1728,
          "y": 412
        },
        {
          "x": 1719,
          "y": 421
        },
        {
          "x": 1716,
          "y": 436
        },
        {
          "x": 1712,
          "y": 440
        },
        {
          "x": 1686,
          "y": 444
        },
        {
          "x": 1672,
          "y": 454
        },
        {
          "x": 1662,
          "y": 456
        },
        {
          "x": 1659,
          "y": 459
        },
        {
          "x": 1642,
          "y": 460
        },
        {
          "x": 1640,
          "y": 462
        },
        {
          "x": 1626,
          "y": 461
        },
        {
          "x": 1623,
          "y": 464
        },
        {
          "x": 1621,
          "y": 474
        },
        {
          "x": 1621,
          "y": 479
        },
        {
          "x": 1624,
          "y": 482
        },
        {
          "x": 1624,
          "y": 486
        },
        {
          "x": 1617,
          "y": 492
        },
        {
          "x": 1600,
          "y": 492
        },
        {
          "x": 1587,
          "y": 502
        },
        {
          "x": 1579,
          "y": 502
        },
        {
          "x": 1567,
          "y": 489
        },
        {
          "x": 1559,
          "y": 488
        },
        {
          "x": 1545,
          "y": 493
        },
        {
          "x": 1533,
          "y": 500
        },
        {
          "x": 1528,
          "y": 505
        },
        {
          "x": 1510,
          "y": 512
        },
        {
          "x": 1489,
          "y": 513
        },
        {
          "x": 1477,
          "y": 511
        },
        {
          "x": 1466,
          "y": 516
        },
        {
          "x": 1442,
          "y": 521
        },
        {
          "x": 1439,
          "y": 518
        },
        {
          "x": 1420,
          "y": 519
        },
        {
          "x": 1415,
          "y": 516
        }
      ],
      [
        {
          "x": 1838,
          "y": 382
        },
        {
          "x": 1824,
          "y": 370
        },
        {
          "x": 1805,
          "y": 370
        },
        {
          "x": 1785,
          "y": 366
        },
        {
          "x": 1771,
          "y": 364
        }
      ]
    ]
  },
  "firat": {
    "pinX": 1375,
    "pinY": 601,
    "branches": [
      [
        {
          "x": 1425,
          "y": 526
        },
        {
          "x": 1408,
          "y": 509
        },
        {
          "x": 1373,
          "y": 501
        },
        {
          "x": 1355,
          "y": 494
        },
        {
          "x": 1345,
          "y": 504
        },
        {
          "x": 1319,
          "y": 519
        },
        {
          "x": 1309,
          "y": 525
        },
        {
          "x": 1301,
          "y": 539
        },
        {
          "x": 1301,
          "y": 543
        },
        {
          "x": 1316,
          "y": 550
        },
        {
          "x": 1322,
          "y": 551
        },
        {
          "x": 1331,
          "y": 558
        },
        {
          "x": 1342,
          "y": 557
        },
        {
          "x": 1352,
          "y": 561
        },
        {
          "x": 1367,
          "y": 572
        },
        {
          "x": 1375,
          "y": 572
        },
        {
          "x": 1378,
          "y": 575
        },
        {
          "x": 1378,
          "y": 582
        },
        {
          "x": 1376,
          "y": 583
        },
        {
          "x": 1377,
          "y": 586
        },
        {
          "x": 1379,
          "y": 588
        },
        {
          "x": 1384,
          "y": 588
        },
        {
          "x": 1387,
          "y": 595
        },
        {
          "x": 1374,
          "y": 611
        },
        {
          "x": 1369,
          "y": 612
        },
        {
          "x": 1355,
          "y": 620
        },
        {
          "x": 1356,
          "y": 622
        },
        {
          "x": 1363,
          "y": 620
        },
        {
          "x": 1364,
          "y": 623
        },
        {
          "x": 1358,
          "y": 630
        },
        {
          "x": 1357,
          "y": 637
        },
        {
          "x": 1350,
          "y": 644
        },
        {
          "x": 1353,
          "y": 650
        },
        {
          "x": 1349,
          "y": 650
        },
        {
          "x": 1346,
          "y": 655
        },
        {
          "x": 1338,
          "y": 658
        },
        {
          "x": 1342,
          "y": 663
        },
        {
          "x": 1341,
          "y": 664
        },
        {
          "x": 1334,
          "y": 662
        },
        {
          "x": 1332,
          "y": 667
        },
        {
          "x": 1323,
          "y": 667
        },
        {
          "x": 1310,
          "y": 679
        },
        {
          "x": 1307,
          "y": 684
        },
        {
          "x": 1295,
          "y": 685
        },
        {
          "x": 1291,
          "y": 691
        },
        {
          "x": 1284,
          "y": 694
        },
        {
          "x": 1273,
          "y": 694
        },
        {
          "x": 1259,
          "y": 697
        },
        {
          "x": 1252,
          "y": 704
        },
        {
          "x": 1246,
          "y": 720
        },
        {
          "x": 1249,
          "y": 725
        },
        {
          "x": 1249,
          "y": 736
        },
        {
          "x": 1258,
          "y": 746
        },
        {
          "x": 1265,
          "y": 753
        }
      ],
      [
        {
          "x": 1267,
          "y": 766
        },
        {
          "x": 1267,
          "y": 776
        },
        {
          "x": 1268,
          "y": 785
        },
        {
          "x": 1275,
          "y": 797
        },
        {
          "x": 1288,
          "y": 799
        },
        {
          "x": 1296,
          "y": 816
        },
        {
          "x": 1287,
          "y": 832
        },
        {
          "x": 1278,
          "y": 858
        },
        {
          "x": 1277,
          "y": 877
        },
        {
          "x": 1287,
          "y": 885
        },
        {
          "x": 1298,
          "y": 887
        },
        {
          "x": 1316,
          "y": 892
        },
        {
          "x": 1344,
          "y": 900
        },
        {
          "x": 1355,
          "y": 899
        }
      ]
    ]
  },
  "ergene": {
    "pinX": 208,
    "pinY": 154,
    "branches": [
      [
        {
          "x": 258,
          "y": 136
        },
        {
          "x": 243,
          "y": 152
        },
        {
          "x": 231,
          "y": 160
        },
        {
          "x": 212,
          "y": 168
        },
        {
          "x": 208,
          "y": 158
        },
        {
          "x": 199,
          "y": 145
        },
        {
          "x": 142,
          "y": 145
        },
        {
          "x": 135,
          "y": 146
        },
        {
          "x": 121,
          "y": 155
        },
        {
          "x": 97,
          "y": 181
        }
      ]
    ]
  },
  "meric": {
    "pinX": 89,
    "pinY": 194,
    "branches": [
      [
        {
          "x": 121,
          "y": 9
        },
        {
          "x": 125,
          "y": 33
        },
        {
          "x": 124,
          "y": 50
        },
        {
          "x": 121,
          "y": 57
        },
        {
          "x": 128,
          "y": 73
        },
        {
          "x": 126,
          "y": 81
        },
        {
          "x": 123,
          "y": 84
        },
        {
          "x": 125,
          "y": 99
        },
        {
          "x": 125,
          "y": 104
        },
        {
          "x": 123,
          "y": 107
        },
        {
          "x": 125,
          "y": 134
        },
        {
          "x": 123,
          "y": 136
        },
        {
          "x": 123,
          "y": 140
        },
        {
          "x": 105,
          "y": 147
        },
        {
          "x": 100,
          "y": 147
        },
        {
          "x": 94,
          "y": 152
        },
        {
          "x": 93,
          "y": 171
        },
        {
          "x": 97,
          "y": 180
        },
        {
          "x": 94,
          "y": 184
        },
        {
          "x": 92,
          "y": 196
        },
        {
          "x": 62,
          "y": 219
        }
      ]
    ]
  },
  "esen": {
    "pinX": 360,
    "pinY": 781,
    "branches": [
      [
        {
          "x": 394,
          "y": 746
        },
        {
          "x": 385,
          "y": 760
        },
        {
          "x": 370,
          "y": 754
        },
        {
          "x": 364,
          "y": 768
        },
        {
          "x": 359,
          "y": 781
        },
        {
          "x": 356,
          "y": 792
        },
        {
          "x": 352,
          "y": 811
        },
        {
          "x": 347,
          "y": 827
        }
      ]
    ]
  },
  "aksu": {
    "pinX": 513,
    "pinY": 707,
    "branches": [
      [
        {
          "x": 529,
          "y": 631
        },
        {
          "x": 529,
          "y": 651
        },
        {
          "x": 525,
          "y": 663
        },
        {
          "x": 519,
          "y": 668
        },
        {
          "x": 521,
          "y": 690
        },
        {
          "x": 518,
          "y": 706
        },
        {
          "x": 523,
          "y": 720
        },
        {
          "x": 530,
          "y": 735
        },
        {
          "x": 526,
          "y": 747
        },
        {
          "x": 528,
          "y": 759
        }
      ]
    ]
  },
  "kopru": {
    "pinX": 560,
    "pinY": 663,
    "branches": [
      [
        {
          "x": 552,
          "y": 630
        },
        {
          "x": 551,
          "y": 635
        },
        {
          "x": 546,
          "y": 639
        },
        {
          "x": 543,
          "y": 648
        },
        {
          "x": 560,
          "y": 663
        },
        {
          "x": 559,
          "y": 683
        },
        {
          "x": 561,
          "y": 696
        },
        {
          "x": 557,
          "y": 711
        },
        {
          "x": 558,
          "y": 728
        },
        {
          "x": 558,
          "y": 742
        },
        {
          "x": 554,
          "y": 756
        },
        {
          "x": 554,
          "y": 763
        }
      ]
    ]
  },
  "manavgat": {
    "pinX": 603,
    "pinY": 736,
    "branches": [
      [
        {
          "x": 604,
          "y": 707
        },
        {
          "x": 610,
          "y": 717
        },
        {
          "x": 616,
          "y": 725
        },
        {
          "x": 608,
          "y": 737
        },
        {
          "x": 597,
          "y": 752
        },
        {
          "x": 583,
          "y": 775
        }
      ]
    ]
  },
  "asi": {
    "pinX": 1077,
    "pinY": 831,
    "branches": [
      [
        {
          "x": 1049,
          "y": 870
        },
        {
          "x": 1058,
          "y": 867
        },
        {
          "x": 1067,
          "y": 856
        },
        {
          "x": 1079,
          "y": 845
        },
        {
          "x": 1088,
          "y": 849
        },
        {
          "x": 1093,
          "y": 854
        },
        {
          "x": 1093,
          "y": 885
        },
        {
          "x": 1084,
          "y": 904
        },
        {
          "x": 1080,
          "y": 936
        },
        {
          "x": 1084,
          "y": 949
        },
        {
          "x": 1084,
          "y": 965
        },
        {
          "x": 1094,
          "y": 980
        },
        {
          "x": 1120,
          "y": 979
        },
        {
          "x": 1128,
          "y": 991
        },
        {
          "x": 1138,
          "y": 1000
        },
        {
          "x": 1146,
          "y": 1008
        },
        {
          "x": 1150,
          "y": 1015
        },
        {
          "x": 1139,
          "y": 1022
        }
      ]
    ]
  },
  "ceyhan": {
    "pinX": 1065,
    "pinY": 727,
    "branches": [
      [
        {
          "x": 1148,
          "y": 541
        },
        {
          "x": 1150,
          "y": 552
        },
        {
          "x": 1147,
          "y": 556
        },
        {
          "x": 1154,
          "y": 569
        },
        {
          "x": 1161,
          "y": 578
        },
        {
          "x": 1172,
          "y": 581
        },
        {
          "x": 1169,
          "y": 594
        },
        {
          "x": 1162,
          "y": 600
        },
        {
          "x": 1163,
          "y": 610
        },
        {
          "x": 1169,
          "y": 608
        },
        {
          "x": 1173,
          "y": 618
        },
        {
          "x": 1162,
          "y": 622
        },
        {
          "x": 1159,
          "y": 630
        },
        {
          "x": 1158,
          "y": 647
        },
        {
          "x": 1147,
          "y": 655
        },
        {
          "x": 1154,
          "y": 652
        },
        {
          "x": 1141,
          "y": 662
        },
        {
          "x": 1136,
          "y": 670
        },
        {
          "x": 1136,
          "y": 673
        },
        {
          "x": 1132,
          "y": 676
        },
        {
          "x": 1127,
          "y": 675
        },
        {
          "x": 1125,
          "y": 677
        },
        {
          "x": 1125,
          "y": 680
        },
        {
          "x": 1121,
          "y": 684
        },
        {
          "x": 1108,
          "y": 690
        },
        {
          "x": 1101,
          "y": 702
        },
        {
          "x": 1088,
          "y": 706
        },
        {
          "x": 1082,
          "y": 725
        },
        {
          "x": 1077,
          "y": 732
        },
        {
          "x": 1070,
          "y": 732
        },
        {
          "x": 1062,
          "y": 727
        },
        {
          "x": 1053,
          "y": 726
        },
        {
          "x": 1042,
          "y": 729
        },
        {
          "x": 1033,
          "y": 735
        },
        {
          "x": 1034,
          "y": 744
        },
        {
          "x": 1014,
          "y": 761
        },
        {
          "x": 1014,
          "y": 767
        },
        {
          "x": 1011,
          "y": 767
        },
        {
          "x": 1008,
          "y": 772
        },
        {
          "x": 1003,
          "y": 782
        },
        {
          "x": 1002,
          "y": 794
        },
        {
          "x": 1013,
          "y": 796
        },
        {
          "x": 1014,
          "y": 803
        }
      ]
    ]
  }
};

export const PUBLISHED_DEFAULT_ATLAS_EDITS: Partial<
  Record<NonRiverAtlasModuleId, Record<string, AtlasFeatureOverride>>
> = {
  "turkiye-korfez-yarimada": {
    "taseli-yarimadasi": {
      "coords": [
        753,
        831
      ],
      "zones": [
        {
          "center": [
            753,
            831
          ],
          "rx": 84,
          "ry": 34
        }
      ]
    },
    "teke-yarimadasi": {
      "coords": [
        404,
        807
      ],
      "zones": [
        {
          "center": [
            404,
            807
          ],
          "rx": 66,
          "ry": 32
        }
      ]
    },
    "antalya-korfezi": {
      "coords": [
        548,
        804
      ],
      "zones": [
        {
          "center": [
            548,
            804
          ],
          "rx": 66,
          "ry": 32,
          "rotation": 18
        }
      ]
    },
    "iskenderun-korfezi": {
      "coords": [
        1050,
        793
      ],
      "zones": [
        {
          "center": [
            1050,
            793
          ],
          "rx": 18,
          "ry": 30,
          "rotation": 33
        }
      ]
    },
    "izmit-korfezi": {
      "coords": [
        420,
        247
      ],
      "zones": [
        {
          "center": [
            420,
            247
          ],
          "rx": 38,
          "ry": 12
        }
      ]
    },
    "gemlik-korfezi": {
      "coords": [
        338,
        276
      ],
      "zones": [
        {
          "center": [
            338,
            276
          ],
          "rx": 30,
          "ry": 12,
          "rotation": 9
        }
      ]
    },
    "kocaeli-yarimadasi": {
      "coords": [
        405,
        209
      ],
      "zones": [
        {
          "center": [
            405,
            209
          ],
          "rx": 43,
          "ry": 23,
          "rotation": 13
        }
      ]
    },
    "kapidag-yarimadasi": {
      "coords": [
        242,
        267
      ],
      "zones": [
        {
          "center": [
            242,
            267
          ],
          "rx": 15,
          "ry": 12
        }
      ]
    },
    "saros-korfezi": {
      "coords": [
        97,
        243
      ],
      "zones": [
        {
          "center": [
            97,
            243
          ],
          "rx": 31,
          "ry": 15,
          "rotation": 1
        }
      ]
    },
    "gelibolu-yarimadasi": {
      "coords": [
        107,
        269
      ],
      "zones": [
        {
          "center": [
            107,
            269
          ],
          "rx": 50,
          "ry": 14,
          "rotation": -35
        }
      ]
    },
    "biga-yarimadasi": {
      "coords": [
        128,
        325
      ],
      "zones": [
        {
          "center": [
            128,
            325
          ],
          "rx": 71,
          "ry": 41,
          "rotation": -28
        }
      ]
    },
    "candarli-korfezi": {
      "coords": [
        134,
        461
      ],
      "zones": [
        {
          "center": [
            134,
            461
          ],
          "rx": 24,
          "ry": 16
        }
      ]
    },
    "catalca-yarimadasi": {
      "coords": [
        315,
        181
      ],
      "zones": [
        {
          "center": [
            315,
            181
          ],
          "rx": 46,
          "ry": 22,
          "rotation": 13
        }
      ]
    },
    "cesme-karaburun": {
      "coords": [
        66,
        528
      ],
      "zones": [
        {
          "center": [
            78,
            528
          ],
          "rx": 12,
          "ry": 27
        }
      ]
    },
    "bodrum-yarimadasi": {
      "coords": [
        156,
        707
      ],
      "zones": [
        {
          "center": [
            156,
            707
          ],
          "rx": 28,
          "ry": 12,
          "rotation": -10
        }
      ]
    },
    "datca-yarimadasi": {
      "coords": [
        175,
        760
      ],
      "zones": [
        {
          "center": [
            175,
            760
          ],
          "rx": 34,
          "ry": 12,
          "rotation": -12
        }
      ]
    },
    "gokova-korfezi": {
      "coords": [
        211,
        729
      ],
      "zones": [
        {
          "center": [
            211,
            729
          ],
          "rx": 26,
          "ry": 12,
          "rotation": -10
        }
      ]
    },
    "fethiye-korfezi": {
      "coords": [
        315,
        783
      ],
      "zones": [
        {
          "center": [
            315,
            783
          ],
          "rx": 19,
          "ry": 12
        }
      ]
    },
    "izmir-korfezi": {
      "coords": [
        126,
        528
      ],
      "zones": [
        {
          "center": [
            126,
            528
          ],
          "rx": 27,
          "ry": 12
        }
      ]
    },
    "kusadasi-korfezi": {
      "coords": [
        121,
        597
      ],
      "zones": [
        {
          "center": [
            127,
            597
          ],
          "rx": 19,
          "ry": 16,
          "rotation": 8
        }
      ]
    },
    "dilek-yarimadasi": {
      "coords": [
        146,
        635
      ],
      "zones": [
        {
          "center": [
            150,
            635
          ],
          "rx": 20,
          "ry": 12,
          "rotation": 22
        }
      ]
    },
    "gulluk-korfezi": {
      "coords": [
        152,
        683
      ],
      "zones": [
        {
          "center": [
            150,
            683
          ],
          "rx": 13,
          "ry": 16,
          "rotation": -42
        }
      ]
    },
    "mersin-korfezi": {
      "coords": [
        916,
        806
      ],
      "zones": [
        {
          "center": [
            916,
            806
          ],
          "rx": 31,
          "ry": 22,
          "rotation": -36
        }
      ]
    }
  },
  "turkiye-golleri": {
    "van-golu": {
      "coords": [
        1764,
        507
      ],
      "zones": [
        {
          "center": [
            1769,
            507
          ],
          "rx": 50,
          "ry": 37,
          "rotation": -22
        }
      ]
    },
    "tuz-golu": {
      "coords": [
        792,
        516
      ],
      "zones": [
        {
          "center": [
            792,
            516
          ],
          "rx": 20,
          "ry": 46,
          "rotation": -12
        }
      ]
    },
    "manyas-kus-golu": {
      "coords": [
        246,
        309
      ],
      "zones": [
        {
          "center": [
            253,
            302
          ],
          "rx": 24,
          "ry": 16
        }
      ]
    },
    "uluabat-golu": {
      "coords": [
        311,
        314
      ],
      "zones": [
        {
          "center": [
            313,
            300
          ],
          "rx": 22,
          "ry": 14
        }
      ]
    },
    "iznik-golu": {
      "coords": [
        398,
        281
      ],
      "zones": [
        {
          "center": [
            391,
            282
          ],
          "rx": 28,
          "ry": 14
        }
      ]
    },
    "salda-golu": {
      "coords": [
        405,
        669
      ],
      "zones": [
        {
          "center": [
            405,
            669
          ],
          "rx": 17,
          "ry": 13
        }
      ]
    },
    "eber-golu": {
      "coords": [
        546,
        519
      ],
      "zones": [
        {
          "center": [
            564,
            529
          ],
          "rx": 12,
          "ry": 14
        }
      ]
    },
    "hazar-golu-elazig": {
      "coords": [
        1411,
        551
      ],
      "zones": [
        {
          "center": [
            1411,
            551
          ],
          "rx": 16,
          "ry": 14,
          "rotation": -18
        }
      ]
    },
    "terkos-golu": {
      "coords": [
        331,
        156
      ],
      "zones": [
        {
          "center": [
            328,
            162
          ],
          "rx": 22,
          "ry": 14
        }
      ]
    },
    "buyukcekmece-golu": {
      "coords": [
        314,
        207
      ],
      "zones": [
        {
          "center": [
            320,
            208
          ],
          "rx": 20,
          "ry": 14
        }
      ]
    },
    "bafa-golu": {
      "zones": [
        {
          "center": [
            206,
            678
          ],
          "rx": 17,
          "ry": 16
        }
      ]
    },
    "koycegiz-golu": {
      "coords": [
        289,
        747
      ],
      "zones": [
        {
          "center": [
            289,
            747
          ],
          "rx": 12,
          "ry": 12
        }
      ]
    },
    "egirdir-golu": {
      "zones": [
        {
          "center": [
            532,
            603
          ],
          "rx": 15,
          "ry": 32
        }
      ]
    },
    "beysehir-golu": {
      "zones": [
        {
          "center": [
            595,
            641
          ],
          "rx": 14,
          "ry": 28,
          "rotation": -24
        }
      ]
    },
    "aksehir-golu": {
      "coords": [
        608,
        547
      ],
      "zones": [
        {
          "center": [
            596,
            545
          ],
          "rx": 12,
          "ry": 15
        }
      ]
    },
    "nemrut-krater": {
      "coords": [
        1691,
        518
      ],
      "zones": [
        {
          "center": [
            1697,
            518
          ],
          "rx": 12,
          "ry": 12
        }
      ]
    },
    "ercek-golu": {
      "coords": [
        1846,
        507
      ],
      "zones": [
        {
          "center": [
            1834,
            507
          ],
          "rx": 12,
          "ry": 16
        }
      ]
    },
    "balik-golu": {
      "coords": [
        1828,
        343
      ],
      "zones": [
        {
          "center": [
            1828,
            343
          ],
          "rx": 12,
          "ry": 12
        }
      ]
    },
    "cildir-golu": {
      "coords": [
        1774,
        190
      ],
      "zones": [
        {
          "center": [
            1774,
            190
          ],
          "rx": 16,
          "ry": 12
        }
      ]
    },
    "burdur-golu": {
      "zones": [
        {
          "center": [
            451,
            641
          ],
          "rx": 22,
          "ry": 12,
          "rotation": -30
        }
      ]
    },
    "acigol": {
      "coords": [
        417,
        625
      ],
      "zones": [
        {
          "center": [
            422,
            635
          ],
          "rx": 12,
          "ry": 12
        }
      ]
    },
    "tortum-golu": {
      "zones": [
        {
          "center": [
            1555,
            294
          ],
          "rx": 15,
          "ry": 16
        }
      ]
    }
  },
  "turkiye-daglari": {
    "nur-amanos": {
      "coords": [
        1001,
        652
      ],
      "lines": [
        [
          [
            1014,
            579
          ],
          [
            1006,
            618
          ],
          [
            997,
            650
          ],
          [
            981,
            689
          ],
          [
            949,
            715
          ]
        ]
      ]
    },
    "akdaglar": {
      "coords": [
        349,
        693
      ],
      "lines": [
        [
          [
            374,
            662
          ],
          [
            353,
            695
          ],
          [
            343,
            719
          ]
        ]
      ]
    },
    "bey-daglari": {
      "coords": [
        400,
        679
      ],
      "lines": [
        [
          [
            409,
            655
          ],
          [
            400,
            679
          ],
          [
            388,
            722
          ]
        ]
      ]
    },
    "bozdaglar": {
      "coords": [
        227,
        478
      ],
      "lines": [
        [
          [
            174,
            479
          ],
          [
            227,
            480
          ],
          [
            254,
            489
          ],
          [
            279,
            508
          ]
        ]
      ]
    },
    "aydin-daglari": {
      "coords": [
        218,
        518
      ],
      "lines": [
        [
          [
            166,
            526
          ],
          [
            187,
            522
          ],
          [
            218,
            518
          ],
          [
            284,
            519
          ]
        ]
      ]
    },
    "mentese-daglari": {
      "coords": [
        196,
        589
      ],
      "lines": [
        [
          [
            177,
            561
          ],
          [
            194,
            591
          ],
          [
            219,
            626
          ]
        ],
        [
          [
            217,
            550
          ],
          [
            228,
            563
          ],
          [
            237,
            567
          ],
          [
            247,
            583
          ],
          [
            257,
            597
          ],
          [
            264,
            610
          ]
        ]
      ]
    },
    "sogut-daglari": {
      "coords": [
        416,
        584
      ],
      "lines": [
        [
          [
            391,
            621
          ],
          [
            416,
            584
          ],
          [
            471,
            533
          ]
        ]
      ]
    },
    "bolkar-daglari": {
      "coords": [
        745,
        651
      ],
      "lines": [
        [
          [
            632,
            616
          ],
          [
            722,
            655
          ],
          [
            787,
            631
          ],
          [
            831,
            601
          ]
        ]
      ]
    },
    "emir-daglari": {
      "coords": [
        517,
        423
      ],
      "lines": [
        [
          [
            500,
            410
          ],
          [
            515,
            425
          ],
          [
            534,
            436
          ]
        ]
      ]
    },
    "murat-dagi": {
      "coords": [
        379,
        411
      ],
      "lines": [
        [
          [
            362,
            411
          ],
          [
            379,
            413
          ],
          [
            389,
            415
          ]
        ]
      ]
    },
    "madra-yunt-daglari": {
      "coords": [
        171,
        345
      ],
      "lines": [
        [
          [
            124,
            374
          ],
          [
            175,
            337
          ]
        ],
        [
          [
            148,
            406
          ],
          [
            164,
            414
          ],
          [
            168,
            416
          ]
        ]
      ]
    },
    "yildiz-daglari": {
      "coords": [
        212,
        81
      ],
      "lines": [
        [
          [
            166,
            44
          ],
          [
            192,
            59
          ],
          [
            212,
            81
          ],
          [
            238,
            108
          ]
        ]
      ]
    },
    "allahuekber-daglari": {
      "coords": [
        1534,
        150
      ],
      "lines": [
        [
          [
            1505,
            172
          ],
          [
            1536,
            140
          ],
          [
            1548,
            122
          ]
        ]
      ]
    },
    "aras-guneyi-daglari": {
      "coords": [
        1557,
        233
      ],
      "lines": [
        [
          [
            1472,
            252
          ],
          [
            1555,
            227
          ],
          [
            1585,
            221
          ],
          [
            1635,
            245
          ],
          [
            1653,
            267
          ]
        ]
      ]
    },
    "palandoken-daglari": {
      "coords": [
        1408,
        268
      ],
      "lines": [
        [
          [
            1356,
            282
          ],
          [
            1414,
            264
          ],
          [
            1435,
            257
          ],
          [
            1452,
            265
          ]
        ]
      ]
    },
    "mescit-daglari": {
      "lines": [
        [
          [
            1316,
            217
          ],
          [
            1361,
            215
          ],
          [
            1428,
            154
          ]
        ]
      ]
    },
    "munzur-daglari": {
      "lines": [
        [
          [
            1190,
            344
          ],
          [
            1222,
            328
          ],
          [
            1255,
            316
          ],
          [
            1287,
            313
          ]
        ]
      ]
    },
    "guneydogu-toroslar": {
      "lines": [
        [
          [
            1249,
            465
          ],
          [
            1306,
            427
          ],
          [
            1377,
            401
          ],
          [
            1425,
            396
          ],
          [
            1483,
            399
          ],
          [
            1493,
            418
          ],
          [
            1486,
            439
          ]
        ]
      ]
    },
    "malatya-daglari": {
      "coords": [
        1178,
        475
      ],
      "lines": [
        [
          [
            1133,
            528
          ],
          [
            1178,
            471
          ],
          [
            1205,
            463
          ]
        ]
      ]
    },
    "cilo-sat": {
      "lines": [
        [
          [
            1628,
            517
          ],
          [
            1653,
            523
          ],
          [
            1680,
            524
          ],
          [
            1674,
            524
          ],
          [
            1704,
            518
          ]
        ]
      ]
    },
    "van-dogusu-daglari": {
      "coords": [
        1690,
        429
      ],
      "lines": [
        [
          [
            1709,
            386
          ],
          [
            1690,
            439
          ],
          [
            1668,
            483
          ]
        ]
      ]
    },
    "aladaglar": {
      "coords": [
        898,
        533
      ],
      "lines": [
        [
          [
            862,
            571
          ],
          [
            891,
            522
          ],
          [
            903,
            508
          ]
        ]
      ]
    },
    "tahtali-daglari": {
      "coords": [
        983,
        452
      ],
      "lines": [
        [
          [
            915,
            536
          ],
          [
            945,
            487
          ],
          [
            979,
            456
          ],
          [
            1014,
            422
          ],
          [
            1055,
            394
          ]
        ]
      ]
    },
    "sultan-daglari": {
      "coords": [
        536,
        511
      ],
      "lines": [
        [
          [
            494,
            463
          ],
          [
            534,
            513
          ],
          [
            558,
            539
          ]
        ]
      ]
    },
    "kaz-daglari": {
      "coords": [
        121,
        318
      ],
      "lines": [
        [
          [
            77,
            328
          ],
          [
            125,
            318
          ],
          [
            163,
            321
          ]
        ]
      ]
    },
    "samanli-daglari": {
      "lines": [
        [
          [
            303,
            223
          ],
          [
            412,
            210
          ],
          [
            466,
            212
          ],
          [
            513,
            209
          ]
        ]
      ]
    },
    "kure-daglari": {
      "lines": [
        [
          [
            634,
            86
          ],
          [
            698,
            78
          ],
          [
            767,
            74
          ],
          [
            831,
            82
          ],
          [
            892,
            108
          ]
        ]
      ]
    },
    "koroglu-daglari": {
      "lines": [
        [
          [
            565,
            224
          ],
          [
            598,
            219
          ],
          [
            648,
            202
          ],
          [
            661,
            211
          ]
        ],
        [
          [
            663,
            260
          ],
          [
            672,
            244
          ],
          [
            681,
            232
          ],
          [
            690,
            218
          ],
          [
            709,
            203
          ],
          [
            724,
            195
          ],
          [
            739,
            191
          ],
          [
            755,
            188
          ],
          [
            772,
            186
          ],
          [
            789,
            188
          ],
          [
            806,
            186
          ],
          [
            810,
            184
          ]
        ]
      ]
    },
    "canik-daglari": {
      "coords": [
        1019,
        195
      ],
      "lines": [
        [
          [
            905,
            132
          ],
          [
            957,
            172
          ],
          [
            1024,
            197
          ],
          [
            1063,
            207
          ],
          [
            1095,
            186
          ]
        ]
      ]
    },
    "otlukbeli-daglari": {
      "coords": [
        1261,
        264
      ],
      "lines": [
        [
          [
            1195,
            267
          ],
          [
            1226,
            270
          ],
          [
            1260,
            266
          ],
          [
            1308,
            244
          ],
          [
            1349,
            233
          ]
        ]
      ]
    }
  },
  "turkiye-ovalari": {
    "cukurova-deltasi": {
      "coords": [
        985,
        646
      ],
      "zones": [
        {
          "center": [
            985,
            646
          ],
          "rx": 56,
          "ry": 45,
          "rotation": -12
        }
      ]
    },
    "silifke-ovasi": {
      "coords": [
        839,
        713
      ],
      "zones": [
        {
          "center": [
            839,
            713
          ],
          "rx": 12,
          "ry": 18,
          "rotation": -18
        }
      ]
    },
    "antalya-ovasi": {
      "coords": [
        546,
        648
      ],
      "zones": [
        {
          "center": [
            546,
            648
          ],
          "rx": 40,
          "ry": 22,
          "rotation": 6
        }
      ]
    },
    "harran-altinbasak-ovasi": {
      "coords": [
        1331,
        655
      ],
      "zones": [
        {
          "center": [
            1331,
            655
          ],
          "rx": 21,
          "ry": 34,
          "rotation": 0
        }
      ]
    },
    "carsamba-ovasi": {
      "coords": [
        1113,
        153
      ],
      "zones": [
        {
          "center": [
            1113,
            153
          ],
          "rx": 38,
          "ry": 20,
          "rotation": 10
        }
      ]
    },
    "bafra-ovasi": {
      "coords": [
        1027,
        116
      ],
      "zones": [
        {
          "center": [
            1027,
            116
          ],
          "rx": 36,
          "ry": 20,
          "rotation": 8
        }
      ]
    },
    "buyuk-menderes-ovasi": {
      "coords": [
        249,
        549
      ],
      "zones": [
        {
          "center": [
            249,
            549
          ],
          "rx": 72,
          "ry": 12,
          "rotation": -6
        }
      ]
    },
    "kucuk-menderes-ovasi": {
      "coords": [
        215,
        506
      ],
      "zones": [
        {
          "center": [
            215,
            506
          ],
          "rx": 48,
          "ry": 12,
          "rotation": -4
        }
      ]
    },
    "gediz-menemen-ovasi": {
      "coords": [
        237,
        451
      ],
      "zones": [
        {
          "center": [
            237,
            451
          ],
          "rx": 60,
          "ry": 20,
          "rotation": 13
        }
      ]
    },
    "yuksekova": {
      "coords": [
        1831,
        564
      ],
      "zones": [
        {
          "center": [
            1831,
            564
          ],
          "rx": 29,
          "ry": 19,
          "rotation": 26
        }
      ]
    },
    "igdir-ovasi": {
      "coords": [
        1838,
        303
      ],
      "zones": [
        {
          "center": [
            1838,
            303
          ],
          "rx": 40,
          "ry": 18,
          "rotation": 12
        }
      ]
    },
    "konya-ovasi": {
      "zones": [
        {
          "center": [
            710,
            558
          ],
          "rx": 66,
          "ry": 34,
          "rotation": 17
        }
      ]
    }
  },
  "turkiye-volkanik-daglari": {
    "karacadag": {
      "zones": [
        {
          "center": [
            1406,
            571
          ],
          "rx": 28,
          "ry": 17,
          "rotation": -12
        }
      ]
    }
  },
  "dunya-akarsulari": {
    "yukon": {
      "lines": [
        [
          [
            273,
            241
          ],
          [
            261,
            254
          ],
          [
            243,
            241
          ],
          [
            219,
            240
          ],
          [
            214,
            228
          ],
          [
            201,
            218
          ],
          [
            195,
            218
          ],
          [
            185,
            208
          ],
          [
            178,
            207
          ],
          [
            149,
            220
          ],
          [
            116,
            223
          ],
          [
            108,
            232
          ],
          [
            102,
            247
          ],
          [
            76,
            250
          ]
        ]
      ]
    },
    "colorado": {
      "lines": [
        [
          [
            375,
            393
          ],
          [
            378,
            402
          ],
          [
            375,
            420
          ],
          [
            364,
            431
          ],
          [
            350,
            433
          ],
          [
            353,
            459
          ]
        ]
      ]
    },
    "amazon": {
      "coords": [
        629,
        657
      ],
      "lines": [
        [
          [
            698,
            637
          ],
          [
            683,
            650
          ],
          [
            663,
            651
          ],
          [
            648,
            661
          ],
          [
            637,
            672
          ],
          [
            629,
            684
          ],
          [
            616,
            697
          ],
          [
            616,
            711
          ],
          [
            625,
            722
          ],
          [
            632,
            738
          ],
          [
            620,
            748
          ],
          [
            616,
            739
          ]
        ],
        [
          [
            584,
            722
          ],
          [
            577,
            709
          ],
          [
            573,
            691
          ],
          [
            565,
            675
          ],
          [
            574,
            660
          ],
          [
            589,
            660
          ],
          [
            606,
            653
          ],
          [
            624,
            651
          ],
          [
            636,
            659
          ],
          [
            652,
            659
          ]
        ],
        [
          [
            587,
            691
          ],
          [
            601,
            688
          ],
          [
            613,
            679
          ],
          [
            625,
            669
          ],
          [
            637,
            660
          ],
          [
            654,
            656
          ]
        ],
        [
          [
            675,
            652
          ],
          [
            667,
            664
          ],
          [
            661,
            678
          ],
          [
            671,
            699
          ],
          [
            672,
            710
          ]
        ]
      ]
    },
    "nil": {
      "coords": [
        1150,
        570
      ],
      "lines": [
        [
          [
            1146,
            461
          ],
          [
            1142,
            480
          ],
          [
            1148,
            493
          ],
          [
            1152,
            509
          ],
          [
            1139,
            519
          ],
          [
            1142,
            538
          ],
          [
            1153,
            531
          ],
          [
            1157,
            542
          ],
          [
            1150,
            550
          ],
          [
            1149,
            566
          ],
          [
            1147,
            584
          ],
          [
            1137,
            587
          ],
          [
            1144,
            603
          ],
          [
            1146,
            619
          ],
          [
            1141,
            629
          ],
          [
            1134,
            640
          ]
        ]
      ]
    },
    "yenisey": {
      "coords": [
        1453,
        247
      ],
      "lines": [
        [
          [
            1510,
            327
          ],
          [
            1497,
            330
          ],
          [
            1473,
            325
          ],
          [
            1466,
            302
          ],
          [
            1479,
            291
          ],
          [
            1474,
            273
          ],
          [
            1529,
            275
          ],
          [
            1533,
            291
          ],
          [
            1541,
            313
          ],
          [
            1528,
            276
          ],
          [
            1473,
            271
          ],
          [
            1471,
            270
          ],
          [
            1464,
            258
          ],
          [
            1456,
            243
          ],
          [
            1447,
            231
          ],
          [
            1449,
            215
          ],
          [
            1443,
            195
          ],
          [
            1437,
            174
          ],
          [
            1447,
            215
          ],
          [
            1481,
            224
          ],
          [
            1523,
            227
          ],
          [
            1536,
            230
          ],
          [
            1548,
            228
          ],
          [
            1563,
            236
          ],
          [
            1558,
            251
          ],
          [
            1563,
            270
          ],
          [
            1554,
            283
          ]
        ]
      ]
    },
    "dinyester": {
      "lines": [
        [
          [
            1088,
            342
          ],
          [
            1100,
            350
          ],
          [
            1112,
            360
          ],
          [
            1126,
            372
          ]
        ]
      ]
    },
    "kongo": {
      "coords": [
        1074,
        660
      ],
      "lines": [
        [
          [
            1086,
            697
          ],
          [
            1091,
            696
          ],
          [
            1088,
            674
          ],
          [
            1083,
            669
          ],
          [
            1083,
            660
          ],
          [
            1062,
            649
          ],
          [
            1074,
            625
          ],
          [
            1095,
            626
          ],
          [
            1116,
            633
          ],
          [
            1117,
            664
          ],
          [
            1113,
            632
          ],
          [
            1076,
            626
          ],
          [
            1077,
            617
          ],
          [
            1109,
            614
          ],
          [
            1127,
            617
          ],
          [
            1113,
            616
          ],
          [
            1097,
            611
          ],
          [
            1077,
            611
          ],
          [
            1070,
            655
          ],
          [
            1059,
            659
          ],
          [
            1040,
            673
          ]
        ]
      ]
    },
    "nijer": {
      "coords": [
        971,
        549
      ],
      "lines": [
        [
          [
            940,
            584
          ],
          [
            939,
            563
          ],
          [
            949,
            562
          ],
          [
            950,
            547
          ],
          [
            959,
            540
          ],
          [
            967,
            540
          ],
          [
            996,
            575
          ],
          [
            998,
            582
          ],
          [
            1006,
            588
          ],
          [
            1008,
            602
          ],
          [
            1005,
            608
          ]
        ]
      ]
    },
    "parana": {
      "coords": [
        772,
        852
      ],
      "lines": [
        [
          [
            662,
            717
          ],
          [
            666,
            726
          ],
          [
            656,
            745
          ],
          [
            655,
            761
          ],
          [
            658,
            780
          ],
          [
            650,
            793
          ],
          [
            644,
            809
          ],
          [
            640,
            825
          ],
          [
            653,
            833
          ],
          [
            657,
            833
          ]
        ],
        [
          [
            653,
            794
          ],
          [
            669,
            789
          ],
          [
            681,
            779
          ],
          [
            692,
            766
          ],
          [
            706,
            766
          ],
          [
            711,
            768
          ]
        ]
      ]
    }
  },
  "dunya-daglari": {
    "toros-daglari": {
      "coords": [
        33.7,
        38.1
      ],
      "lines": [
        [
          [
            29.2,
            37.9
          ],
          [
            33.7,
            38.1
          ],
          [
            42.2,
            37.5
          ]
        ]
      ]
    },
    "hindikus-daglari": {
      "coords": [
        68.1,
        33.9
      ],
      "lines": [
        [
          [
            63.7,
            31.2
          ],
          [
            68.5,
            33.9
          ],
          [
            71.3,
            36.6
          ]
        ]
      ]
    }
  },
  "dunya-deniz-korfez": {
    "alaska-korfezi": {
      "coords": [
        -141.8,
        55.3
      ],
      "zones": [
        {
          "center": [
            -141.8,
            55.3
          ],
          "rx": 24,
          "ry": 14
        }
      ]
    },
    "meksika-korfezi": {
      "zones": [
        {
          "center": [
            -90,
            25
          ],
          "rx": 26,
          "ry": 17,
          "rotation": -32
        }
      ]
    },
    "karayip-denizi": {
      "coords": [
        -76.7,
        16
      ],
      "zones": [
        {
          "center": [
            -76.7,
            16
          ],
          "rx": 34,
          "ry": 15,
          "rotation": 24
        }
      ]
    },
    "akdeniz-dunya": {
      "coords": [
        19.3,
        35.8
      ],
      "zones": [
        {
          "center": [
            17.3,
            36.3
          ],
          "rx": 52,
          "ry": 12,
          "rotation": 16
        }
      ]
    },
    "baltik-denizi": {
      "zones": [
        {
          "center": [
            20,
            58.5
          ],
          "rx": 12,
          "ry": 22,
          "rotation": 15
        }
      ]
    },
    "kuzey-denizi": {
      "coords": [
        3,
        56.5
      ],
      "zones": [
        {
          "center": [
            3,
            56.5
          ],
          "rx": 13,
          "ry": 18
        }
      ]
    },
    "basra-korfezi": {
      "zones": [
        {
          "center": [
            52,
            26.5
          ],
          "rx": 20,
          "ry": 11,
          "rotation": 39
        }
      ]
    },
    "aden-korfezi": {
      "coords": [
        49.8,
        13.5
      ],
      "zones": [
        {
          "center": [
            49.8,
            13.5
          ],
          "rx": 18,
          "ry": 9,
          "rotation": -12
        }
      ]
    },
    "guney-cin-denizi": {
      "coords": [
        115.4,
        16.7
      ],
      "zones": [
        {
          "center": [
            115.4,
            16.7
          ],
          "rx": 22,
          "ry": 27
        }
      ]
    },
    "tayland-korfezi": {
      "coords": [
        101.8,
        9.3
      ],
      "zones": [
        {
          "center": [
            101.8,
            9.3
          ],
          "rx": 10,
          "ry": 20,
          "rotation": -29
        }
      ]
    },
    "bengal-korfezi": {
      "coords": [
        87.7,
        14.7
      ],
      "zones": [
        {
          "center": [
            87.7,
            14.7
          ],
          "rx": 18,
          "ry": 25
        }
      ]
    },
    "japon-denizi": {
      "zones": [
        {
          "center": [
            134.5,
            40
          ],
          "rx": 13,
          "ry": 20
        }
      ]
    }
  }
};
