/* Banque de remédiation V1 — exercices publics, aucune donnée élève. */
window.REMEDIATION_BANK = [
  {
    "id": "6-conversions",
    "levels": [
      "6"
    ],
    "type": "Connaissances",
    "title": "Convertir les unités de masse et de volume",
    "match": [
      "convert",
      "conversion",
      "millilitre",
      "centilitre",
      "kilogramme",
      "unite"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "Pour changer d’unité, utilise les relations 1 kg = 1 000 g, 1 L = 1 000 mL et 1 L = 100 cL. Repère d’abord l’unité de départ et celle d’arrivée.",
    "guided": {
      "prompt": "Un récipient contient 0,4 L d’eau. Quel est son volume en mL ?",
      "choices": [
        "40 mL",
        "400 mL",
        "4 000 mL"
      ],
      "answer": 1,
      "explanation": "0,4 × 1 000 = 400 mL."
    },
    "checks": [
      {
        "prompt": "Un échantillon de roche a une masse de 2,3 kg. Convertis-la en g.",
        "choices": [
          "230 g",
          "23 000 g",
          "2 300 g"
        ],
        "answer": 2,
        "explanation": "2,3 × 1 000 = 2 300 g."
      },
      {
        "prompt": "Un bécher contient 75 cL. Quel est son volume en L ?",
        "choices": [
          "0,75 L",
          "7,5 L",
          "0,075 L"
        ],
        "answer": 0,
        "explanation": "75 ÷ 100 = 0,75 L."
      },
      {
        "prompt": "Un flacon contient 250 mL. Quel est son volume en cL ?",
        "choices": [
          "2,5 cL",
          "25 cL",
          "2500 cL"
        ],
        "answer": 1,
        "explanation": "1 cL = 10 mL, donc 250 ÷ 10 = 25 cL."
      }
    ]
  },
  {
    "id": "6-proportion",
    "levels": [
      "6"
    ],
    "type": "Connaissances",
    "title": "Relier la masse et le volume",
    "match": [
      "proportion",
      "multipl",
      "masse correspondant",
      "volume correspondant"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "Pour une même substance dans les mêmes conditions, si le volume est multiplié par 2, 3 ou 4, sa masse est multipliée par le même nombre.",
    "guided": {
      "prompt": "100 mL d’huile ont une masse de 90 g. Quelle masse ont 300 mL de cette huile ?",
      "choices": [
        "270 g",
        "190 g",
        "30 g"
      ],
      "answer": 0,
      "explanation": "Le volume est multiplié par 3, donc la masse aussi."
    },
    "checks": [
      {
        "prompt": "50 mL d’un liquide ont une masse de 40 g. Quelle est la masse de 200 mL ?",
        "choices": [
          "80 g",
          "160 g",
          "240 g"
        ],
        "answer": 1,
        "explanation": "200 = 4 × 50, donc 40 × 4 = 160 g."
      },
      {
        "prompt": "100 mL d’un liquide ont une masse de 120 g. Quel volume correspond à 240 g ?",
        "choices": [
          "400 mL",
          "50 mL",
          "200 mL"
        ],
        "answer": 2,
        "explanation": "La masse double, donc le volume double."
      },
      {
        "prompt": "20 mL d’un liquide ont une masse de 15 g. Quelle masse ont 60 mL ?",
        "choices": [
          "45 g",
          "35 g",
          "75 g"
        ],
        "answer": 0,
        "explanation": "Le volume triple, la masse triple également."
      }
    ]
  },
  {
    "id": "6-liquides",
    "levels": [
      "6"
    ],
    "type": "Connaissances",
    "title": "Expliquer la superposition de liquides",
    "match": [
      "superpos",
      "flott",
      "miscib",
      "dessus",
      "dessous",
      "densit"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire",
      "melange"
    ],
    "memo": "Deux liquides non miscibles forment des couches. Pour un même volume, celui qui a la masse la plus faible est le moins dense et se place au-dessus.",
    "guided": {
      "prompt": "100 mL d’huile : 90 g ; 100 mL d’eau : 100 g. Les liquides ne se mélangent pas. Lequel se place au-dessus ?",
      "choices": [
        "L’eau",
        "L’huile",
        "Impossible de comparer"
      ],
      "answer": 1,
      "explanation": "À volume égal, l’huile a la masse la plus faible."
    },
    "checks": [
      {
        "prompt": "Deux liquides non miscibles : 50 mL de A pèsent 60 g ; 50 mL de B pèsent 40 g. Quel liquide est en bas ?",
        "choices": [
          "B",
          "A",
          "Les deux"
        ],
        "answer": 1,
        "explanation": "A a une masse plus grande pour le même volume."
      },
      {
        "prompt": "100 mL de X pèsent 80 g et 100 mL de Y pèsent 110 g. Quelle conclusion convient si X et Y sont non miscibles ?",
        "choices": [
          "X se place au-dessus de Y",
          "Y se place au-dessus de X",
          "Ils se mélangent forcément"
        ],
        "answer": 0,
        "explanation": "X est moins dense à volume égal."
      },
      {
        "prompt": "Deux liquides sont miscibles. Après mélange, que peut-on observer ?",
        "choices": [
          "Deux couches obligatoirement",
          "Un mélange homogène",
          "Le liquide le plus lourd disparaît"
        ],
        "answer": 1,
        "explanation": "Des liquides miscibles forment un mélange homogène."
      }
    ]
  },
  {
    "id": "5-circulation",
    "levels": [
      "5"
    ],
    "type": "Connaissances",
    "title": "Comprendre la double circulation sanguine",
    "match": [
      "circulation",
      "coeur",
      "ventricul",
      "oreillette",
      "artere",
      "veine",
      "poumon",
      "valvul"
    ],
    "context": [
      "circulation",
      "respiration",
      "coeur",
      "cardio"
    ],
    "memo": "Le sang sort du cœur par des artères et revient par des veines. Le ventricule droit envoie le sang vers les poumons ; le gauche vers les organes. Les valvules empêchent son reflux.",
    "guided": {
      "prompt": "Quel trajet correspond à la circulation pulmonaire ?",
      "choices": [
        "Ventricule droit → poumons → oreillette gauche",
        "Ventricule gauche → organes → oreillette droite",
        "Oreillette droite → organes → poumons"
      ],
      "answer": 0,
      "explanation": "La circulation pulmonaire relie le cœur droit, les poumons puis le cœur gauche."
    },
    "checks": [
      {
        "prompt": "Le sang qui quitte le ventricule gauche arrive dans quelle artère ?",
        "choices": [
          "L’artère pulmonaire",
          "L’aorte",
          "Une veine cave"
        ],
        "answer": 1,
        "explanation": "L’aorte distribue le sang vers les organes."
      },
      {
        "prompt": "Quel vaisseau ramène le sang des poumons vers le cœur ?",
        "choices": [
          "Une veine pulmonaire",
          "L’aorte",
          "Une artère pulmonaire"
        ],
        "answer": 0,
        "explanation": "Les veines pulmonaires ramènent le sang vers l’oreillette gauche."
      },
      {
        "prompt": "Quel est le rôle des valvules cardiaques ?",
        "choices": [
          "Enrichir le sang en dioxygène",
          "Produire le sang",
          "Empêcher le sang de revenir en arrière"
        ],
        "answer": 2,
        "explanation": "Les valvules imposent un sens de circulation."
      }
    ]
  },
  {
    "id": "5-digestion",
    "levels": [
      "5"
    ],
    "type": "Connaissances",
    "title": "Distinguer aliments et nutriments",
    "match": [
      "nutriment",
      "digestion",
      "amidon",
      "glucose",
      "intestin"
    ],
    "context": [
      "digestion",
      "alimentation",
      "nutriment"
    ],
    "memo": "La digestion transforme des aliments en nutriments, qui peuvent traverser la paroi de l’intestin grêle et rejoindre notamment le sang.",
    "guided": {
      "prompt": "Après digestion de l’amidon, on détecte du glucose. Que montre ce résultat ?",
      "choices": [
        "Le glucose s’est transformé en amidon",
        "L’amidon a été transformé en molécules plus petites",
        "L’amidon est passé directement dans le sang"
      ],
      "answer": 1,
      "explanation": "Le glucose est un produit possible de la digestion de l’amidon."
    },
    "checks": [
      {
        "prompt": "Où les nutriments passent-ils principalement dans le sang ?",
        "choices": [
          "Dans la bouche",
          "Dans l’intestin grêle",
          "Dans l’œsophage"
        ],
        "answer": 1,
        "explanation": "La paroi de l’intestin grêle permet l’absorption."
      },
      {
        "prompt": "Un test détecte des nutriments après action d’enzymes digestives. Quelle transformation est compatible ?",
        "choices": [
          "Transformation chimique des aliments",
          "Simple changement de forme uniquement",
          "Disparition de toute la matière"
        ],
        "answer": 0,
        "explanation": "Les enzymes transforment chimiquement certaines molécules."
      },
      {
        "prompt": "Quel est le devenir d’une partie du glucose absorbé ?",
        "choices": [
          "Il reste uniquement dans l’intestin",
          "Il disparaît",
          "Il est transporté vers les organes par le sang"
        ],
        "answer": 2,
        "explanation": "Le sang transporte le glucose vers les cellules."
      }
    ]
  },
  {
    "id": "3-meiose",
    "levels": [
      "3"
    ],
    "type": "Connaissances",
    "title": "Comprendre la formation des gamètes",
    "match": [
      "meiose",
      "gamete",
      "brassage",
      "chromosome",
      "fecondation"
    ],
    "context": [
      "loterie",
      "genetique",
      "meiose",
      "diversite",
      "reproduction"
    ],
    "memo": "La méiose produit des gamètes qui possèdent un chromosome de chaque paire. La fécondation réunit les chromosomes de deux gamètes et rétablit les paires.",
    "guided": {
      "prompt": "Une cellule possède deux paires de chromosomes. Combien de chromosomes contient normalement un gamète issu de cette cellule ?",
      "choices": [
        "4",
        "2",
        "1"
      ],
      "answer": 1,
      "explanation": "Un gamète reçoit un chromosome de chacune des deux paires."
    },
    "checks": [
      {
        "prompt": "Une cellule possède trois paires de chromosomes. Combien de chromosomes dans un gamète normal ?",
        "choices": [
          "6",
          "1",
          "3"
        ],
        "answer": 2,
        "explanation": "Un chromosome par paire, donc trois."
      },
      {
        "prompt": "Pour un gène dont un individu possède les allèles A et a, que porte normalement un gamète ?",
        "choices": [
          "A ou a",
          "A et a ensemble",
          "Aucun allèle"
        ],
        "answer": 0,
        "explanation": "Un gamète reçoit un seul chromosome de la paire, donc un seul des deux allèles."
      },
      {
        "prompt": "Deux gamètes contiennent chacun 23 chromosomes. Combien de chromosomes dans la cellule-œuf après leur fusion ?",
        "choices": [
          "23",
          "46",
          "92"
        ],
        "answer": 1,
        "explanation": "23 + 23 = 46 chromosomes."
      }
    ]
  },
  {
    "id": "3-alleles",
    "levels": [
      "3"
    ],
    "type": "Connaissances",
    "title": "Raisonner avec les allèles",
    "match": [
      "allele",
      "dominant",
      "recessif",
      "codomin",
      "genotype",
      "phenotype",
      "croisement"
    ],
    "context": [
      "genetique",
      "diversite",
      "loterie",
      "allele"
    ],
    "memo": "Dans un modèle où A est dominant sur a, les génotypes AA et Aa donnent le phénotype dominant. Le phénotype récessif nécessite aa.",
    "guided": {
      "prompt": "Un parent Aa et un parent aa ont un enfant. Quels génotypes sont possibles ?",
      "choices": [
        "AA seulement",
        "Aa ou aa",
        "AA, Aa et aa"
      ],
      "answer": 1,
      "explanation": "Le premier parent transmet A ou a ; le second transmet toujours a."
    },
    "checks": [
      {
        "prompt": "Deux parents Aa sont croisés. Quelle proportion théorique d’enfants aa ?",
        "choices": [
          "1/2",
          "3/4",
          "1/4"
        ],
        "answer": 2,
        "explanation": "Les quatre combinaisons équiprobables sont AA, Aa, aA et aa."
      },
      {
        "prompt": "Dans le modèle A dominant sur a, quel génotype donne le phénotype récessif ?",
        "choices": [
          "aa",
          "Aa",
          "AA"
        ],
        "answer": 0,
        "explanation": "Le caractère récessif s’exprime ici uniquement avec aa."
      },
      {
        "prompt": "Un parent AA et un parent aa sont croisés. Quelle proportion théorique d’enfants Aa ?",
        "choices": [
          "0 %",
          "50 %",
          "100 %"
        ],
        "answer": 2,
        "explanation": "Tous reçoivent A du premier parent et a du second."
      }
    ]
  },
  {
    "id": "skill-info",
    "levels": [
      "6",
      "5",
      "3"
    ],
    "type": "Compétences",
    "title": "Sélectionner les informations utiles",
    "match": [
      "recherch",
      "selection",
      "prelev",
      "information",
      "relever",
      "extraire"
    ],
    "memo": "Lis la question avant le document. Repère les données qui répondent directement à la demande ; laisse de côté les informations inutiles.",
    "guided": {
      "prompt": "Un document indique : une plante mesure 12 cm, reçoit 200 mL d’eau par semaine et grandit de 3 cm. On demande son augmentation de taille. Quelle donnée utiliser ?",
      "choices": [
        "200 mL",
        "3 cm",
        "12 cm"
      ],
      "answer": 1,
      "explanation": "La question porte sur l’augmentation, pas sur la taille initiale ou l’eau."
    },
    "checks": [
      {
        "prompt": "L’eau est à 20 °C au début, à 35 °C après 5 minutes. Le récipient a une masse de 80 g. Quelles données utiliser pour déterminer la hausse de température ?",
        "choices": [
          "20 °C et 35 °C",
          "5 min et 80 g",
          "35 °C et 80 g"
        ],
        "answer": 0,
        "explanation": "La hausse se calcule avec les températures initiale et finale."
      },
      {
        "prompt": "Un document indique que la fréquence cardiaque passe de 72 à 120 battements/min, que l’élève mesure 1,55 m et court 3 min. Quelles données montrent l’effet de l’effort sur le cœur ?",
        "choices": [
          "La taille",
          "La durée seule",
          "Les deux fréquences cardiaques"
        ],
        "answer": 2,
        "explanation": "Il faut comparer les fréquences avant et pendant l’effort."
      },
      {
        "prompt": "Pour comparer la masse de deux liquides à volume identique, quelle information faut-il relever ?",
        "choices": [
          "La couleur des liquides",
          "Leurs masses et leurs volumes",
          "La forme des récipients"
        ],
        "answer": 1,
        "explanation": "La comparaison nécessite les masses et la vérification des volumes."
      }
    ]
  },
  {
    "id": "skill-hyp",
    "levels": [
      "6",
      "5",
      "3"
    ],
    "type": "Compétences",
    "title": "Formuler une hypothèse testable",
    "match": [
      "hypothese",
      "suppos",
      "testable"
    ],
    "memo": "Une hypothèse est une réponse possible à un problème scientifique. Elle doit pouvoir être vérifiée par une expérience ou une observation.",
    "guided": {
      "prompt": "On cherche l’influence de la lumière sur la croissance d’une plante. Quelle hypothèse convient ?",
      "choices": [
        "La lumière favorise la croissance de la plante.",
        "Je mesure la plante.",
        "La plante a des feuilles vertes."
      ],
      "answer": 0,
      "explanation": "Cette proposition répond au problème et peut être testée."
    },
    "checks": [
      {
        "prompt": "On étudie l’effet de la température sur la fusion de la glace. Quelle hypothèse est testable ?",
        "choices": [
          "Je prends un thermomètre.",
          "La glace fond plus vite à une température plus élevée.",
          "La glace est un solide."
        ],
        "answer": 1,
        "explanation": "La relation proposée peut être vérifiée expérimentalement."
      },
      {
        "prompt": "On étudie l’effet de l’eau sur la germination des graines. Quelle proposition est une hypothèse ?",
        "choices": [
          "Je compte les graines.",
          "Les graines sont rondes.",
          "Les graines germent davantage en présence d’eau."
        ],
        "answer": 2,
        "explanation": "La proposition prédit un effet de l’eau."
      },
      {
        "prompt": "On cherche si l’exercice modifie la fréquence cardiaque. Quelle hypothèse répond au problème ?",
        "choices": [
          "La fréquence cardiaque augmente pendant l’effort.",
          "Le cœur est un organe.",
          "Je chronomètre une minute."
        ],
        "answer": 0,
        "explanation": "Elle propose une réponse que des mesures permettent de tester."
      }
    ]
  },
  {
    "id": "skill-reason",
    "levels": [
      "6",
      "5",
      "3"
    ],
    "type": "Compétences",
    "title": "Construire un raisonnement scientifique",
    "match": [
      "raisonn",
      "argument",
      "justif",
      "expliqu",
      "mettre en lien",
      "interpret",
      "conclu",
      "connecteur",
      "texte explicatif"
    ],
    "memo": "Construis ton raisonnement en trois temps : je relève une information précise ; je la relie à une connaissance ou à une autre information ; j’en déduis une réponse. Une conclusion doit être justifiée par des faits.",
    "guided": {
      "prompt": "Deux plantes reçoivent autant d’eau. Celle à la lumière grandit de 5 cm, celle dans le noir de 1 cm. Quelle réponse est la mieux justifiée ?",
      "choices": [
        "La lumière favorise la croissance.",
        "La plante éclairée grandit de 5 cm contre 1 cm dans le noir ; seule la lumière varie. Les résultats indiquent que la lumière favorise la croissance dans cette expérience.",
        "La plante éclairée est plus grande car elle est verte."
      ],
      "answer": 1,
      "explanation": "La réponse cite les résultats, établit une comparaison et en déduit une conclusion limitée à l’expérience."
    },
    "checks": [
      {
        "prompt": "Deux glaçons identiques fondent en 4 min à 25 °C et en 9 min à 10 °C. Quelle conclusion est la mieux argumentée ?",
        "choices": [
          "La glace est froide.",
          "Le glaçon à 25 °C fond.",
          "À 25 °C, la fusion dure 4 min contre 9 min à 10 °C : dans cette expérience, une température plus élevée accélère la fusion."
        ],
        "answer": 2,
        "explanation": "La conclusion relie les mesures et la variable étudiée."
      },
      {
        "prompt": "Une solution contient 2 g de glucose avant expérience et 0,5 g après. Quelle interprétation est justifiée par ces seules données ?",
        "choices": [
          "La quantité de glucose a diminué de 1,5 g.",
          "Le glucose s’est obligatoirement transformé en dioxygène.",
          "Tout le glucose a disparu."
        ],
        "answer": 0,
        "explanation": "2 − 0,5 = 1,5 g ; les données ne permettent pas d’établir le devenir du glucose."
      },
      {
        "prompt": "Une graine germe à 20 °C avec eau mais pas à 20 °C sans eau. Quelle réponse associe une observation à une conclusion ?",
        "choices": [
          "La graine germe car elle est vivante.",
          "À température identique, seule la graine arrosée germe ; l’eau favorise donc la germination dans ces conditions.",
          "La température est la cause de la différence."
        ],
        "answer": 1,
        "explanation": "L’eau est la variable qui change entre les deux situations."
      }
    ]
  },
  {
    "id": "skill-protocol",
    "levels": [
      "6",
      "5",
      "3"
    ],
    "type": "Compétences",
    "title": "Concevoir un protocole comparatif",
    "match": [
      "protocole",
      "concevoir",
      "experience",
      "temoin",
      "variable",
      "experimental"
    ],
    "memo": "Pour tester l’effet d’un facteur, fais varier uniquement ce facteur. Garde les autres conditions identiques et prévois une mesure ou une observation comparable.",
    "guided": {
      "prompt": "Tu veux tester l’effet de la lumière sur une plante. Quel protocole choisir ?",
      "choices": [
        "Deux plantes identiques, même eau et température, l’une éclairée et l’autre non.",
        "Une plante arrosée et éclairée, l’autre sans eau ni lumière.",
        "Deux plantes éclairées de la même façon."
      ],
      "answer": 0,
      "explanation": "Seule la lumière doit varier."
    },
    "checks": [
      {
        "prompt": "Tu veux tester l’effet de la température sur la fusion. Quel protocole est le plus adapté ?",
        "choices": [
          "Des glaçons de tailles différentes à deux températures.",
          "Deux glaçons identiques à deux températures, avec mesure du temps de fusion.",
          "Un glaçon à température ambiante sans mesure."
        ],
        "answer": 1,
        "explanation": "La taille doit rester identique ; la température est le facteur testé."
      },
      {
        "prompt": "Pour tester l’effet de l’eau sur la germination, quel facteur doit varier ?",
        "choices": [
          "La température et l’eau",
          "L’espèce de graine",
          "La présence d’eau uniquement"
        ],
        "answer": 2,
        "explanation": "Les autres conditions doivent rester identiques."
      },
      {
        "prompt": "Quel résultat faut-il mesurer pour comparer la croissance de deux plantes ?",
        "choices": [
          "La variation de leur taille pendant une même durée",
          "La couleur de leur pot",
          "La date d’achat des pots"
        ],
        "answer": 0,
        "explanation": "Une même durée de mesure permet une comparaison équitable."
      }
    ]
  }
];
