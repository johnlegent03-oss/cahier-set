/* Banque de remédiation V4 — exercices publics, aucune donnée élève. */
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
    ],
    "chapter": "Masse et volume",
    "skill": "Convertir des unités",
    "difficulty": "Consolider"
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
    ],
    "chapter": "Masse et volume",
    "skill": "Mettre en lien",
    "difficulty": "Consolider"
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
    ],
    "chapter": "Masse et volume",
    "skill": "Interpréter et conclure",
    "difficulty": "Consolider"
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
    ],
    "chapter": "Respiration, circulation et excrétion",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Consolider"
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
    ],
    "chapter": "Digestion et nutrition",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Consolider"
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
    ],
    "chapter": "Diversité génétique",
    "skill": "Modéliser",
    "difficulty": "Consolider"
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
    ],
    "chapter": "Diversité génétique",
    "skill": "Raisonner",
    "difficulty": "Consolider"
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
    ],
    "chapter": "Méthodes transversales",
    "skill": "Rechercher des informations",
    "difficulty": "Découvrir"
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
    ],
    "chapter": "Méthodes transversales",
    "skill": "Formuler une hypothèse",
    "difficulty": "Découvrir"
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
    ],
    "chapter": "Méthodes transversales",
    "skill": "Argumenter / interpréter et conclure",
    "difficulty": "Consolider"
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
    ],
    "chapter": "Méthodes transversales",
    "skill": "Concevoir un protocole",
    "difficulty": "Consolider"
  },
  {
    "id": "6-materials",
    "levels": [
      "6"
    ],
    "chapter": "Propriétés des matériaux",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Découvrir",
    "type": "Connaissances",
    "title": "Choisir un matériau selon ses propriétés",
    "match": [
      "materiau",
      "conducteur",
      "isolant",
      "propriete"
    ],
    "context": [
      "materiau",
      "propriete"
    ],
    "memo": "Un matériau est choisi selon ses propriétés et la fonction de l'objet : résistance, transparence, conductivité, etc.",
    "guided": {
      "prompt": "Quel matériau est adapté à une vitre transparente ?",
      "choices": [
        "Verre transparent",
        "Bois",
        "Acier"
      ],
      "answer": 0,
      "explanation": "Le verre transparent laisse passer la lumière."
    },
    "checks": [
      {
        "prompt": "Quel matériau convient pour isoler électriquement un fil de cuivre ?",
        "choices": [
          "Plastique isolant",
          "Aluminium",
          "Cuivre"
        ],
        "answer": 0,
        "explanation": "Le plastique isolant limite le passage du courant."
      },
      {
        "prompt": "Pour une casserole, quelle propriété du fond facilite la cuisson ?",
        "choices": [
          "Bonne conductivité thermique",
          "Transparence",
          "Souplesse"
        ],
        "answer": 0,
        "explanation": "Un bon conducteur thermique transmet la chaleur."
      },
      {
        "prompt": "Quel essai compare la résistance de deux matériaux à la flexion ?",
        "choices": [
          "Appliquer des forces comparables à des échantillons de mêmes dimensions",
          "Comparer seulement leur couleur",
          "Peser deux objets quelconques"
        ],
        "answer": 0,
        "explanation": "Il faut comparer les matériaux dans des conditions identiques."
      }
    ]
  },
  {
    "id": "6-energy",
    "levels": [
      "6"
    ],
    "chapter": "Énergie et signal",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Découvrir",
    "type": "Connaissances",
    "title": "Identifier les formes et transferts d'énergie",
    "match": [
      "energie",
      "conversion energetique",
      "source"
    ],
    "context": [
      "energie",
      "signal"
    ],
    "memo": "Un dispositif reçoit de l'énergie et peut la transférer ou la convertir sous une autre forme.",
    "guided": {
      "prompt": "Une lampe électrique allumée reçoit principalement quelle forme d'énergie ?",
      "choices": [
        "Énergie électrique",
        "Énergie sonore",
        "Énergie chimique de l'air"
      ],
      "answer": 0,
      "explanation": "La lampe reçoit de l'énergie électrique."
    },
    "checks": [
      {
        "prompt": "Un panneau photovoltaïque convertit principalement quelle énergie ?",
        "choices": [
          "Lumineuse en électrique",
          "Sonore en lumineuse",
          "Thermique en sonore"
        ],
        "answer": 0,
        "explanation": "Le panneau produit de l'électricité à partir du rayonnement."
      },
      {
        "prompt": "Un radiateur électrique chauffe une pièce. Quelle forme d'énergie est principalement transférée à la pièce ?",
        "choices": [
          "Thermique",
          "Chimique",
          "Nucléaire"
        ],
        "answer": 0,
        "explanation": "Le radiateur transfère de l'énergie sous forme de chaleur."
      },
      {
        "prompt": "Un vélo équipé d'une dynamo fournit de l'électricité en roulant. Quelle conversion réalise la dynamo ?",
        "choices": [
          "Mécanique en électrique",
          "Électrique en lumineuse",
          "Chimique en nucléaire"
        ],
        "answer": 0,
        "explanation": "La dynamo convertit une partie de l'énergie du mouvement en énergie électrique."
      }
    ]
  },
  {
    "id": "6-signals",
    "levels": [
      "6"
    ],
    "chapter": "Énergie et signal",
    "skill": "Mettre en lien",
    "difficulty": "Consolider",
    "type": "Connaissances",
    "title": "Reconnaître un signal et l'information transmise",
    "match": [
      "signal",
      "information",
      "emetteur",
      "recepteur"
    ],
    "context": [
      "energie",
      "signal"
    ],
    "memo": "Un signal transmet une information d'un émetteur vers un récepteur. Il peut être lumineux, sonore ou électrique.",
    "guided": {
      "prompt": "Une sonnerie de collège transmet quelle information ?",
      "choices": [
        "Le début ou la fin d'un cours",
        "La masse de la cloche",
        "La température extérieure"
      ],
      "answer": 0,
      "explanation": "Le son est le signal, le changement de cours est l'information."
    },
    "checks": [
      {
        "prompt": "Un feu rouge de circulation est quel type de signal ?",
        "choices": [
          "Lumineux",
          "Sonore",
          "Mécanique"
        ],
        "answer": 0,
        "explanation": "La lumière transmet l'information d'arrêt."
      },
      {
        "prompt": "Lorsqu'une alarme sonore retentit, quel organe la reçoit chez un élève ?",
        "choices": [
          "L'oreille",
          "Le nez",
          "L'œil"
        ],
        "answer": 0,
        "explanation": "L'oreille détecte le signal sonore."
      },
      {
        "prompt": "Un capteur détecte une porte ouverte et allume un voyant. Quelle est l'information transmise par le voyant ?",
        "choices": [
          "La porte est ouverte",
          "Le voyant est lourd",
          "Le capteur est en plastique"
        ],
        "answer": 0,
        "explanation": "Le voyant code l'état de la porte."
      }
    ]
  },
  {
    "id": "6-measure",
    "levels": [
      "6"
    ],
    "chapter": "Masse et volume",
    "skill": "Utiliser les instruments de mesure",
    "difficulty": "Découvrir",
    "type": "Compétences",
    "title": "Mesurer une masse et un volume",
    "match": [
      "balance",
      "eprouvette",
      "menisque",
      "tare",
      "mesur"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "Une balance mesure la masse. Une éprouvette graduée permet de lire un volume ; place l'œil à hauteur du bas du ménisque pour l'eau.",
    "guided": {
      "prompt": "Une balance affiche 42 g avec un bécher vide, puis 112 g avec de l'eau. Quelle est la masse de l'eau ?",
      "choices": [
        "70 g",
        "112 g",
        "154 g"
      ],
      "answer": 0,
      "explanation": "112 − 42 = 70 g."
    },
    "checks": [
      {
        "prompt": "Le niveau d'eau est à 60 mL avant immersion d'un caillou, puis à 85 mL. Quel est son volume ?",
        "choices": [
          "25 mL",
          "85 mL",
          "145 mL"
        ],
        "answer": 0,
        "explanation": "Le volume déplacé est 85 − 60 = 25 mL."
      },
      {
        "prompt": "Une éprouvette possède 5 intervalles entre 20 et 30 mL. Que vaut un intervalle ?",
        "choices": [
          "2 mL",
          "5 mL",
          "10 mL"
        ],
        "answer": 0,
        "explanation": "10 ÷ 5 = 2 mL."
      },
      {
        "prompt": "Pour mesurer directement la masse d'une poudre dans une coupelle, que faire ?",
        "choices": [
          "Tarer la balance avec la coupelle vide",
          "Tarer avec la poudre déjà dedans",
          "Lire la graduation d'une éprouvette"
        ],
        "answer": 0,
        "explanation": "La tare soustrait la masse de la coupelle."
      }
    ]
  },
  {
    "id": "6-states",
    "levels": [
      "6"
    ],
    "chapter": "Mélanges et transformations",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Découvrir",
    "type": "Connaissances",
    "title": "Identifier les changements d'état",
    "match": [
      "fusion",
      "solidification",
      "vaporisation",
      "liquefaction",
      "etat"
    ],
    "context": [
      "melange",
      "transformation",
      "glace",
      "eau"
    ],
    "memo": "Fusion : solide vers liquide ; solidification : liquide vers solide ; vaporisation : liquide vers gaz ; liquéfaction : gaz vers liquide.",
    "guided": {
      "prompt": "Un glaçon devient liquide. Quel est ce changement d'état ?",
      "choices": [
        "Fusion",
        "Solidification",
        "Vaporisation"
      ],
      "answer": 0,
      "explanation": "La fusion est le passage du solide au liquide."
    },
    "checks": [
      {
        "prompt": "De la buée apparaît sur un verre froid à partir de vapeur d'eau. Quel changement d'état a lieu ?",
        "choices": [
          "Liquéfaction",
          "Fusion",
          "Solidification"
        ],
        "answer": 0,
        "explanation": "La vapeur d'eau devient liquide."
      },
      {
        "prompt": "De l'eau liquide devient de la glace au congélateur. Quel changement d'état ?",
        "choices": [
          "Solidification",
          "Fusion",
          "Vaporisation"
        ],
        "answer": 0,
        "explanation": "Le liquide devient solide."
      },
      {
        "prompt": "Une flaque sèche au soleil. Quel changement d'état explique la disparition de l'eau liquide ?",
        "choices": [
          "Vaporisation par évaporation",
          "Solidification",
          "Liquéfaction"
        ],
        "answer": 0,
        "explanation": "L'eau liquide devient vapeur d'eau."
      }
    ]
  },
  {
    "id": "6-mixture",
    "levels": [
      "6"
    ],
    "chapter": "Mélanges et transformations",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Consolider",
    "type": "Connaissances",
    "title": "Distinguer mélanges et transformations",
    "match": [
      "dissol",
      "soluble",
      "filtr",
      "melange",
      "transformation chimique"
    ],
    "context": [
      "melange",
      "transformation"
    ],
    "memo": "Lors d'une dissolution, le soluté se répartit dans le solvant. Une filtration sépare les particules solides non dissoutes d'un liquide.",
    "guided": {
      "prompt": "Du sel disparaît à l'œil nu après agitation dans l'eau. Que s'est-il passé ?",
      "choices": [
        "Le sel s'est dissous",
        "Le sel a cessé d'exister",
        "Le sel a fondu"
      ],
      "answer": 0,
      "explanation": "Le sel reste présent sous forme dissoute."
    },
    "checks": [
      {
        "prompt": "Comment séparer du sable non dissous et de l'eau ?",
        "choices": [
          "Par filtration",
          "Avec un aimant ordinaire",
          "Par congélation du sable seul"
        ],
        "answer": 0,
        "explanation": "Le filtre retient les grains de sable."
      },
      {
        "prompt": "Comment récupérer le sel dissous dans de l'eau ?",
        "choices": [
          "Laisser l'eau s'évaporer",
          "Filtrer avec du papier",
          "Retirer le sel avec une pince"
        ],
        "answer": 0,
        "explanation": "L'évaporation du solvant laisse le sel."
      },
      {
        "prompt": "Dans un récipient fermé, on dissout 10 g de sucre dans 90 g d'eau. Quelle est la masse totale ?",
        "choices": [
          "100 g",
          "90 g",
          "10 g"
        ],
        "answer": 0,
        "explanation": "La masse totale est conservée."
      }
    ]
  },
  {
    "id": "6-graph",
    "levels": [
      "6"
    ],
    "chapter": "Mélanges et transformations",
    "skill": "Lire et interpréter un graphique",
    "difficulty": "Consolider",
    "type": "Compétences",
    "title": "Exploiter des mesures de température",
    "match": [
      "graphique",
      "temperature",
      "axe",
      "palier",
      "courbe"
    ],
    "context": [
      "fusion",
      "transformation",
      "glace",
      "temperature"
    ],
    "memo": "Sur un graphique, repère les grandeurs et leurs unités. Compare les valeurs aux instants demandés avant de conclure.",
    "guided": {
      "prompt": "On mesure une température de −4 °C à 0 min, 0 °C à 4 min, 0 °C à 8 min. Entre 4 et 8 min, comment évolue-t-elle ?",
      "choices": [
        "Elle reste constante",
        "Elle augmente de 4 °C",
        "Elle diminue de 4 °C"
      ],
      "answer": 0,
      "explanation": "Les deux températures sont égales : 0 °C."
    },
    "checks": [
      {
        "prompt": "À 0, 2 et 4 min, une eau est à 20, 25 et 30 °C. Quelle hausse entre 0 et 4 min ?",
        "choices": [
          "10 °C",
          "30 °C",
          "4 °C"
        ],
        "answer": 0,
        "explanation": "30 − 20 = 10 °C."
      },
      {
        "prompt": "Dans un graphique de température en fonction du temps, quelle grandeur placer en abscisse ?",
        "choices": [
          "Le temps",
          "La température",
          "La masse"
        ],
        "answer": 0,
        "explanation": "Le temps est la variable portée sur l'axe horizontal."
      },
      {
        "prompt": "Un mélange de glace et d'eau pure reste à 0 °C pendant la fusion à pression atmosphérique usuelle. Que montre ce palier ?",
        "choices": [
          "La température reste constante pendant le changement d'état",
          "La glace ne fond pas",
          "Le temps s'arrête"
        ],
        "answer": 0,
        "explanation": "Le palier correspond à une température constante malgré la fusion."
      }
    ]
  },
  {
    "id": "6-living",
    "levels": [
      "6"
    ],
    "chapter": "Le vivant : décrire",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Découvrir",
    "type": "Connaissances",
    "title": "Reconnaître les caractéristiques du vivant",
    "match": [
      "vivant",
      "cellule",
      "organisme",
      "croissance"
    ],
    "context": [
      "vivant",
      "cellule"
    ],
    "memo": "Les organismes vivants se développent et leurs populations se reproduisent. Tous les organismes sont constitués d'une ou plusieurs cellules.",
    "guided": {
      "prompt": "Quelle observation au microscope permet d'identifier une organisation cellulaire ?",
      "choices": [
        "Des unités délimitées répétées",
        "Une couleur uniforme seule",
        "Une grande taille"
      ],
      "answer": 0,
      "explanation": "Les cellules sont des unités structurales du vivant."
    },
    "checks": [
      {
        "prompt": "Quel exemple est un organisme vivant ?",
        "choices": [
          "Une levure",
          "Un grain de sel",
          "Un morceau de verre"
        ],
        "answer": 0,
        "explanation": "La levure est un organisme unicellulaire."
      },
      {
        "prompt": "Une graine viable semble immobile. Est-elle nécessairement non vivante ?",
        "choices": [
          "Non, elle peut être en dormance",
          "Oui, tout vivant se déplace",
          "Oui, elle ne contient aucune cellule"
        ],
        "answer": 0,
        "explanation": "Une graine viable peut reprendre son développement."
      },
      {
        "prompt": "Quel outil permet d'observer les cellules d'une feuille fine ?",
        "choices": [
          "Un microscope optique",
          "Une balance",
          "Un chronomètre"
        ],
        "answer": 0,
        "explanation": "Le microscope permet de grossir des structures trop petites pour l'œil."
      }
    ]
  },
  {
    "id": "6-matter",
    "levels": [
      "6"
    ],
    "chapter": "Cycle de la matière",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Consolider",
    "type": "Connaissances",
    "title": "Comprendre le rôle des décomposeurs",
    "match": [
      "decompose",
      "matiere organique",
      "mineral",
      "cycle"
    ],
    "context": [
      "cycle",
      "matiere",
      "sol"
    ],
    "memo": "Les décomposeurs participent à la transformation de la matière organique morte. Des éléments minéraux deviennent à nouveau disponibles pour les végétaux.",
    "guided": {
      "prompt": "Que deviennent progressivement les feuilles mortes dans un sol actif ?",
      "choices": [
        "Elles sont transformées notamment par des décomposeurs",
        "Elles se transforment toutes en plastique",
        "Elles disparaissent sans transformation"
      ],
      "answer": 0,
      "explanation": "Les organismes du sol transforment la matière organique."
    },
    "checks": [
      {
        "prompt": "Quel organisme participe à la décomposition du bois mort ?",
        "choices": [
          "Un champignon décomposeur",
          "Un caillou",
          "Une goutte d'eau seule"
        ],
        "answer": 0,
        "explanation": "Certains champignons dégradent le bois."
      },
      {
        "prompt": "Que peuvent absorber les racines d'une plante dans le sol ?",
        "choices": [
          "Eau et sels minéraux",
          "Des morceaux entiers de feuilles mortes",
          "La lumière"
        ],
        "answer": 0,
        "explanation": "Les racines absorbent l'eau et des ions minéraux."
      },
      {
        "prompt": "Quel ordre résume une partie du cycle de matière ?",
        "choices": [
          "Végétal → matière morte → décomposition → éléments minéraux",
          "Éléments minéraux → plastique → végétal",
          "Matière morte → disparition totale"
        ],
        "answer": 0,
        "explanation": "La matière est transformée et peut être réutilisée."
      }
    ]
  },
  {
    "id": "6-plants",
    "levels": [
      "6"
    ],
    "chapter": "Reproduction des plantes",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Consolider",
    "type": "Connaissances",
    "title": "Relier pollinisation, fécondation et graines",
    "match": [
      "pollin",
      "pollen",
      "graine",
      "ovule",
      "fruit"
    ],
    "context": [
      "reproduction",
      "plante",
      "fleur"
    ],
    "memo": "Chez de nombreuses plantes à fleurs, le pollen atteint le stigmate. Après fécondation, des ovules deviennent des graines et l'ovaire peut devenir un fruit.",
    "guided": {
      "prompt": "Quel élément est transporté lors de la pollinisation ?",
      "choices": [
        "Le pollen",
        "Les racines",
        "Le fruit mûr"
      ],
      "answer": 0,
      "explanation": "La pollinisation est le transfert du pollen vers le stigmate."
    },
    "checks": [
      {
        "prompt": "Après fécondation, que peut devenir un ovule ?",
        "choices": [
          "Une graine",
          "Une étamine",
          "Un pétale"
        ],
        "answer": 0,
        "explanation": "L'ovule fécondé se développe en graine."
      },
      {
        "prompt": "Quel animal peut transporter le pollen d'une fleur à l'autre ?",
        "choices": [
          "Une abeille",
          "Un poisson sous l'eau",
          "Un escargot de mer"
        ],
        "answer": 0,
        "explanation": "Les abeilles peuvent transporter du pollen."
      },
      {
        "prompt": "Quel ordre est correct ?",
        "choices": [
          "Pollinisation → fécondation → formation de graines",
          "Formation de graines → pollinisation → fécondation",
          "Fécondation → graines → pollinisation obligatoire"
        ],
        "answer": 0,
        "explanation": "La pollinisation précède généralement la fécondation."
      }
    ]
  },
  {
    "id": "6-human",
    "levels": [
      "6"
    ],
    "chapter": "Reproduction humaine",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Découvrir",
    "type": "Connaissances",
    "title": "Comprendre la puberté et la reproduction",
    "match": [
      "puberte",
      "spermatozoide",
      "ovule",
      "fecondation"
    ],
    "context": [
      "reproduction",
      "puberte"
    ],
    "memo": "La puberté correspond à des transformations du corps. La fécondation est la fusion d'un spermatozoïde et d'un ovule, formant une cellule-œuf.",
    "guided": {
      "prompt": "Comment appelle-t-on la période où le corps acquiert progressivement sa capacité à se reproduire ?",
      "choices": [
        "La puberté",
        "La digestion",
        "La germination"
      ],
      "answer": 0,
      "explanation": "La puberté est une période de maturation."
    },
    "checks": [
      {
        "prompt": "Quelle cellule reproductrice est produite dans les testicules ?",
        "choices": [
          "Le spermatozoïde",
          "L'ovule",
          "Le neurone"
        ],
        "answer": 0,
        "explanation": "Les testicules produisent les spermatozoïdes."
      },
      {
        "prompt": "Que forme la fusion d'un ovule et d'un spermatozoïde ?",
        "choices": [
          "Une cellule-œuf",
          "Un organe complet immédiatement",
          "Deux ovules"
        ],
        "answer": 0,
        "explanation": "La fécondation donne une cellule-œuf."
      },
      {
        "prompt": "Où l'embryon se développe-t-il normalement après son implantation ?",
        "choices": [
          "Dans l'utérus",
          "Dans l'estomac",
          "Dans les poumons"
        ],
        "answer": 0,
        "explanation": "L'utérus accueille le développement de l'embryon."
      }
    ]
  },
  {
    "id": "6-food",
    "levels": [
      "6"
    ],
    "chapter": "Alimentation humaine",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Découvrir",
    "type": "Connaissances",
    "title": "Comprendre les besoins alimentaires",
    "match": [
      "aliment",
      "besoin",
      "energie",
      "equilibre"
    ],
    "context": [
      "alimentation",
      "nutrition"
    ],
    "memo": "Les aliments apportent de la matière et de l'énergie. Une alimentation variée contribue à couvrir les différents besoins du corps.",
    "guided": {
      "prompt": "Quelle boisson permet de couvrir les besoins en eau sans apport de sucre ?",
      "choices": [
        "L'eau",
        "Un soda sucré",
        "Un sirop concentré"
      ],
      "answer": 0,
      "explanation": "L'eau hydrate sans apport de sucre."
    },
    "checks": [
      {
        "prompt": "Pourquoi les besoins énergétiques peuvent-ils varier ?",
        "choices": [
          "Ils dépendent notamment de l'activité physique et de la croissance",
          "Ils sont toujours identiques",
          "Ils dépendent seulement de la couleur des aliments"
        ],
        "answer": 0,
        "explanation": "Le corps adapte ses besoins à son activité et à son développement."
      },
      {
        "prompt": "Quel choix favorise la diversité des apports alimentaires ?",
        "choices": [
          "Varier les aliments au cours des repas",
          "Manger toujours un seul aliment",
          "Supprimer systématiquement toute matière grasse"
        ],
        "answer": 0,
        "explanation": "La variété aide à couvrir différents besoins."
      },
      {
        "prompt": "Quel rôle les protéines alimentaires peuvent-elles avoir ?",
        "choices": [
          "Fournir des constituants nécessaires à la croissance et au renouvellement",
          "Remplacer toute l'eau du corps",
          "Supprimer le besoin de respirer"
        ],
        "answer": 0,
        "explanation": "Les protéines fournissent notamment des acides aminés."
      }
    ]
  },
  {
    "id": "6-motion",
    "levels": [
      "6"
    ],
    "chapter": "Mouvement",
    "skill": "Mettre en lien",
    "difficulty": "Consolider",
    "type": "Connaissances",
    "title": "Décrire un mouvement et comparer des vitesses",
    "match": [
      "mouvement",
      "trajectoire",
      "vitesse",
      "referentiel"
    ],
    "context": [
      "mouvement",
      "vitesse"
    ],
    "memo": "Pour décrire un mouvement, précise par rapport à quoi il est observé. À durée égale, la plus grande distance correspond à la plus grande vitesse moyenne.",
    "guided": {
      "prompt": "Un élève assis dans un bus roulant est immobile par rapport à quoi ?",
      "choices": [
        "Son siège",
        "Un arbre au bord de la route",
        "La route"
      ],
      "answer": 0,
      "explanation": "Le mouvement dépend du référentiel."
    },
    "checks": [
      {
        "prompt": "Un objet suit une ligne droite. Comment qualifier sa trajectoire ?",
        "choices": [
          "Rectiligne",
          "Circulaire",
          "Aléatoire obligatoirement"
        ],
        "answer": 0,
        "explanation": "Une trajectoire rectiligne est une droite."
      },
      {
        "prompt": "Deux élèves courent 10 s. A parcourt 30 m, B 40 m. Qui a la vitesse moyenne la plus grande ?",
        "choices": [
          "B",
          "A",
          "Ils ont la même vitesse"
        ],
        "answer": 0,
        "explanation": "B parcourt plus de distance pendant la même durée."
      },
      {
        "prompt": "Une roue tourne autour de son axe fixe. Quelle trajectoire suit un point de sa jante par rapport à l'axe ?",
        "choices": [
          "Circulaire",
          "Rectiligne",
          "Immobile"
        ],
        "answer": 0,
        "explanation": "Le point de la jante décrit un cercle."
      }
    ]
  },
  {
    "id": "6-planet",
    "levels": [
      "6"
    ],
    "chapter": "La vie sur une planète",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Consolider",
    "type": "Connaissances",
    "title": "Identifier des conditions favorables à la vie",
    "match": [
      "planete",
      "eau liquide",
      "atmosphere",
      "habitabilite"
    ],
    "context": [
      "planete",
      "terre",
      "vie"
    ],
    "memo": "L'eau liquide, une source d'énergie et des conditions compatibles avec le vivant sont importantes pour la vie connue. Leur présence ne prouve pas l'existence de vie.",
    "guided": {
      "prompt": "Quelle condition est indispensable à toute vie connue sur Terre ?",
      "choices": [
        "La présence d'eau liquide accessible",
        "La présence d'arbres",
        "La présence d'oxygène pour toutes les espèces"
      ],
      "answer": 0,
      "explanation": "Toute vie terrestre connue dépend de l'eau liquide ; certains organismes vivent sans dioxygène."
    },
    "checks": [
      {
        "prompt": "La présence d'eau liquide sur une planète prouve-t-elle qu'elle est habitée ?",
        "choices": [
          "Non, c'est seulement un indice de conditions potentiellement favorables",
          "Oui, obligatoirement",
          "Non, car l'eau exclut la vie"
        ],
        "answer": 0,
        "explanation": "Une condition favorable ne constitue pas une preuve de vie."
      },
      {
        "prompt": "Quelle étoile fournit l'essentiel de l'énergie lumineuse reçue par la Terre ?",
        "choices": [
          "Le Soleil",
          "La Lune",
          "Mars"
        ],
        "answer": 0,
        "explanation": "Le Soleil émet le rayonnement reçu par la Terre."
      },
      {
        "prompt": "Pour étudier la possibilité d'eau liquide en surface, quelles données sont utiles ?",
        "choices": [
          "Température et pression",
          "Couleur seule",
          "Nombre de lettres du nom de la planète"
        ],
        "answer": 0,
        "explanation": "Les états de l'eau dépendent de la température et de la pression."
      }
    ]
  },
  {
    "id": "5-gas",
    "levels": [
      "5"
    ],
    "chapter": "Respiration, circulation et excrétion",
    "skill": "Interpréter et conclure",
    "difficulty": "Approfondir",
    "type": "Compétences",
    "title": "Interpréter les échanges respiratoires",
    "match": [
      "dioxygene",
      "dioxyde",
      "echange",
      "respiration",
      "conclu"
    ],
    "context": [
      "respiration",
      "circulation",
      "effort"
    ],
    "memo": "Compare les concentrations avant et après le passage au niveau de l'organe ; précise ce qui est prélevé ou rejeté.",
    "guided": {
      "prompt": "Sang entrant dans un muscle : 20 mL d'O₂ pour 100 mL de sang. Sang sortant : 15 mL. Que déduire ?",
      "choices": [
        "Le muscle prélève du dioxygène au sang",
        "Le muscle libère 5 mL de dioxygène dans le sang",
        "Le sang ne change pas"
      ],
      "answer": 0,
      "explanation": "La quantité de dioxygène diminue au passage dans le muscle."
    },
    "checks": [
      {
        "prompt": "Le sang contient davantage de CO₂ en sortant d'un muscle qu'en entrant. Quelle interprétation ?",
        "choices": [
          "Le muscle rejette du CO₂ dans le sang",
          "Le muscle consomme tout le CO₂",
          "Le muscle n'effectue aucun échange"
        ],
        "answer": 0,
        "explanation": "L'augmentation indique un rejet vers le sang."
      },
      {
        "prompt": "L'air expiré contient moins d'O₂ que l'air inspiré. Quelle déduction ?",
        "choices": [
          "Une partie de l'O₂ est prélevée lors de la respiration",
          "Tout l'O₂ a disparu",
          "L'O₂ est entièrement produit par les poumons"
        ],
        "answer": 0,
        "explanation": "Les données indiquent un prélèvement partiel."
      },
      {
        "prompt": "À l'effort, le prélèvement d'O₂ par minute d'un muscle augmente. Quel lien avec son activité ?",
        "choices": [
          "Son activité accrue est associée à un besoin plus important en O₂",
          "Il cesse de fonctionner",
          "Il fabrique nécessairement du dioxygène"
        ],
        "answer": 0,
        "explanation": "Les muscles actifs utilisent davantage de dioxygène."
      }
    ]
  },
  {
    "id": "5-kidney",
    "levels": [
      "5"
    ],
    "chapter": "Respiration, circulation et excrétion",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Consolider",
    "type": "Connaissances",
    "title": "Comprendre le rôle des reins",
    "match": [
      "rein",
      "uree",
      "urine",
      "excretion"
    ],
    "context": [
      "excretion",
      "circulation",
      "rein"
    ],
    "memo": "Les reins participent à l'élimination de déchets du sang, notamment l'urée, et à la régulation de l'eau et des sels minéraux.",
    "guided": {
      "prompt": "Quel organe produit l'urine ?",
      "choices": [
        "Les reins",
        "La vessie",
        "L'estomac"
      ],
      "answer": 0,
      "explanation": "Les reins produisent l'urine, la vessie la stocke."
    },
    "checks": [
      {
        "prompt": "Quel déchet azoté est notamment éliminé dans l'urine ?",
        "choices": [
          "L'urée",
          "Le dioxygène",
          "L'amidon intact"
        ],
        "answer": 0,
        "explanation": "L'urée est un déchet éliminé par les reins."
      },
      {
        "prompt": "Où l'urine est-elle stockée avant d'être évacuée ?",
        "choices": [
          "La vessie",
          "Les poumons",
          "Le cœur"
        ],
        "answer": 0,
        "explanation": "La vessie stocke l'urine."
      },
      {
        "prompt": "Quel trajet de l'urine est correct ?",
        "choices": [
          "Reins → uretères → vessie → urètre",
          "Vessie → reins → aorte",
          "Reins → estomac → intestin"
        ],
        "answer": 0,
        "explanation": "L'urine rejoint la vessie par les uretères."
      }
    ]
  },
  {
    "id": "5-microbes",
    "levels": [
      "5"
    ],
    "chapter": "Micro-organismes et conservation",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Consolider",
    "type": "Connaissances",
    "title": "Comprendre les micro-organismes et la conservation",
    "match": [
      "microorgan",
      "bacter",
      "yaourt",
      "ferment",
      "conserv"
    ],
    "context": [
      "micro",
      "conservation",
      "yaourt"
    ],
    "memo": "Certains micro-organismes sont utiles, d'autres altèrent les aliments ou causent des maladies. Le froid ralentit généralement leur multiplication sans tous les tuer.",
    "guided": {
      "prompt": "Quels micro-organismes permettent la fabrication du yaourt ?",
      "choices": [
        "Des bactéries lactiques",
        "Des virus grippaux",
        "Des vers de terre"
      ],
      "answer": 0,
      "explanation": "Les bactéries lactiques fermentent notamment le lactose."
    },
    "checks": [
      {
        "prompt": "Quel effet le réfrigérateur a-t-il généralement sur la multiplication microbienne ?",
        "choices": [
          "Il la ralentit",
          "Il stérilise tous les aliments",
          "Il l'accélère toujours"
        ],
        "answer": 0,
        "explanation": "Le froid ralentit la croissance de nombreux microbes."
      },
      {
        "prompt": "Pourquoi chauffer du lait lors d'une pasteurisation ?",
        "choices": [
          "Réduire le nombre de micro-organismes susceptibles de poser problème",
          "Transformer le lait en eau",
          "Créer des bactéries à partir de rien"
        ],
        "answer": 0,
        "explanation": "Le traitement thermique réduit la charge microbienne."
      },
      {
        "prompt": "Deux pots identiques sont conservés à 4 °C et à 25 °C. Quelle hypothèse est testable ?",
        "choices": [
          "À 25 °C, certains microbes se multiplient plus rapidement",
          "Les pots ont forcément une masse nulle",
          "La température est identique"
        ],
        "answer": 0,
        "explanation": "Le protocole permet de comparer l'effet de la température."
      }
    ]
  },
  {
    "id": "3-dna",
    "levels": [
      "3"
    ],
    "chapter": "Information génétique conservée",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Consolider",
    "type": "Connaissances",
    "title": "Relier ADN, chromosome et gène",
    "match": [
      "adn",
      "gene",
      "chromosome",
      "noyau",
      "caryotype"
    ],
    "context": [
      "information genetique",
      "genetique",
      "adn"
    ],
    "memo": "Un chromosome est constitué d'ADN associé à des protéines. Un gène est une portion d'ADN portant une information biologique.",
    "guided": {
      "prompt": "Dans une cellule humaine nucléée, où se situe l'essentiel de l'ADN ?",
      "choices": [
        "Dans le noyau",
        "Dans la membrane plasmique",
        "À l'extérieur de la cellule"
      ],
      "answer": 0,
      "explanation": "L'essentiel de l'ADN est nucléaire."
    },
    "checks": [
      {
        "prompt": "Comment définir un gène ?",
        "choices": [
          "Une portion d'ADN portant une information",
          "Une cellule complète",
          "Une paire de noyaux"
        ],
        "answer": 0,
        "explanation": "Un gène correspond à une séquence d'ADN."
      },
      {
        "prompt": "Un caryotype permet notamment d'observer quoi ?",
        "choices": [
          "Le nombre et l'organisation des chromosomes",
          "La séquence complète de tous les gènes",
          "Le débit sanguin"
        ],
        "answer": 0,
        "explanation": "Un caryotype classe les chromosomes observés."
      },
      {
        "prompt": "Une cellule humaine somatique typique possède 46 chromosomes. Combien de paires cela représente-t-il ?",
        "choices": [
          "23",
          "46",
          "92"
        ],
        "answer": 0,
        "explanation": "46 chromosomes forment 23 paires."
      }
    ]
  },
  {
    "id": "3-mitosis",
    "levels": [
      "3"
    ],
    "chapter": "Information génétique conservée",
    "skill": "Modéliser",
    "difficulty": "Approfondir",
    "type": "Compétences",
    "title": "Raisonner sur la conservation des chromosomes",
    "match": [
      "mitose",
      "division",
      "chromatide",
      "duplication",
      "conservation"
    ],
    "context": [
      "division",
      "information genetique",
      "mitose"
    ],
    "memo": "Avant une mitose, l'ADN est dupliqué. Les chromatides sœurs se séparent, ce qui conserve normalement le nombre de chromosomes dans les cellules filles.",
    "guided": {
      "prompt": "Une cellule à 4 chromosomes réalise une mitose normale. Combien de chromosomes dans chaque cellule fille ?",
      "choices": [
        "4",
        "2",
        "8"
      ],
      "answer": 0,
      "explanation": "La mitose conserve le nombre de chromosomes."
    },
    "checks": [
      {
        "prompt": "Quand les molécules d'ADN sont-elles dupliquées par rapport à la mitose ?",
        "choices": [
          "Avant la mitose, pendant la phase S",
          "Après la séparation des cellules uniquement",
          "Elles ne sont jamais dupliquées"
        ],
        "answer": 0,
        "explanation": "La réplication précède la mitose."
      },
      {
        "prompt": "Après duplication, une cellule à 4 chromosomes possède combien de chromatides ?",
        "choices": [
          "8",
          "4",
          "2"
        ],
        "answer": 0,
        "explanation": "Chaque chromosome dupliqué comporte deux chromatides."
      },
      {
        "prompt": "Quel résultat est attendu après une mitose normale d'une cellule diploïde ?",
        "choices": [
          "Deux cellules filles conservant normalement le même nombre de chromosomes",
          "Quatre gamètes haploïdes",
          "Une cellule sans ADN"
        ],
        "answer": 0,
        "explanation": "La mitose produit deux cellules filles en conservant la ploïdie."
      }
    ]
  },
  {
    "id": "3-abo",
    "levels": [
      "3"
    ],
    "chapter": "Diversité génétique",
    "skill": "Raisonner à partir d'un croisement",
    "difficulty": "Approfondir",
    "type": "Compétences",
    "title": "Résoudre un croisement pour le système ABO",
    "match": [
      "abo",
      "groupe sanguin",
      "codomin",
      "echiquier",
      "croisement"
    ],
    "context": [
      "genetique",
      "diversite",
      "abo",
      "groupe sanguin"
    ],
    "memo": "A et B sont codominants entre eux et dominants sur O. Un parent transmet un seul de ses deux allèles à son enfant.",
    "guided": {
      "prompt": "Un parent AO et un parent BO ont un enfant. Quels groupes sont possibles ?",
      "choices": [
        "A, B, AB et O",
        "AB seulement",
        "A et B seulement"
      ],
      "answer": 0,
      "explanation": "Les combinaisons sont AB, AO, BO et OO."
    },
    "checks": [
      {
        "prompt": "Un parent OO et un parent AB ont un enfant. Quels groupes sont possibles ?",
        "choices": [
          "A ou B",
          "O ou AB",
          "O uniquement"
        ],
        "answer": 0,
        "explanation": "Le parent OO transmet O, l'autre A ou B."
      },
      {
        "prompt": "Deux parents de génotype AO ont un enfant. Quelle probabilité théorique d'un groupe O ?",
        "choices": [
          "25 %",
          "50 %",
          "0 %"
        ],
        "answer": 0,
        "explanation": "AA, AO, OA, OO : une combinaison sur quatre donne OO."
      },
      {
        "prompt": "Un individu de groupe AB possède quel génotype ABO dans le modèle usuel ?",
        "choices": [
          "AB",
          "AO",
          "BO"
        ],
        "answer": 0,
        "explanation": "A et B s'expriment tous les deux."
      }
    ]
  },
  {
    "id": "3-evolution",
    "levels": [
      "3"
    ],
    "chapter": "Évolution et biodiversité",
    "skill": "Argumenter",
    "difficulty": "Consolider",
    "type": "Compétences",
    "title": "Expliquer une sélection naturelle",
    "match": [
      "selection naturelle",
      "evolution",
      "population",
      "avantage",
      "biodiversite"
    ],
    "context": [
      "evolution",
      "biodiversite",
      "selection"
    ],
    "memo": "La sélection naturelle peut modifier la fréquence de caractères héréditaires dans une population sur plusieurs générations, selon leur effet sur la survie et la reproduction.",
    "guided": {
      "prompt": "Dans un milieu sombre, des insectes foncés héréditairement sont moins prédatés et se reproduisent davantage. Quelle évolution est possible ?",
      "choices": [
        "La fréquence des insectes foncés augmente au fil des générations",
        "Tous les insectes deviennent foncés instantanément",
        "Les prédateurs fabriquent des allèles à volonté"
      ],
      "answer": 0,
      "explanation": "Les différences de reproduction peuvent modifier les fréquences."
    },
    "checks": [
      {
        "prompt": "Un caractère acquis par l'entraînement d'un individu est-il nécessairement transmis génétiquement ?",
        "choices": [
          "Non",
          "Oui, toujours",
          "Oui, seulement chez les adultes"
        ],
        "answer": 0,
        "explanation": "Un caractère acquis n'est pas nécessairement héréditaire."
      },
      {
        "prompt": "Une population bactérienne contient quelques bactéries résistantes avant traitement. Que peut favoriser l'antibiotique ?",
        "choices": [
          "La multiplication relative des résistantes survivantes",
          "L'apparition volontaire de résistance chez toutes",
          "La transformation des bactéries en virus"
        ],
        "answer": 0,
        "explanation": "Le traitement exerce une pression de sélection."
      },
      {
        "prompt": "À quelle échelle observe-t-on une modification de fréquence d'allèles ?",
        "choices": [
          "Dans une population au fil des générations",
          "Dans une cellule seule en quelques secondes",
          "Dans un objet inerte"
        ],
        "answer": 0,
        "explanation": "L'évolution génétique concerne les populations."
      }
    ]
  },
  {
    "id": "3-immunity",
    "levels": [
      "3"
    ],
    "chapter": "Immunité",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Consolider",
    "type": "Connaissances",
    "title": "Distinguer défenses immunitaires et vaccination",
    "match": [
      "immun",
      "anticorps",
      "vaccin",
      "lymphocyte",
      "phagocyt"
    ],
    "context": [
      "immunite",
      "micro",
      "vaccin"
    ],
    "memo": "La réponse immunitaire protège contre des agents infectieux. La vaccination prépare une mémoire immunitaire spécifique sans nécessiter de subir la maladie ciblée.",
    "guided": {
      "prompt": "Quel mécanisme permet à certaines cellules d'englober des microbes ?",
      "choices": [
        "La phagocytose",
        "La méiose",
        "La digestion dans l'estomac uniquement"
      ],
      "answer": 0,
      "explanation": "Les phagocytes peuvent englober des éléments étrangers."
    },
    "checks": [
      {
        "prompt": "Quel type de cellules peut se différencier en cellules sécrétant des anticorps ?",
        "choices": [
          "Les lymphocytes B",
          "Les globules rouges",
          "Les neurones"
        ],
        "answer": 0,
        "explanation": "Les lymphocytes B peuvent former des plasmocytes."
      },
      {
        "prompt": "Quel est l'objectif principal d'une vaccination ?",
        "choices": [
          "Préparer une réponse immunitaire spécifique",
          "Tuer tous les microbes du corps",
          "Remplacer le sang"
        ],
        "answer": 0,
        "explanation": "La vaccination induit une mémoire immunitaire."
      },
      {
        "prompt": "Pourquoi un antibiotique n'agit-il pas directement sur un virus ?",
        "choices": [
          "Il cible des structures ou fonctions bactériennes absentes des virus",
          "Les virus sont toujours plus gros",
          "Il est un vaccin"
        ],
        "answer": 0,
        "explanation": "Les antibiotiques antibactériens ne traitent pas directement les virus."
      }
    ]
  },
  {
    "id": "3-effort",
    "levels": [
      "3"
    ],
    "chapter": "Effort physique",
    "skill": "Interpréter et conclure",
    "difficulty": "Approfondir",
    "type": "Compétences",
    "title": "Analyser la réponse de l'organisme à l'effort",
    "match": [
      "frequence cardiaque",
      "debit",
      "effort",
      "frequence respiratoire"
    ],
    "context": [
      "effort",
      "muscle",
      "cardiaque"
    ],
    "memo": "Compare les mesures au repos et à l'effort. Relie les variations aux besoins des muscles ; une corrélation seule ne prouve pas tous les mécanismes.",
    "guided": {
      "prompt": "Fréquence cardiaque au repos : 70/min ; à l'effort : 140/min. Quel changement ?",
      "choices": [
        "Elle double",
        "Elle diminue de moitié",
        "Elle augmente de 7/min"
      ],
      "answer": 0,
      "explanation": "140 ÷ 70 = 2."
    },
    "checks": [
      {
        "prompt": "La fréquence respiratoire passe de 12/min à 24/min. Quelle conclusion ?",
        "choices": [
          "Elle double dans cette situation",
          "Le volume de chaque inspiration double forcément",
          "Elle reste identique"
        ],
        "answer": 0,
        "explanation": "Seule la fréquence est mesurée."
      },
      {
        "prompt": "Le débit cardiaque est de 5 L/min au repos et 15 L/min à l'effort. Quelle augmentation ?",
        "choices": [
          "10 L/min",
          "3 L/min",
          "20 L/min"
        ],
        "answer": 0,
        "explanation": "15 − 5 = 10 L/min."
      },
      {
        "prompt": "Quelle réponse relie les changements circulatoires aux besoins musculaires ?",
        "choices": [
          "Le débit sanguin accru contribue à apporter davantage de dioxygène et de nutriments aux muscles",
          "Les muscles n'ont plus besoin de dioxygène",
          "Le sang ne circule qu'au repos"
        ],
        "answer": 0,
        "explanation": "Le sang transporte des substances nécessaires au fonctionnement musculaire."
      }
    ]
  },
  {
    "id": "6-mv-definitions",
    "levels": [
      "6"
    ],
    "type": "Connaissances",
    "chapter": "Masse et volume",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Découvrir",
    "title": "Distinguer masse et volume",
    "match": [
      "definition",
      "masse",
      "volume",
      "grandeur"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "La masse indique la quantité de matière d'un objet, mesurée en g ou kg. Le volume est l'espace qu'il occupe, mesuré par exemple en L ou mL.",
    "guided": {
      "prompt": "Deux bouteilles occupent la même place mais l'une contient du sable et l'autre est vide. Quelle grandeur peut être différente ?",
      "choices": [
        "La masse",
        "Le volume extérieur des bouteilles identiques",
        "La longueur des bouteilles identiques"
      ],
      "answer": 0,
      "explanation": "La bouteille contenant du sable contient davantage de matière."
    },
    "checks": [
      {
        "format": "multi",
        "prompt": "Sélectionne les unités de masse.",
        "choices": [
          "g",
          "mL",
          "kg",
          "L"
        ],
        "answer": [
          0,
          2
        ],
        "explanation": "Le gramme et le kilogramme sont des unités de masse."
      },
      {
        "format": "multi",
        "prompt": "Sélectionne les unités de volume.",
        "choices": [
          "cL",
          "kg",
          "L",
          "g"
        ],
        "answer": [
          0,
          2
        ],
        "explanation": "Le centilitre et le litre sont des unités de volume."
      },
      {
        "prompt": "Une boule de pâte est aplatie sans perte de matière. Quelle affirmation est correcte ?",
        "choices": [
          "Sa masse reste identique",
          "Sa masse diminue forcément",
          "Sa masse double forcément"
        ],
        "answer": 0,
        "explanation": "La forme change, pas la quantité de matière."
      }
    ]
  },
  {
    "id": "6-mv-units",
    "levels": [
      "6"
    ],
    "type": "Connaissances",
    "chapter": "Masse et volume",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Découvrir",
    "title": "Associer grandeurs, unités et instruments",
    "match": [
      "instrument",
      "balance",
      "eprouvette",
      "unite",
      "grandeur"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "La balance mesure une masse ; l'éprouvette graduée mesure un volume de liquide. On choisit une unité adaptée à la grandeur et à son ordre de grandeur.",
    "guided": {
      "prompt": "Quel instrument utiliser pour mesurer 45 mL d'eau ?",
      "choices": [
        "Une éprouvette graduée adaptée",
        "Une balance seule",
        "Un thermomètre"
      ],
      "answer": 0,
      "explanation": "L'éprouvette permet de lire directement le volume."
    },
    "checks": [
      {
        "prompt": "Quel ensemble associe une grandeur à une unité correcte ?",
        "choices": [
          "Masse — g",
          "Volume — kg",
          "Masse — mL"
        ],
        "answer": 0,
        "explanation": "Le gramme mesure la masse."
      },
      {
        "prompt": "Quel instrument mesure directement la masse d'une bille ?",
        "choices": [
          "Une balance",
          "Une éprouvette graduée",
          "Un chronomètre"
        ],
        "answer": 0,
        "explanation": "La balance mesure une masse."
      },
      {
        "prompt": "Quel ordre de grandeur est plausible pour une bouteille d'eau de table ?",
        "choices": [
          "1 L",
          "1 mL",
          "1 000 L"
        ],
        "answer": 0,
        "explanation": "Une bouteille de table a souvent un volume voisin d'un litre."
      }
    ]
  },
  {
    "id": "6-mv-cylinder",
    "levels": [
      "6"
    ],
    "type": "Compétences",
    "chapter": "Masse et volume",
    "skill": "Utiliser les instruments de mesure",
    "difficulty": "Consolider",
    "title": "Lire le volume sur une éprouvette",
    "match": [
      "eprouvette",
      "graduation",
      "menisque",
      "lecture",
      "volume"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "Repère deux graduations numérotées puis compte les intervalles. Pour l'eau, lis la graduation au bas du ménisque, à hauteur des yeux.",
    "guided": {
      "format": "number",
      "prompt": "Lis le volume du liquide bleu au bas du ménisque.",
      "answer": 30,
      "unit": "mL",
      "explanation": "Le bas du ménisque correspond à 30 mL.",
      "visual": {
        "kind": "cylinder",
        "max": 50,
        "step": 2,
        "value": 30
      }
    },
    "checks": [
      {
        "format": "number",
        "prompt": "Lis le volume du liquide bleu. Attention à la valeur de chaque intervalle.",
        "answer": 36,
        "unit": "mL",
        "explanation": "Entre 30 et 40 mL, il y a cinq intervalles de 2 mL. Le niveau est à 36 mL.",
        "visual": {
          "kind": "cylinder",
          "max": 50,
          "step": 2,
          "value": 36
        }
      },
      {
        "format": "number",
        "prompt": "Lis le volume du liquide bleu.",
        "answer": 65,
        "unit": "mL",
        "explanation": "Entre deux graduations numérotées espacées de 25 mL, chaque intervalle vaut 5 mL. Le niveau est à 65 mL.",
        "visual": {
          "kind": "cylinder",
          "max": 100,
          "step": 5,
          "value": 65
        }
      },
      {
        "format": "number",
        "prompt": "Lis le volume du liquide bleu.",
        "answer": 18,
        "unit": "mL",
        "explanation": "Chaque intervalle vaut 1 mL et le bas du ménisque est à 18 mL.",
        "visual": {
          "kind": "cylinder",
          "max": 25,
          "step": 1,
          "value": 18
        }
      }
    ]
  },
  {
    "id": "6-mv-protocol",
    "levels": [
      "6"
    ],
    "type": "Compétences",
    "chapter": "Masse et volume",
    "skill": "Concevoir un protocole",
    "difficulty": "Consolider",
    "title": "Construire un protocole de mesure",
    "match": [
      "protocole",
      "concevoir",
      "tare",
      "etape",
      "mesur"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "Un protocole indique le matériel, les actions dans l'ordre et la grandeur à relever. La tare permet de mesurer directement la masse du contenu.",
    "guided": {
      "format": "sequence",
      "prompt": "Range les étapes pour mesurer la masse d'un liquide avec la tare.",
      "choices": [
        "Verser le liquide",
        "Poser le récipient vide sur la balance",
        "Lire la masse du liquide",
        "Tarer la balance"
      ],
      "answer": [
        1,
        3,
        0,
        2
      ],
      "explanation": "On pose le récipient vide, on tare, on verse puis on lit."
    },
    "checks": [
      {
        "format": "sequence",
        "prompt": "Range les étapes pour mesurer le volume d'une pierre par déplacement d'eau.",
        "choices": [
          "Immerger complètement la pierre",
          "Lire le volume final",
          "Verser de l'eau dans une éprouvette",
          "Calculer V final − V initial",
          "Lire le volume initial"
        ],
        "answer": [
          2,
          4,
          0,
          1,
          3
        ],
        "explanation": "Les volumes initial et final permettent de calculer le déplacement."
      },
      {
        "format": "multi",
        "prompt": "Quel matériel est utile pour mesurer directement la masse de 50 mL d'huile ?",
        "choices": [
          "Balance",
          "Éprouvette graduée",
          "Thermomètre",
          "Récipient pour peser l'huile"
        ],
        "answer": [
          0,
          1,
          3
        ],
        "explanation": "L'éprouvette mesure le volume, la balance et le récipient servent à mesurer la masse."
      },
      {
        "format": "sequence",
        "prompt": "Range les étapes pour comparer les masses de deux liquides à volumes identiques.",
        "choices": [
          "Comparer les masses relevées",
          "Prélever le même volume de chaque liquide",
          "Mesurer séparément la masse de chaque liquide sans celle des récipients"
        ],
        "answer": [
          1,
          2,
          0
        ],
        "explanation": "Il faut contrôler le volume avant de comparer les masses."
      }
    ]
  },
  {
    "id": "6-mv-table",
    "levels": [
      "6"
    ],
    "type": "Compétences",
    "chapter": "Masse et volume",
    "skill": "Rechercher des informations",
    "difficulty": "Consolider",
    "title": "Prélever les données utiles dans un tableau",
    "match": [
      "tableau",
      "relev",
      "information",
      "selection",
      "lire"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "Identifie d'abord la question. Dans le tableau, repère la bonne ligne et la bonne colonne et conserve les unités.",
    "guided": {
      "format": "number",
      "prompt": "Quelle masse possède 100 mL du liquide B ?",
      "answer": 110,
      "unit": "g",
      "explanation": "On lit à l'intersection de la ligne B et de la colonne Masse.",
      "visual": {
        "kind": "table",
        "caption": "Mesures",
        "rows": [
          [
            "Liquide",
            "Volume (mL)",
            "Masse (g)"
          ],
          [
            "A",
            100,
            80
          ],
          [
            "B",
            100,
            110
          ]
        ]
      }
    },
    "checks": [
      {
        "format": "number",
        "prompt": "Quel est le volume du liquide C ?",
        "answer": 75,
        "unit": "mL",
        "explanation": "La ligne C indique 75 mL.",
        "visual": {
          "kind": "table",
          "caption": "Échantillons",
          "rows": [
            [
              "Liquide",
              "Masse (g)",
              "Volume (mL)"
            ],
            [
              "A",
              40,
              50
            ],
            [
              "B",
              90,
              100
            ],
            [
              "C",
              60,
              75
            ]
          ]
        }
      },
      {
        "format": "multi",
        "prompt": "Quelles deux mesures permettent de comparer directement A et B pour un même volume ?",
        "choices": [
          "Masse de A : 40 g",
          "Masse de B : 55 g",
          "Masse de C : 30 g",
          "Couleur de A"
        ],
        "answer": [
          0,
          1
        ],
        "explanation": "A et B ont le même volume : on compare leurs masses.",
        "visual": {
          "kind": "table",
          "caption": "Mesures",
          "rows": [
            [
              "Liquide",
              "Volume (mL)",
              "Masse (g)"
            ],
            [
              "A",
              50,
              40
            ],
            [
              "B",
              50,
              55
            ],
            [
              "C",
              30,
              30
            ]
          ]
        }
      },
      {
        "format": "number",
        "prompt": "Quelle masse correspond à 200 mL du liquide X ?",
        "answer": 180,
        "unit": "g",
        "explanation": "La colonne 200 mL donne 180 g.",
        "visual": {
          "kind": "table",
          "caption": "Liquide X",
          "rows": [
            [
              "Volume (mL)",
              50,
              100,
              200
            ],
            [
              "Masse (g)",
              45,
              90,
              180
            ]
          ]
        }
      }
    ]
  },
  {
    "id": "6-mv-hypothesis",
    "levels": [
      "6"
    ],
    "type": "Compétences",
    "chapter": "Masse et volume",
    "skill": "Formuler une hypothèse",
    "difficulty": "Consolider",
    "title": "Formuler une hypothèse sur les liquides",
    "match": [
      "hypothese",
      "suppos",
      "testable"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "Une hypothèse propose une réponse possible à un problème et doit pouvoir être vérifiée par une mesure ou une observation.",
    "guided": {
      "prompt": "On se demande si l'huile est moins dense que l'eau. Quelle hypothèse est testable ?",
      "choices": [
        "À volume égal, l'huile a une masse inférieure à celle de l'eau.",
        "Je prends une balance.",
        "L'huile est jaune."
      ],
      "answer": 0,
      "explanation": "On peut mesurer les masses de volumes identiques."
    },
    "checks": [
      {
        "prompt": "On cherche l'effet de la quantité d'eau sur sa masse. Quelle hypothèse convient ?",
        "choices": [
          "Si le volume d'eau double, sa masse double.",
          "Je verse de l'eau.",
          "L'eau est transparente."
        ],
        "answer": 0,
        "explanation": "L'hypothèse propose une relation vérifiable."
      },
      {
        "prompt": "On se demande si deux liquides forment des couches. Quelle hypothèse est adaptée ?",
        "choices": [
          "Les deux liquides ne se mélangent pas et forment deux couches.",
          "La balance affiche 50 g.",
          "Je nettoie le bécher."
        ],
        "answer": 0,
        "explanation": "On peut mélanger les liquides et observer."
      },
      {
        "prompt": "On veut vérifier si la forme du récipient change la masse d'une même quantité d'eau. Quelle hypothèse est testable ?",
        "choices": [
          "La masse de l'eau reste la même lorsqu'on la transvase sans perte.",
          "Je choisis un verre bleu.",
          "L'eau est un liquide."
        ],
        "answer": 0,
        "explanation": "On peut peser l'eau avant et après le transfert."
      }
    ]
  },
  {
    "id": "6-mv-convert-calc",
    "levels": [
      "6"
    ],
    "type": "Connaissances et compétences",
    "chapter": "Masse et volume",
    "skill": "Mettre en lien",
    "difficulty": "Consolider",
    "title": "Calculer et convertir sans choix de réponse",
    "match": [
      "convert",
      "conversion",
      "unite",
      "calcul"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "Pour convertir, utilise les relations 1 kg = 1 000 g, 1 L = 100 cL = 1 000 mL. Écris ton calcul avant de saisir le résultat.",
    "guided": {
      "format": "number",
      "prompt": "Convertis 0,65 kg en grammes.",
      "answer": 650,
      "unit": "g",
      "explanation": "0,65 × 1 000 = 650 g."
    },
    "checks": [
      {
        "format": "number",
        "prompt": "Convertis 1,25 L en millilitres.",
        "answer": 1250,
        "unit": "mL",
        "explanation": "1,25 × 1 000 = 1 250 mL."
      },
      {
        "format": "number",
        "prompt": "Convertis 360 g en kilogrammes.",
        "answer": 0.36,
        "unit": "kg",
        "explanation": "360 ÷ 1 000 = 0,36 kg."
      },
      {
        "format": "number",
        "prompt": "Convertis 48 cL en millilitres.",
        "answer": 480,
        "unit": "mL",
        "explanation": "48 × 10 = 480 mL."
      }
    ]
  },
  {
    "id": "6-mv-proportion-table",
    "levels": [
      "6"
    ],
    "type": "Connaissances et compétences",
    "chapter": "Masse et volume",
    "skill": "Mettre en lien",
    "difficulty": "Approfondir",
    "title": "Compléter un tableau de proportionnalité",
    "match": [
      "proportion",
      "tableau",
      "calcul",
      "multipl"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "Pour le même liquide, les masses et les volumes sont proportionnels. Identifie un facteur 2, 3 ou 4 entre les volumes ou les masses.",
    "guided": {
      "format": "number",
      "prompt": "Calcule la masse manquante.",
      "answer": 160,
      "unit": "g",
      "explanation": "200 mL = 4 × 50 mL ; 40 × 4 = 160 g.",
      "visual": {
        "kind": "table",
        "caption": "Même liquide",
        "rows": [
          [
            "Volume (mL)",
            50,
            200
          ],
          [
            "Masse (g)",
            40,
            "?"
          ]
        ]
      }
    },
    "checks": [
      {
        "format": "number",
        "prompt": "Calcule la masse manquante.",
        "answer": 270,
        "unit": "g",
        "explanation": "300 = 3 × 100 ; 90 × 3 = 270 g.",
        "visual": {
          "kind": "table",
          "caption": "Même huile",
          "rows": [
            [
              "Volume (mL)",
              100,
              300
            ],
            [
              "Masse (g)",
              90,
              "?"
            ]
          ]
        }
      },
      {
        "format": "number",
        "prompt": "Calcule le volume manquant.",
        "answer": 75,
        "unit": "mL",
        "explanation": "La masse triple : 25 × 3 = 75 mL.",
        "visual": {
          "kind": "table",
          "caption": "Même liquide",
          "rows": [
            [
              "Volume (mL)",
              25,
              "?"
            ],
            [
              "Masse (g)",
              30,
              90
            ]
          ]
        }
      },
      {
        "format": "number",
        "prompt": "Calcule la masse du liquide pour 100 mL.",
        "answer": 80,
        "unit": "g",
        "explanation": "Le volume est divisé par 2, donc 160 ÷ 2 = 80 g.",
        "visual": {
          "kind": "table",
          "caption": "Même liquide",
          "rows": [
            [
              "Volume (mL)",
              200,
              100
            ],
            [
              "Masse (g)",
              160,
              "?"
            ]
          ]
        }
      }
    ]
  },
  {
    "id": "6-mv-net-mass",
    "levels": [
      "6"
    ],
    "type": "Connaissances et compétences",
    "chapter": "Masse et volume",
    "skill": "Interpréter et conclure",
    "difficulty": "Consolider",
    "title": "Calculer la masse du contenu d'un récipient",
    "match": [
      "tare",
      "masse du liquide",
      "difference",
      "soustra",
      "masse du contenu"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "La balance peut afficher la masse du récipient et de son contenu. Sans tare, soustrais la masse du récipient vide à la masse totale.",
    "guided": {
      "format": "number",
      "prompt": "Un bécher vide a une masse de 35 g ; avec le liquide, il a une masse de 115 g. Quelle est la masse du liquide ?",
      "answer": 80,
      "unit": "g",
      "explanation": "115 − 35 = 80 g."
    },
    "checks": [
      {
        "format": "number",
        "prompt": "Un flacon vide a une masse de 60 g ; rempli, il a une masse de 205 g. Calcule la masse du liquide.",
        "answer": 145,
        "unit": "g",
        "explanation": "205 − 60 = 145 g."
      },
      {
        "format": "number",
        "prompt": "La coupelle vide a une masse de 12 g ; avec du sable, la balance affiche 49 g. Calcule la masse du sable.",
        "answer": 37,
        "unit": "g",
        "explanation": "49 − 12 = 37 g."
      },
      {
        "format": "number",
        "prompt": "Une balance a été tarée avec le bécher vide. Elle affiche ensuite 82 g avec le liquide. Quelle est la masse du liquide ?",
        "answer": 82,
        "unit": "g",
        "explanation": "La tare a déjà soustrait la masse du bécher."
      }
    ]
  },
  {
    "id": "6-mv-displacement",
    "levels": [
      "6"
    ],
    "type": "Connaissances et compétences",
    "chapter": "Masse et volume",
    "skill": "Utiliser les instruments de mesure",
    "difficulty": "Approfondir",
    "title": "Calculer le volume d'un solide immergé",
    "match": [
      "deplacement",
      "immersion",
      "volume du solide",
      "volume initial",
      "volume final"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "Si un solide est complètement immergé sans absorber d'eau et sans débordement, son volume correspond à la différence entre le volume final et le volume initial.",
    "guided": {
      "format": "number",
      "prompt": "L'eau est à 40 mL avant immersion et à 55 mL après immersion. Quel est le volume du solide ?",
      "answer": 15,
      "unit": "mL",
      "explanation": "55 − 40 = 15 mL."
    },
    "checks": [
      {
        "format": "number",
        "prompt": "Avant : 32 mL ; après : 48 mL. Calcule le volume du solide.",
        "answer": 16,
        "unit": "mL",
        "explanation": "48 − 32 = 16 mL.",
        "visual": {
          "kind": "cylinder",
          "max": 50,
          "step": 2,
          "value": 48
        }
      },
      {
        "format": "number",
        "prompt": "Une éprouvette contient initialement 50 mL d'eau. On immerge une pierre de 25 mL. Quel volume total lira-t-on ?",
        "answer": 75,
        "unit": "mL",
        "explanation": "50 + 25 = 75 mL."
      },
      {
        "format": "number",
        "prompt": "Le volume final est de 90 mL et le solide occupe 30 mL. Quel était le volume initial ?",
        "answer": 60,
        "unit": "mL",
        "explanation": "90 − 30 = 60 mL."
      }
    ]
  },
  {
    "id": "6-mv-oil-reason",
    "levels": [
      "6"
    ],
    "type": "Connaissances et compétences",
    "chapter": "Masse et volume",
    "skill": "Rédiger un texte explicatif",
    "difficulty": "Approfondir",
    "title": "Construire un raisonnement sur une marée noire",
    "match": [
      "maree noire",
      "petrole",
      "flott",
      "superpos",
      "raisonn",
      "texte explicatif",
      "justif",
      "conclu",
      "argument"
    ],
    "context": [
      "masse",
      "volume",
      "maree noire"
    ],
    "memo": "Pour expliquer la superposition de deux liquides non miscibles, compare leurs masses pour un même volume, puis relie cette comparaison à la position des couches.",
    "guided": {
      "format": "sequence",
      "prompt": "Organise ce raisonnement du constat à la conclusion.",
      "choices": [
        "Donc le pétrole se place au-dessus de l'eau.",
        "Pour 100 mL, le pétrole a une masse de 85 g et l'eau de 100 g.",
        "Les liquides ne sont pas miscibles et le pétrole a la plus faible masse à volume égal."
      ],
      "answer": [
        1,
        2,
        0
      ],
      "explanation": "D'abord les données, puis leur interprétation, enfin la conclusion."
    },
    "checks": [
      {
        "format": "multi",
        "prompt": "Deux liquides non miscibles forment des couches. Sélectionne les deux affirmations qui justifient que A est au-dessus de B.",
        "choices": [
          "À volume égal, A a une masse de 40 g et B de 55 g.",
          "A a une masse plus faible que B à volume égal.",
          "A est plus dense que B.",
          "La couleur de B explique la superposition."
        ],
        "answer": [
          0,
          1
        ],
        "explanation": "À volume égal, la plus faible masse indique le liquide le moins dense.",
        "visual": {
          "kind": "table",
          "caption": "Mesures",
          "rows": [
            [
              "Liquide",
              "Volume (mL)",
              "Masse (g)"
            ],
            [
              "A",
              50,
              40
            ],
            [
              "B",
              50,
              55
            ]
          ]
        }
      },
      {
        "format": "sequence",
        "prompt": "Construis une justification : 100 mL d'huile pèsent 90 g ; 100 mL d'eau pèsent 100 g ; elles sont non miscibles.",
        "choices": [
          "Donc l'huile forme la couche supérieure.",
          "L'huile a une masse plus faible à volume égal.",
          "Je compare 90 g et 100 g pour des volumes de 100 mL."
        ],
        "answer": [
          2,
          1,
          0
        ],
        "explanation": "Le raisonnement part des données, établit la comparaison puis conclut."
      },
      {
        "prompt": "Un élève affirme : « A flotte car sa masse est plus faible. » A : 20 mL et 30 g ; B : 100 mL et 90 g. Quelle correction faut-il apporter ?",
        "choices": [
          "Il faut comparer les masses pour des volumes égaux avant de conclure.",
          "La masse totale suffit toujours.",
          "A flotte nécessairement car 30 est inférieur à 90."
        ],
        "answer": 0,
        "explanation": "Les volumes diffèrent : la comparaison directe des masses ne permet pas de déduire la superposition."
      }
    ]
  },
  {
    "id": "6-mt-miscible",
    "levels": [
      "6"
    ],
    "type": "Connaissances",
    "chapter": "Mélanges et transformations",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Découvrir",
    "title": "Distinguer mélanges homogènes et hétérogènes",
    "match": [
      "homogene",
      "heterogene",
      "miscib",
      "melange"
    ],
    "context": [
      "melange",
      "transformation",
      "fusion",
      "solidification",
      "dissolution",
      "billy",
      "glace"
    ],
    "memo": "Un mélange est homogène à l'œil nu si l'on ne distingue pas ses constituants. Deux liquides miscibles se mélangent en une seule phase.",
    "guided": {
      "prompt": "Après agitation, l'eau et le sirop forment un liquide d'aspect uniforme. Comment qualifier ce mélange ?",
      "choices": [
        "Homogène",
        "Hétérogène",
        "Corps pur"
      ],
      "answer": 0,
      "explanation": "On ne distingue pas ses constituants à l'œil nu."
    },
    "checks": [
      {
        "prompt": "De l'eau et de l'huile forment deux couches après repos. Comment qualifier ces liquides ?",
        "choices": [
          "Non miscibles",
          "Miscibles",
          "Solubles l'un dans l'autre en toutes proportions"
        ],
        "answer": 0,
        "explanation": "Deux couches persistent après repos."
      },
      {
        "format": "multi",
        "prompt": "Sélectionne les mélanges homogènes à l'œil nu.",
        "choices": [
          "Eau salée limpide",
          "Eau et sable",
          "Eau sucrée limpide",
          "Eau et huile au repos"
        ],
        "answer": [
          0,
          2
        ],
        "explanation": "L'eau salée et l'eau sucrée limpides présentent une seule phase visible."
      },
      {
        "prompt": "Une eau boueuse laisse voir des particules. Comment qualifier ce mélange ?",
        "choices": [
          "Hétérogène",
          "Homogène",
          "Corps pur"
        ],
        "answer": 0,
        "explanation": "Plusieurs constituants sont visibles."
      }
    ]
  },
  {
    "id": "6-mt-soluble",
    "levels": [
      "6"
    ],
    "type": "Connaissances",
    "chapter": "Mélanges et transformations",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Consolider",
    "title": "Comprendre dissolution et saturation",
    "match": [
      "soluble",
      "insoluble",
      "dissol",
      "solvant",
      "solut",
      "satur"
    ],
    "context": [
      "melange",
      "transformation",
      "fusion",
      "solidification",
      "dissolution",
      "billy",
      "glace"
    ],
    "memo": "Un soluté se dissout dans un solvant. À une température donnée, une quantité maximale peut se dissoudre ; au-delà, du solide reste visible.",
    "guided": {
      "prompt": "On dissout du sucre dans l'eau. Quel est le solvant ?",
      "choices": [
        "L'eau",
        "Le sucre",
        "L'air"
      ],
      "answer": 0,
      "explanation": "Le solvant est le liquide dans lequel se dissout le soluté."
    },
    "checks": [
      {
        "prompt": "On ajoute du sel jusqu'à ce qu'il reste des grains malgré une agitation prolongée. Que peut-on en déduire à cette température ?",
        "choices": [
          "La solution a atteint sa limite de dissolution",
          "Le sel a fondu",
          "L'eau s'est solidifiée"
        ],
        "answer": 0,
        "explanation": "Du solide persiste lorsque la solution est saturée."
      },
      {
        "prompt": "Après dissolution de 5 g de sucre, le liquide est limpide. Où est le sucre ?",
        "choices": [
          "Il est toujours présent dans la solution",
          "Il a disparu de la matière",
          "Il est devenu de l'eau"
        ],
        "answer": 0,
        "explanation": "La dissolution ne fait pas disparaître le soluté."
      },
      {
        "prompt": "Le sable ne se dissout pas dans l'eau dans les conditions de l'expérience. Comment le qualifier ?",
        "choices": [
          "Insoluble dans l'eau dans ces conditions",
          "Miscible à l'eau",
          "Solvant de l'eau"
        ],
        "answer": 0,
        "explanation": "Les grains demeurent solides."
      }
    ]
  },
  {
    "id": "6-mt-physical",
    "levels": [
      "6"
    ],
    "type": "Connaissances",
    "chapter": "Mélanges et transformations",
    "skill": "Maîtriser les connaissances",
    "difficulty": "Consolider",
    "title": "Distinguer transformation physique et chimique",
    "match": [
      "physique",
      "chimique",
      "transformation",
      "nouvelle substance"
    ],
    "context": [
      "melange",
      "transformation",
      "fusion",
      "solidification",
      "dissolution",
      "billy",
      "glace"
    ],
    "memo": "Une transformation physique ne crée pas de nouvelle substance. Une transformation chimique transforme des substances en d'autres substances.",
    "guided": {
      "prompt": "Un glaçon fond. Quelle transformation observe-t-on ?",
      "choices": [
        "Physique",
        "Chimique",
        "Aucune transformation de l'état"
      ],
      "answer": 0,
      "explanation": "L'eau reste la même substance."
    },
    "checks": [
      {
        "prompt": "Du fer se transforme progressivement en rouille en présence d'eau et de dioxygène. Quelle transformation ?",
        "choices": [
          "Chimique",
          "Fusion",
          "Dissolution sans nouvelle substance"
        ],
        "answer": 0,
        "explanation": "La rouille correspond à de nouvelles substances."
      },
      {
        "prompt": "De l'eau liquide s'évapore. Quelle affirmation est correcte ?",
        "choices": [
          "L'eau reste de l'eau, sous forme gazeuse",
          "L'eau devient du dioxygène",
          "L'eau cesse d'exister"
        ],
        "answer": 0,
        "explanation": "Un changement d'état conserve la nature de la substance."
      },
      {
        "prompt": "Une expérience établit que du dioxyde de carbone est formé à partir de vinaigre et de bicarbonate. Quel type de transformation ?",
        "choices": [
          "Chimique",
          "Solidification",
          "Simple filtration"
        ],
        "answer": 0,
        "explanation": "Un nouveau produit est formé."
      }
    ]
  },
  {
    "id": "6-mt-graph-read",
    "levels": [
      "6"
    ],
    "type": "Compétences",
    "chapter": "Mélanges et transformations",
    "skill": "Lire et interpréter un graphique",
    "difficulty": "Consolider",
    "title": "Lire des températures sur un graphique",
    "match": [
      "graphique",
      "courbe",
      "temperature",
      "axe",
      "lecture",
      "palier"
    ],
    "context": [
      "melange",
      "transformation",
      "fusion",
      "solidification",
      "dissolution",
      "billy",
      "glace"
    ],
    "memo": "Repère le temps sur l'axe horizontal. Rejoins la courbe puis lis la température sur l'axe vertical. Indique toujours l'unité.",
    "guided": {
      "format": "number",
      "prompt": "Quelle température est mesurée à 2 minutes ?",
      "answer": -4,
      "unit": "°C",
      "explanation": "À 2 min, le point de la courbe se situe à −4 °C.",
      "visual": {
        "kind": "graph",
        "points": [
          [
            0,
            -8
          ],
          [
            2,
            -4
          ],
          [
            4,
            0
          ],
          [
            6,
            0
          ],
          [
            8,
            0
          ],
          [
            10,
            4
          ],
          [
            12,
            8
          ]
        ],
        "ymin": -8,
        "ymax": 8,
        "ystep": 2,
        "xmin": 0,
        "xmax": 12,
        "xstep": 2,
        "caption": "Chauffage d'un échantillon de glace pure"
      }
    },
    "checks": [
      {
        "format": "number",
        "prompt": "Quelle est la température à 10 minutes ?",
        "answer": 4,
        "unit": "°C",
        "explanation": "À 10 min, la température est de 4 °C.",
        "visual": {
          "kind": "graph",
          "points": [
            [
              0,
              -8
            ],
            [
              2,
              -4
            ],
            [
              4,
              0
            ],
            [
              6,
              0
            ],
            [
              8,
              0
            ],
            [
              10,
              4
            ],
            [
              12,
              8
            ]
          ],
          "ymin": -8,
          "ymax": 8,
          "ystep": 2,
          "xmin": 0,
          "xmax": 12,
          "xstep": 2,
          "caption": "Chauffage d'un échantillon de glace pure"
        }
      },
      {
        "format": "number",
        "prompt": "Quelle température est mesurée à 4 minutes ?",
        "answer": 4,
        "unit": "°C",
        "explanation": "Le point de la courbe à 4 min indique 4 °C.",
        "visual": {
          "kind": "graph",
          "points": [
            [
              0,
              12
            ],
            [
              2,
              8
            ],
            [
              4,
              4
            ],
            [
              6,
              0
            ],
            [
              8,
              0
            ],
            [
              10,
              0
            ],
            [
              12,
              -4
            ]
          ],
          "ymin": -4,
          "ymax": 12,
          "ystep": 2,
          "xmin": 0,
          "xmax": 12,
          "xstep": 2,
          "caption": "Refroidissement d'un échantillon d'eau pure"
        }
      },
      {
        "format": "number",
        "prompt": "De combien la température augmente-t-elle entre 2 et 8 minutes ?",
        "answer": 12,
        "unit": "°C",
        "explanation": "32 − 20 = 12 °C.",
        "visual": {
          "kind": "graph",
          "points": [
            [
              0,
              16
            ],
            [
              2,
              20
            ],
            [
              4,
              24
            ],
            [
              6,
              28
            ],
            [
              8,
              32
            ]
          ],
          "ymin": 16,
          "ymax": 32,
          "ystep": 4,
          "xmin": 0,
          "xmax": 8,
          "xstep": 2,
          "caption": "Chauffage d'un liquide"
        }
      }
    ]
  },
  {
    "id": "6-mt-thermometer",
    "levels": [
      "6"
    ],
    "type": "Compétences",
    "chapter": "Mélanges et transformations",
    "skill": "Utiliser les instruments de mesure",
    "difficulty": "Découvrir",
    "title": "Mesurer une température correctement",
    "match": [
      "thermometre",
      "temperature",
      "instrument",
      "mesur"
    ],
    "context": [
      "melange",
      "transformation",
      "fusion",
      "solidification",
      "dissolution",
      "billy",
      "glace"
    ],
    "memo": "Un thermomètre doit mesurer la température de l'échantillon et non celle du récipient. Attends que l'indication se stabilise et relève la valeur avec son unité.",
    "guided": {
      "format": "multi",
      "prompt": "Sélectionne deux bonnes pratiques avec une sonde lors du chauffage de l'eau.",
      "choices": [
        "Plonger l'extrémité sensible dans l'eau",
        "Attendre la stabilisation",
        "Plaquer la sonde contre la plaque chauffante",
        "Lire une masse en grammes"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "La sonde doit mesurer le liquide et donner une valeur stable."
    },
    "checks": [
      {
        "prompt": "Quel instrument mesure la température de la glace ?",
        "choices": [
          "Un thermomètre",
          "Une balance",
          "Une éprouvette seule"
        ],
        "answer": 0,
        "explanation": "Le thermomètre mesure la température."
      },
      {
        "prompt": "L'appareil indique −3,5 °C. Que doit-on noter ?",
        "choices": [
          "−3,5 °C",
          "3,5 g",
          "−35 °C"
        ],
        "answer": 0,
        "explanation": "Il faut conserver le signe, la valeur et l'unité."
      },
      {
        "format": "sequence",
        "prompt": "Ordonne les étapes d'une mesure de température d'un liquide.",
        "choices": [
          "Noter la température et son unité",
          "Placer la sonde dans le liquide sans toucher le fond",
          "Attendre que la valeur se stabilise"
        ],
        "answer": [
          1,
          2,
          0
        ],
        "explanation": "Positionner, attendre puis relever."
      }
    ]
  },
  {
    "id": "6-mt-hypothesis",
    "levels": [
      "6"
    ],
    "type": "Compétences",
    "chapter": "Mélanges et transformations",
    "skill": "Formuler une hypothèse",
    "difficulty": "Consolider",
    "title": "Proposer une hypothèse testable sur la fusion",
    "match": [
      "hypothese",
      "suppos",
      "testable",
      "fusion",
      "billy"
    ],
    "context": [
      "melange",
      "transformation",
      "fusion",
      "solidification",
      "dissolution",
      "billy",
      "glace"
    ],
    "memo": "Une hypothèse est une réponse possible à un problème scientifique. Elle doit pouvoir être vérifiée par une mesure ou une observation.",
    "guided": {
      "prompt": "On étudie l'influence de la température ambiante sur la fusion d'un glaçon. Quelle hypothèse convient ?",
      "choices": [
        "Le glaçon fond plus rapidement dans un environnement plus chaud.",
        "Je prends deux béchers.",
        "La glace est un solide."
      ],
      "answer": 0,
      "explanation": "Cette proposition peut être vérifiée en comparant des durées de fusion."
    },
    "checks": [
      {
        "prompt": "On cherche si la masse change lors de la fusion dans un récipient fermé. Quelle hypothèse est testable ?",
        "choices": [
          "La masse reste identique avant et après fusion.",
          "Je branche la balance.",
          "Le glaçon est froid."
        ],
        "answer": 0,
        "explanation": "On peut peser le système avant et après."
      },
      {
        "prompt": "On cherche si l'agitation change la vitesse de dissolution du sucre. Quelle hypothèse répond au problème ?",
        "choices": [
          "Le sucre se dissout plus rapidement lorsque l'eau est agitée.",
          "Le sucre est blanc.",
          "Je mesure la température de l'air."
        ],
        "answer": 0,
        "explanation": "On peut comparer les durées de dissolution."
      },
      {
        "prompt": "On étudie si le sel se dissout dans l'huile. Quelle hypothèse est testable ?",
        "choices": [
          "Le sel reste solide dans l'huile après agitation.",
          "L'huile est dans un verre.",
          "Je nettoie le matériel."
        ],
        "answer": 0,
        "explanation": "Une observation après agitation permet de tester cette proposition."
      }
    ]
  },
  {
    "id": "6-mt-protocol",
    "levels": [
      "6"
    ],
    "type": "Compétences",
    "chapter": "Mélanges et transformations",
    "skill": "Concevoir un protocole",
    "difficulty": "Consolider",
    "title": "Préparer une expérience comparative",
    "match": [
      "protocole",
      "concevoir",
      "temoin",
      "variable",
      "experience",
      "billy"
    ],
    "context": [
      "melange",
      "transformation",
      "fusion",
      "solidification",
      "dissolution",
      "billy",
      "glace"
    ],
    "memo": "Pour tester l'effet d'un facteur, on modifie uniquement ce facteur et on mesure la même grandeur dans les deux situations.",
    "guided": {
      "format": "multi",
      "prompt": "On compare la vitesse de fusion à deux températures ambiantes. Quelles conditions doivent rester identiques ?",
      "choices": [
        "La masse initiale des glaçons",
        "La forme des glaçons",
        "La température ambiante",
        "Le type de récipient"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "La température ambiante est le facteur testé ; les autres conditions restent identiques."
    },
    "checks": [
      {
        "prompt": "Quel résultat relever pour comparer les vitesses de dissolution de deux quantités identiques de sucre ?",
        "choices": [
          "La durée nécessaire à la dissolution complète",
          "La couleur de la table",
          "La masse du thermomètre"
        ],
        "answer": 0,
        "explanation": "La durée permet la comparaison."
      },
      {
        "format": "sequence",
        "prompt": "Ordonne les étapes pour vérifier si un solide se dissout dans l'eau.",
        "choices": [
          "Observer si du solide reste après agitation",
          "Verser un volume d'eau dans un bécher",
          "Ajouter une petite quantité de solide",
          "Agiter"
        ],
        "answer": [
          1,
          2,
          3,
          0
        ],
        "explanation": "Préparer, ajouter, agiter, observer."
      },
      {
        "prompt": "Pour tester l'effet de l'agitation sur la dissolution, quelles conditions choisir ?",
        "choices": [
          "Deux mêmes quantités de sucre, mêmes volumes et températures d'eau, un seul mélange agité",
          "Deux mélanges de températures et quantités différentes",
          "Deux mélanges agités de la même façon"
        ],
        "answer": 0,
        "explanation": "Seule l'agitation doit varier."
      }
    ]
  },
  {
    "id": "6-mt-plateau",
    "levels": [
      "6"
    ],
    "type": "Connaissances et compétences",
    "chapter": "Mélanges et transformations",
    "skill": "Interpréter et conclure",
    "difficulty": "Approfondir",
    "title": "Interpréter le palier de fusion et de solidification",
    "match": [
      "palier",
      "fusion",
      "solidification",
      "temperature",
      "graphique",
      "conclu",
      "interpret"
    ],
    "context": [
      "melange",
      "transformation",
      "fusion",
      "solidification",
      "dissolution",
      "billy",
      "glace"
    ],
    "memo": "Pour de l'eau pure à pression atmosphérique usuelle, la température reste voisine de 0 °C pendant la coexistence de l'eau liquide et de la glace.",
    "guided": {
      "prompt": "Entre 4 et 8 min, comment évolue la température ?",
      "choices": [
        "Elle reste constante à 0 °C",
        "Elle augmente de 4 °C",
        "Elle diminue de 8 °C"
      ],
      "answer": 0,
      "explanation": "La courbe est horizontale à 0 °C.",
      "visual": {
        "kind": "graph",
        "points": [
          [
            0,
            -8
          ],
          [
            2,
            -4
          ],
          [
            4,
            0
          ],
          [
            6,
            0
          ],
          [
            8,
            0
          ],
          [
            10,
            4
          ],
          [
            12,
            8
          ]
        ],
        "ymin": -8,
        "ymax": 8,
        "ystep": 2,
        "xmin": 0,
        "xmax": 12,
        "xstep": 2,
        "caption": "Chauffage d'un échantillon de glace pure"
      }
    },
    "checks": [
      {
        "format": "number",
        "prompt": "Combien de temps dure le palier observé sur ce graphique ?",
        "answer": 4,
        "unit": "min",
        "explanation": "Le palier va de 6 à 10 min, soit 4 min.",
        "visual": {
          "kind": "graph",
          "points": [
            [
              0,
              12
            ],
            [
              2,
              8
            ],
            [
              4,
              4
            ],
            [
              6,
              0
            ],
            [
              8,
              0
            ],
            [
              10,
              0
            ],
            [
              12,
              -4
            ]
          ],
          "ymin": -4,
          "ymax": 12,
          "ystep": 2,
          "xmin": 0,
          "xmax": 12,
          "xstep": 2,
          "caption": "Refroidissement d'un échantillon d'eau pure"
        }
      },
      {
        "prompt": "Pendant le palier du chauffage de glace pure, quels états de l'eau coexistent ?",
        "choices": [
          "Solide et liquide",
          "Liquide et gazeux uniquement",
          "Gazeux uniquement"
        ],
        "answer": 0,
        "explanation": "La glace et l'eau liquide coexistent durant la fusion.",
        "visual": {
          "kind": "graph",
          "points": [
            [
              0,
              -8
            ],
            [
              2,
              -4
            ],
            [
              4,
              0
            ],
            [
              6,
              0
            ],
            [
              8,
              0
            ],
            [
              10,
              4
            ],
            [
              12,
              8
            ]
          ],
          "ymin": -8,
          "ymax": 8,
          "ystep": 2,
          "xmin": 0,
          "xmax": 12,
          "xstep": 2,
          "caption": "Chauffage d'un échantillon de glace pure"
        }
      },
      {
        "prompt": "Ce graphique montre-t-il un palier de changement d'état ?",
        "choices": [
          "Non, la température augmente continuellement sur les mesures",
          "Oui, à 24 °C",
          "Oui, de 0 à 8 min"
        ],
        "answer": 0,
        "explanation": "Aucun segment horizontal n'apparaît.",
        "visual": {
          "kind": "graph",
          "points": [
            [
              0,
              16
            ],
            [
              2,
              20
            ],
            [
              4,
              24
            ],
            [
              6,
              28
            ],
            [
              8,
              32
            ]
          ],
          "ymin": 16,
          "ymax": 32,
          "ystep": 4,
          "xmin": 0,
          "xmax": 8,
          "xstep": 2,
          "caption": "Chauffage d'un liquide"
        }
      }
    ]
  },
  {
    "id": "6-mt-mass",
    "levels": [
      "6"
    ],
    "type": "Connaissances et compétences",
    "chapter": "Mélanges et transformations",
    "skill": "Mettre en lien",
    "difficulty": "Consolider",
    "title": "Vérifier la conservation de la masse",
    "match": [
      "conservation",
      "masse",
      "dissol",
      "fusion",
      "calcul"
    ],
    "context": [
      "melange",
      "transformation",
      "fusion",
      "solidification",
      "dissolution",
      "billy",
      "glace"
    ],
    "memo": "Dans un système fermé, la masse totale se conserve lors d'une transformation physique ou chimique. On doit prendre en compte toutes les substances.",
    "guided": {
      "format": "number",
      "prompt": "Dans un flacon fermé, on dissout 8 g de sel dans 92 g d'eau. Quelle masse a la solution ?",
      "answer": 100,
      "unit": "g",
      "explanation": "8 + 92 = 100 g."
    },
    "checks": [
      {
        "format": "number",
        "prompt": "Une boîte fermée contient 65 g de glace. Toute la glace fond sans fuite. Quelle masse d'eau obtient-on ?",
        "answer": 65,
        "unit": "g",
        "explanation": "La fusion conserve la masse de l'eau."
      },
      {
        "format": "number",
        "prompt": "Un récipient fermé vide pèse 40 g. On ajoute 15 g de sucre et 80 g d'eau. Quelle masse totale après dissolution ?",
        "answer": 135,
        "unit": "g",
        "explanation": "40 + 15 + 80 = 135 g."
      },
      {
        "prompt": "Un bécher ouvert contenant de l'eau est chauffé. Sa masse diminue. Quelle interprétation est adaptée ?",
        "choices": [
          "Une partie de l'eau s'échappe sous forme de vapeur",
          "La matière est détruite",
          "La balance mesure une température"
        ],
        "answer": 0,
        "explanation": "La masse du système ouvert peut diminuer si de la matière en sort."
      }
    ]
  },
  {
    "id": "6-mt-separation",
    "levels": [
      "6"
    ],
    "type": "Connaissances et compétences",
    "chapter": "Mélanges et transformations",
    "skill": "Concevoir un protocole",
    "difficulty": "Approfondir",
    "title": "Choisir une méthode de séparation",
    "match": [
      "filtr",
      "decant",
      "evapor",
      "separ",
      "protocole"
    ],
    "context": [
      "melange",
      "transformation",
      "fusion",
      "solidification",
      "dissolution",
      "billy",
      "glace"
    ],
    "memo": "La filtration retient les solides non dissous ; la décantation sépare par repos certaines phases ; l'évaporation du solvant peut permettre de récupérer un soluté non volatil.",
    "guided": {
      "prompt": "On veut récupérer du sable mélangé à de l'eau. Quelle méthode est adaptée ?",
      "choices": [
        "Filtration",
        "Dissolution du sable supposée",
        "Fusion de l'eau"
      ],
      "answer": 0,
      "explanation": "Le filtre retient les grains de sable."
    },
    "checks": [
      {
        "format": "sequence",
        "prompt": "On veut récupérer le sel d'un mélange d'eau, de sel dissous et de sable. Ordonne les étapes.",
        "choices": [
          "Laisser l'eau du filtrat s'évaporer",
          "Filtrer le mélange pour retenir le sable",
          "Récupérer le sel solide restant"
        ],
        "answer": [
          1,
          0,
          2
        ],
        "explanation": "Le sable est séparé d'abord ; l'évaporation permet de récupérer le sel."
      },
      {
        "prompt": "Après repos, de l'huile surnage sur l'eau. Quel matériel peut faciliter la séparation des deux liquides ?",
        "choices": [
          "Une ampoule à décanter",
          "Un filtre en papier seul",
          "Un thermomètre"
        ],
        "answer": 0,
        "explanation": "L'ampoule permet de recueillir séparément les phases."
      },
      {
        "prompt": "On veut rendre une eau boueuse limpide mais le sel dissous doit rester dans l'eau. Quelle méthode convient ?",
        "choices": [
          "Filtration des particules de boue",
          "Évaporation totale de l'eau",
          "Solidification complète"
        ],
        "answer": 0,
        "explanation": "Le sel dissous traverse un filtre ordinaire avec l'eau."
      }
    ]
  },
  {
    "id": "6-mt-water-cycle",
    "levels": [
      "6"
    ],
    "type": "Connaissances et compétences",
    "chapter": "Mélanges et transformations",
    "skill": "Modéliser",
    "difficulty": "Consolider",
    "title": "Relier les changements d'état au cycle de l'eau",
    "match": [
      "cycle",
      "eau",
      "evapor",
      "vaporis",
      "liquef",
      "condens",
      "nuage"
    ],
    "context": [
      "melange",
      "transformation",
      "fusion",
      "solidification",
      "dissolution",
      "billy",
      "glace"
    ],
    "memo": "L'eau peut s'évaporer, se liquéfier en gouttelettes et se solidifier. Le cycle de l'eau comprend aussi des déplacements sans changement d'état.",
    "guided": {
      "format": "sequence",
      "prompt": "Ordonne cette succession d'événements à partir de l'eau d'un lac.",
      "choices": [
        "La vapeur d'eau se refroidit et forme des gouttelettes",
        "L'eau liquide s'évapore",
        "Des gouttes tombent sous forme de pluie"
      ],
      "answer": [
        1,
        0,
        2
      ],
      "explanation": "Vaporisation, liquéfaction puis précipitation."
    },
    "checks": [
      {
        "prompt": "La vapeur d'eau forme des gouttelettes dans un nuage. Quel changement d'état ?",
        "choices": [
          "Liquéfaction",
          "Fusion",
          "Solidification de toute la vapeur"
        ],
        "answer": 0,
        "explanation": "La vapeur devient liquide."
      },
      {
        "prompt": "La neige fond et rejoint une rivière. Quel changement d'état a lieu ?",
        "choices": [
          "Fusion",
          "Vaporisation",
          "Liquéfaction"
        ],
        "answer": 0,
        "explanation": "La glace solide devient liquide."
      },
      {
        "format": "multi",
        "prompt": "Sélectionne les phénomènes qui correspondent ici à un changement d'état.",
        "choices": [
          "Évaporation de l'eau d'un lac",
          "Écoulement de l'eau liquide dans une rivière",
          "Formation de gouttelettes à partir de vapeur d'eau",
          "Infiltration de l'eau liquide dans le sol"
        ],
        "answer": [
          0,
          2
        ],
        "explanation": "Les deux autres phénomènes sont des déplacements d'eau liquide."
      }
    ]
  },
  {
    "id": "6-mt-reason",
    "levels": [
      "6"
    ],
    "type": "Connaissances et compétences",
    "chapter": "Mélanges et transformations",
    "skill": "Rédiger un texte explicatif",
    "difficulty": "Approfondir",
    "title": "Construire une explication à partir d'une expérience",
    "match": [
      "texte explicatif",
      "argument",
      "justif",
      "raisonn",
      "conclu",
      "interpret",
      "billy",
      "fusion"
    ],
    "context": [
      "melange",
      "transformation",
      "fusion",
      "solidification",
      "dissolution",
      "billy",
      "glace"
    ],
    "memo": "Un raisonnement scientifique part d'observations précises, les met en relation avec le problème, puis formule une conclusion limitée à ce que l'expérience permet d'affirmer.",
    "guided": {
      "format": "sequence",
      "prompt": "Organise le raisonnement à partir de deux glaçons identiques placés dans des conditions identiques sauf la température ambiante.",
      "choices": [
        "On en déduit que, dans cette expérience, une température ambiante plus élevée accélère la fusion.",
        "À 10 °C le glaçon fond en 18 min, contre 7 min à 25 °C.",
        "La durée de fusion est donc plus courte à 25 °C."
      ],
      "answer": [
        1,
        2,
        0
      ],
      "explanation": "Données, comparaison, conclusion."
    },
    "checks": [
      {
        "format": "multi",
        "prompt": "Deux béchers identiques contiennent 100 mL d'eau à la même température et 5 g de sucre. Le premier est agité : dissolution en 20 s ; le second ne l'est pas : 90 s. Sélectionne les deux affirmations utiles pour justifier l'effet de l'agitation.",
        "choices": [
          "Le sucre se dissout en 20 s avec agitation contre 90 s sans agitation.",
          "L'agitation est associée à une durée de dissolution plus courte dans cette expérience.",
          "L'eau disparaît en 20 s.",
          "L'agitation augmente nécessairement la quantité maximale de sucre dissous."
        ],
        "answer": [
          0,
          1
        ],
        "explanation": "Les durées mesurées justifient un effet sur la vitesse, pas sur la solubilité maximale."
      },
      {
        "format": "sequence",
        "prompt": "Reconstitue une explication de la conservation de la masse lors de la fusion.",
        "choices": [
          "Je constate que la masse totale est identique avant et après.",
          "La balance indique 125 g avant et 125 g après fusion dans le récipient fermé.",
          "J'en déduis que la fusion conserve la masse dans cette expérience."
        ],
        "answer": [
          1,
          0,
          2
        ],
        "explanation": "Les mesures permettent le constat, puis la conclusion."
      },
      {
        "prompt": "Un élève affirme que la température augmente pendant toute la fusion de la glace. Quelle réponse est étayée par ce graphique ?",
        "choices": [
          "Entre 4 et 8 min, la température reste à 0 °C : elle n'augmente donc pas pendant ce palier.",
          "La glace fond forcément à 8 °C.",
          "La température ne change jamais pendant le chauffage."
        ],
        "answer": 0,
        "explanation": "Le graphique montre un palier de 4 à 8 min à 0 °C.",
        "visual": {
          "kind": "graph",
          "points": [
            [
              0,
              -8
            ],
            [
              2,
              -4
            ],
            [
              4,
              0
            ],
            [
              6,
              0
            ],
            [
              8,
              0
            ],
            [
              10,
              4
            ],
            [
              12,
              8
            ]
          ],
          "ymin": -8,
          "ymax": 8,
          "ystep": 2,
          "xmin": 0,
          "xmax": 12,
          "xstep": 2,
          "caption": "Chauffage d'un échantillon de glace pure"
        }
      }
    ]
  }
];
