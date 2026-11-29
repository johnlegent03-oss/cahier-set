window.remediationScanBank={
  "standard": {
    "1": [
      {
        "match": "masse.*quantite",
        "question": "Qu’est-ce que la masse ?",
        "options": [
          "La place occupée",
          "La quantité de matière",
          "La température",
          "La longueur"
        ],
        "answer": 1
      },
      {
        "match": "unite.*gramme",
        "question": "Quelle unité mesure une masse ?",
        "options": [
          "L",
          "m³",
          "g",
          "mL"
        ],
        "answer": 2
      }
    ],
    "2": [
      {
        "match": "volume.*espace",
        "question": "Qu’est-ce que le volume ?",
        "options": [
          "La quantité de matière",
          "La masse",
          "La température",
          "L’espace occupé"
        ],
        "answer": 3
      },
      {
        "match": "unites?.*litre",
        "question": "Quelles sont des unités de volume ?",
        "options": [
          "L et m³",
          "g et kg",
          "L et kg",
          "g et m³"
        ],
        "answer": 0
      }
    ],
    "3": [
      {
        "match": "0,8 kg",
        "question": "2,4 kg = …",
        "options": [
          "240 g",
          "2 400 g",
          "24 g",
          "24 000 g"
        ],
        "answer": 1
      },
      {
        "match": "1,6 kg",
        "question": "3,2 kg = …",
        "options": [
          "320 g",
          "32 g",
          "32 000 g",
          "3 200 g"
        ],
        "answer": 3
      },
      {
        "match": "4 kg",
        "question": "4,8 kg = …",
        "options": [
          "4 800 g",
          "480 g",
          "48 g",
          "48 000 g"
        ],
        "answer": 0
      },
      {
        "match": "1 l\\s*=",
        "question": "3 L = …",
        "options": [
          "30 mL",
          "300 mL",
          "3 000 mL",
          "30 000 mL"
        ],
        "answer": 2
      },
      {
        "match": "2 l\\s*=",
        "question": "4 L = …",
        "options": [
          "40 mL",
          "4 000 mL",
          "400 mL",
          "40 000 mL"
        ],
        "answer": 1
      },
      {
        "match": "5 l\\s*=",
        "question": "6 L = …",
        "options": [
          "60 mL",
          "600 mL",
          "60 000 mL",
          "6 000 mL"
        ],
        "answer": 3
      }
    ],
    "4": [
      {
        "match": "multiplicateur",
        "question": "2 L → 4 L ; 1,6 kg → 3,2 kg. Quel multiplicateur ?",
        "options": [
          "×4",
          "×0,5",
          "×2",
          "×3"
        ],
        "answer": 2
      }
    ],
    "5": [
      {
        "match": "volume.*25",
        "question": "25 m³ = … L (1 m³ = 1 000 L)",
        "options": [
          "250",
          "2 500",
          "25 000",
          "250 000"
        ],
        "answer": 2
      },
      {
        "match": "determination.*multiplicateur",
        "question": "De 5 L à 25 000 L, quel multiplicateur ?",
        "options": [
          "×50",
          "×500",
          "×25 000",
          "×5 000"
        ],
        "answer": 3
      },
      {
        "match": "application.*multiplicateur",
        "question": "5 L pèsent 4 kg. Quel calcul pour 25 000 L ?",
        "options": [
          "4 × 5 000",
          "5 × 5 000",
          "4 + 5 000",
          "25 000 ÷ 4"
        ],
        "answer": 0
      },
      {
        "match": "resultat numerique",
        "question": "4 × 5 000 = …",
        "options": [
          "2 000 kg",
          "200 000 kg",
          "20 000 kg",
          "200 kg"
        ],
        "answer": 2
      },
      {
        "match": "^unites correctes",
        "question": "Quelles unités pour le volume converti et la masse ?",
        "options": [
          "kg et L",
          "L et kg",
          "g et m³",
          "mL et L"
        ],
        "answer": 1
      }
    ],
    "6": [
      {
        "match": "mise en lien 1",
        "question": "Pétrole et eau se séparent après repos. Ils sont…",
        "options": [
          "miscibles",
          "solides",
          "non miscibles",
          "identiques"
        ],
        "answer": 2
      },
      {
        "match": "mise en lien 2",
        "question": "Deux liquides non miscibles forment un mélange…",
        "options": [
          "homogène",
          "hétérogène",
          "pur",
          "gazeux"
        ],
        "answer": 1
      },
      {
        "match": "mise en lien 3",
        "question": "À volume égal, pétrole : 800 g ; eau : 1 030 g. Quelle conclusion ?",
        "options": [
          "L’eau flotte car elle est plus lourde",
          "Le pétrole est plus lourd",
          "Ils ont la même masse",
          "Le pétrole flotte car sa masse est plus faible"
        ],
        "answer": 3
      }
    ]
  },
  "amenage": {
    "1": [
      {
        "match": "masse.*quantite",
        "question": "Qu’est-ce que la masse ?",
        "options": [
          "La place occupée",
          "La quantité de matière",
          "La température",
          "La longueur"
        ],
        "answer": 1
      },
      {
        "match": "unite.*gramme",
        "question": "Quelle unité mesure une masse ?",
        "options": [
          "L",
          "m³",
          "g",
          "mL"
        ],
        "answer": 2
      }
    ],
    "2": [
      {
        "match": "volume.*espace",
        "question": "Qu’est-ce que le volume ?",
        "options": [
          "La quantité de matière",
          "La masse",
          "La température",
          "L’espace occupé"
        ],
        "answer": 3
      },
      {
        "match": "unites?.*litre",
        "question": "Quelles sont des unités de volume ?",
        "options": [
          "L et m³",
          "g et kg",
          "L et kg",
          "g et m³"
        ],
        "answer": 0
      }
    ],
    "3": [
      {
        "match": "0,8 kg",
        "question": "2,4 kg = …",
        "options": [
          "240 g",
          "2 400 g",
          "24 g",
          "24 000 g"
        ],
        "answer": 1
      },
      {
        "match": "1,6 kg",
        "question": "3,2 kg = …",
        "options": [
          "320 g",
          "32 g",
          "32 000 g",
          "3 200 g"
        ],
        "answer": 3
      },
      {
        "match": "4 kg",
        "question": "4,8 kg = …",
        "options": [
          "4 800 g",
          "480 g",
          "48 g",
          "48 000 g"
        ],
        "answer": 0
      },
      {
        "match": "1 l\\s*=",
        "question": "3 L = …",
        "options": [
          "30 mL",
          "300 mL",
          "3 000 mL",
          "30 000 mL"
        ],
        "answer": 2
      },
      {
        "match": "2 l\\s*=",
        "question": "4 L = …",
        "options": [
          "40 mL",
          "4 000 mL",
          "400 mL",
          "40 000 mL"
        ],
        "answer": 1
      },
      {
        "match": "5 l\\s*=",
        "question": "6 L = …",
        "options": [
          "60 mL",
          "600 mL",
          "60 000 mL",
          "6 000 mL"
        ],
        "answer": 3
      }
    ],
    "4": [
      {
        "match": "tableau 1.*multiplicateur",
        "question": "2 L → 6 L. Quel multiplicateur ?",
        "options": [
          "×2",
          "×3",
          "×5",
          "×6"
        ],
        "answer": 1
      },
      {
        "match": "masse tableau 1",
        "question": "2 L pèsent 1,6 kg. Combien pèsent 6 L ?",
        "options": [
          "3,2 kg",
          "6 kg",
          "4,8 kg",
          "9,6 kg"
        ],
        "answer": 2
      },
      {
        "match": "tableau 2.*multiplicateur",
        "question": "2 L → 10 L. Quel multiplicateur ?",
        "options": [
          "×10",
          "×2",
          "×4",
          "×5"
        ],
        "answer": 3
      }
    ],
    "5": [
      {
        "match": "volume.*25",
        "question": "25 m³ = … L (1 m³ = 1 000 L)",
        "options": [
          "250",
          "2 500",
          "25 000",
          "250 000"
        ],
        "answer": 2
      },
      {
        "match": "determination.*multiplicateur",
        "question": "De 5 L à 25 000 L, quel multiplicateur ?",
        "options": [
          "×50",
          "×500",
          "×25 000",
          "×5 000"
        ],
        "answer": 3
      },
      {
        "match": "application.*multiplicateur",
        "question": "5 L pèsent 4 kg. Quel calcul pour 25 000 L ?",
        "options": [
          "4 × 5 000",
          "5 × 5 000",
          "4 + 5 000",
          "25 000 ÷ 4"
        ],
        "answer": 0
      },
      {
        "match": "resultat numerique",
        "question": "4 × 5 000 = …",
        "options": [
          "2 000 kg",
          "200 000 kg",
          "20 000 kg",
          "200 kg"
        ],
        "answer": 2
      },
      {
        "match": "^unites correctes",
        "question": "Quelles unités pour le volume converti et la masse ?",
        "options": [
          "kg et L",
          "L et kg",
          "g et m³",
          "mL et L"
        ],
        "answer": 1
      }
    ],
    "6": [
      {
        "match": "6a.*heterogene",
        "question": "Après repos : deux couches de liquide. Le mélange est…",
        "options": [
          "homogène",
          "hétérogène",
          "pur",
          "solide"
        ],
        "answer": 1
      },
      {
        "match": "6b.*non miscibles",
        "question": "Les deux liquides se séparent après repos. Ils sont…",
        "options": [
          "non miscibles",
          "miscibles",
          "gazeux",
          "identiques"
        ],
        "answer": 0
      },
      {
        "match": "6c.*petrole",
        "question": "2 L de pétrole pèsent 1,6 kg. Masse en g ?",
        "options": [
          "160 g",
          "16 g",
          "1 600 g",
          "16 000 g"
        ],
        "answer": 2
      },
      {
        "match": "6c.*eau de mer",
        "question": "2 L d’eau de mer pèsent 2,06 kg. Masse en g ?",
        "options": [
          "206 g",
          "2 060 g",
          "20 600 g",
          "26 g"
        ],
        "answer": 1
      },
      {
        "match": "6d.*petrole",
        "question": "À volume égal, pétrole : 1 600 g ; eau : 2 060 g. Quelle conclusion ?",
        "options": [
          "L’eau flotte car elle est plus lourde",
          "Même masse",
          "Le pétrole est plus lourd",
          "Le pétrole flotte car sa masse est plus faible"
        ],
        "answer": 3
      }
    ]
  },
  "ulis": {
    "1": [
      {
        "match": "masse.*quantite",
        "question": "Qu’est-ce que la masse ?",
        "options": [
          "La place occupée",
          "La quantité de matière",
          "La température",
          "La longueur"
        ],
        "answer": 1
      },
      {
        "match": "volume.*place",
        "question": "Le volume, c’est…",
        "options": [
          "La place occupée",
          "La quantité de matière",
          "La température"
        ],
        "answer": 0
      }
    ],
    "2": [
      {
        "match": "unites?.*kg",
        "question": "Cocher l’unité de masse.",
        "options": [
          "L",
          "m³",
          "kg"
        ],
        "answer": 2
      }
    ],
    "3": [
      {
        "match": "unite.*\\bl\\b",
        "question": "Le litre (L) mesure…",
        "options": [
          "une masse",
          "un volume",
          "une température"
        ],
        "answer": 1
      },
      {
        "match": "unite.*m3",
        "question": "Le mètre cube (m³) mesure…",
        "options": [
          "un volume",
          "une masse",
          "une durée"
        ],
        "answer": 0
      }
    ],
    "4": [
      {
        "match": "4 kg",
        "question": "6 kg = … g (1 kg = 1 000 g)",
        "options": [
          "600",
          "6 000",
          "60"
        ],
        "answer": 1
      },
      {
        "match": "2 l",
        "question": "3 L = … mL (1 L = 1 000 mL)",
        "options": [
          "3 000",
          "30",
          "300"
        ],
        "answer": 0
      }
    ],
    "5": [
      {
        "match": "multiplicateur",
        "question": "2 L → 4 L ; 1,6 kg → 3,2 kg. Quel multiplicateur ?",
        "options": [
          "×3",
          "×4",
          "×2"
        ],
        "answer": 2
      }
    ],
    "6": [
      {
        "match": "multiplicateur",
        "question": "10 L → 20 L. Quel multiplicateur ?",
        "options": [
          "×2",
          "×10",
          "×3"
        ],
        "answer": 0
      },
      {
        "match": "calcul",
        "question": "10 L pèsent 8 kg. Quel calcul pour 20 L ?",
        "options": [
          "8 + 2 = 10 kg",
          "8 × 2 = 16 kg",
          "8 × 3 = 24 kg"
        ],
        "answer": 1
      }
    ],
    "7": [
      {
        "match": "melange heterogene",
        "question": "Après repos, on voit deux couches. Le mélange est…",
        "options": [
          "homogène",
          "hétérogène"
        ],
        "answer": 1
      }
    ],
    "8": [
      {
        "match": "non miscibles",
        "question": "Pétrole et eau se séparent après repos. Ils sont…",
        "options": [
          "non miscibles",
          "miscibles"
        ],
        "answer": 0
      }
    ],
    "9": [
      {
        "match": "^petrole$",
        "question": "500 mL : pétrole 400 g ; eau de mer 515 g. Lequel a la plus petite masse ?",
        "options": [
          "Eau de mer",
          "Pétrole"
        ],
        "answer": 1
      }
    ],
    "10": [
      {
        "match": "eau de mer masse",
        "question": "500 mL : pétrole 400 g ; eau 515 g. Quelle explication est correcte ?",
        "options": [
          "Le pétrole est plus lourd",
          "Les masses sont égales",
          "Le pétrole flotte : sa masse est plus faible"
        ],
        "answer": 2
      }
    ]
  }
};
