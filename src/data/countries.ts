export interface CountryInfo {
  flag: string;
  code: string;
  villes: string[];
  languages: string[];
}

export const COUNTRIES_DATA: Record<string, CountryInfo> = {
  "Bénin": {
    flag: "🇧🇯",
    code: "+229",
    villes: ["Cotonou", "Porto-Novo", "Parakou", "Bohicon"],
    languages: ["Français", "Fon", "Yoruba", "Bariba"]
  },
  "Burkina Faso": {
    flag: "🇧🇫",
    code: "+226",
    villes: ["Ouagadougou", "Bobo-Dioulasso", "Koudougou"],
    languages: ["Français", "Mooré", "Dioula", "Fulfuldé"]
  },
  "Côte d'Ivoire": {
    flag: "🇨🇮",
    code: "+225",
    villes: ["Abidjan", "Bouaké", "Korhogo", "Daloa"],
    languages: ["Français", "Baoulé", "Dioula", "Bété"]
  },
  "Ghana": {
    flag: "🇬🇭",
    code: "+233",
    villes: ["Accra", "Kumasi", "Tamale"],
    languages: ["Anglais", "Twi", "Ewe", "Dagbani"]
  },
  "Togo": {
    flag: "🇹🇬",
    code: "+228",
    villes: ["Lomé", "Kara", "Sokodé"],
    languages: ["Français", "Éwé", "Kabyè"]
  },
  "Nigeria": {
    flag: "🇳🇬",
    code: "+234",
    villes: ["Abuja", "Lagos", "Kano", "Ibadan", "Kaduna"],
    languages: ["Anglais", "Hausa", "Yoruba", "Igbo"]
  },
  "Niger": {
    flag: "🇳🇪",
    code: "+227",
    villes: ["Niamey", "Maradi", "Zinder"],
    languages: ["Français", "Hausa", "Zarma"]
  },
  "Mali": {
    flag: "🇲🇱",
    code: "+223",
    villes: ["Bamako", "Sikasso", "Ségou"],
    languages: ["Français", "Bambara", "Peul"]
  },
  "Sénégal": {
    flag: "🇸🇳",
    code: "+221",
    villes: ["Dakar", "Thiès", "Saint-Louis", "Kaolack"],
    languages: ["Français", "Wolof", "Pulaar"]
  },
  "Guinée": {
    flag: "🇬🇳",
    code: "+224",
    villes: ["Conakry", "Kankan", "Labé"],
    languages: ["Français", "Soussou", "Peul", "Malinké"]
  },
  "Cameroun": {
    flag: "🇨🇲",
    code: "+237",
    villes: ["Yaoundé", "Douala", "Garoua", "Bafoussam"],
    languages: ["Français", "Anglais", "Fulfuldé"]
  },
  "Tchad": {
    flag: "🇹🇩",
    code: "+235",
    villes: ["N'Djamena", "Moundou", "Sarh"],
    languages: ["Français", "Arabe tchadien"]
  },
  "RDC": {
    flag: "🇨🇩",
    code: "+243",
    villes: ["Kinshasa", "Lubumbashi", "Kisangani"],
    languages: ["Français", "Lingala", "Swahili", "Kikongo"]
  },
  "Congo": {
    flag: "🇨🇬",
    code: "+242",
    villes: ["Brazzaville", "Pointe-Noire"],
    languages: ["Français", "Lingala", "Kituba"]
  },
  "Gabon": {
    flag: "🇬🇦",
    code: "+241",
    villes: ["Libreville", "Franceville"],
    languages: ["Français", "Fang"]
  },
  "Angola": {
    flag: "🇦🇴",
    code: "+244",
    villes: ["Luanda", "Huambo", "Benguela"],
    languages: ["Portugais", "Umbundu", "Kimbundu"]
  },
  "Mozambique": {
    flag: "🇲🇿",
    code: "+258",
    villes: ["Maputo", "Beira", "Nampula"],
    languages: ["Portugais", "Makua", "Sena"]
  },
  "Tanzanie": {
    flag: "🇹🇿",
    code: "+255",
    villes: ["Dodoma", "Dar es Salaam", "Mwanza", "Arusha"],
    languages: ["Swahili", "Anglais"]
  },
  "Kenya": {
    flag: "🇰🇪",
    code: "+254",
    villes: ["Nairobi", "Mombasa", "Kisumu", "Eldoret"],
    languages: ["Swahili", "Anglais"]
  },
  "Ouganda": {
    flag: "🇺🇬",
    code: "+256",
    villes: ["Kampala", "Gulu", "Mbarara"],
    languages: ["Anglais", "Swahili", "Luganda"]
  },
  "Rwanda": {
    flag: "🇷🇼",
    code: "+250",
    villes: ["Kigali", "Butare"],
    languages: ["Kinyarwanda", "Anglais", "Français"]
  },
  "Burundi": {
    flag: "🇧🇮",
    code: "+257",
    villes: ["Bujumbura", "Gitega"],
    languages: ["Kirundi", "Français"]
  },
  "Éthiopie": {
    flag: "🇪🇹",
    code: "+251",
    villes: ["Addis-Abeba", "Bahir Dar", "Mekele"],
    languages: ["Amharique", "Oromo"]
  },
  "Somalie": {
    flag: "🇸🇴",
    code: "+252",
    villes: ["Mogadiscio", "Hargeisa", "Kismayo"],
    languages: ["Somali", "Arabe"]
  },
  "Soudan": {
    flag: "🇸🇩",
    code: "+249",
    villes: ["Khartoum", "Port-Soudan"],
    languages: ["Arabe", "Anglais"]
  },
  "Égypte": {
    flag: "🇪🇬",
    code: "+20",
    villes: ["Le Caire", "Alexandrie", "Louxor"],
    languages: ["Arabe"]
  },
  "Maroc": {
    flag: "🇲🇦",
    code: "+212",
    villes: ["Casablanca", "Rabat", "Fès", "Marrakech"],
    languages: ["Arabe", "Amazigh", "Français"]
  },
  "Algérie": {
    flag: "🇩🇿",
    code: "+213",
    villes: ["Alger", "Oran", "Constantine"],
    languages: ["Arabe", "Amazigh", "Français"]
  },
  "Tunisie": {
    flag: "🇹🇳",
    code: "+216",
    villes: ["Tunis", "Sfax", "Sousse"],
    languages: ["Arabe", "Français"]
  },
  "Afrique du Sud": {
    flag: "🇿🇦",
    code: "+27",
    villes: ["Johannesburg", "Pretoria", "Durban", "Cape Town"],
    languages: ["Anglais", "Zoulou", "Xhosa", "Afrikaans"]
  },
  "Zambie": {
    flag: "🇿🇲",
    code: "+260",
    villes: ["Lusaka", "Ndola", "Kitwe"],
    languages: ["Anglais", "Bemba", "Nyanja"]
  },
  "Zimbabwe": {
    flag: "🇿🇼",
    code: "+263",
    villes: ["Harare", "Bulawayo"],
    languages: ["Anglais", "Shona", "Ndebele"]
  },
  "Malawi": {
    flag: "🇲🇼",
    code: "+265",
    villes: ["Lilongwe", "Blantyre"],
    languages: ["Anglais", "Chichewa"]
  },
  "Madagascar": {
    flag: "🇲🇬",
    code: "+261",
    villes: ["Antananarivo", "Toamasina"],
    languages: ["Malgache", "Français"]
  }
};

export const CITY_LANGUAGES: Record<string, string> = {
  // Bénin
  "Cotonou": "Fon",
  "Porto-Novo": "Yoruba",
  "Parakou": "Bariba",
  "Bohicon": "Fon",

  // Burkina Faso
  "Ouagadougou": "Mooré",
  "Bobo-Dioulasso": "Dioula",
  "Koudougou": "Mooré",

  // Côte d'Ivoire
  "Abidjan": "Français",
  "Bouaké": "Baoulé",
  "Korhogo": "Dioula",
  "Daloa": "Bété",

  // Ghana
  "Accra": "Anglais",
  "Kumasi": "Twi",
  "Tamale": "Dagbani",

  // Togo
  "Lomé": "Éwé",
  "Kara": "Kabyè",
  "Sokodé": "Éwé",

  // Nigeria
  "Abuja": "Anglais",
  "Lagos": "Yoruba",
  "Kano": "Hausa",
  "Ibadan": "Yoruba",
  "Kaduna": "Hausa",

  // Niger
  "Niamey": "Zarma",
  "Maradi": "Hausa",
  "Zinder": "Hausa",

  // Mali
  "Bamako": "Bambara",
  "Sikasso": "Bambara",
  "Ségou": "Bambara",

  // Sénégal
  "Dakar": "Wolof",
  "Thiès": "Wolof",
  "Saint-Louis": "Wolof",
  "Kaolack": "Wolof",

  // Guinée
  "Conakry": "Soussou",
  "Kankan": "Malinké",
  "Labé": "Peul",

  // Cameroun
  "Yaoundé": "Français",
  "Douala": "Français",
  "Garoua": "Fulfuldé",
  "Bafoussam": "Français",

  // Tchad
  "N'Djamena": "Arabe tchadien",
  "Moundou": "Français",
  "Sarh": "Français",

  // RDC
  "Kinshasa": "Lingala",
  "Lubumbashi": "Swahili",
  "Kisangani": "Swahili",

  // Congo
  "Brazzaville": "Lingala",
  "Pointe-Noire": "Kituba",

  // Gabon
  "Libreville": "Français",
  "Franceville": "Fang",

  // Angola
  "Luanda": "Portugais",
  "Huambo": "Umbundu",
  "Benguela": "Kimbundu",

  // Mozambique
  "Maputo": "Portugais",
  "Beira": "Sena",
  "Nampula": "Makua",

  // Tanzanie
  "Dodoma": "Swahili",
  "Dar es Salaam": "Swahili",
  "Mwanza": "Swahili",
  "Arusha": "Swahili",

  // Kenya
  "Nairobi": "Anglais",
  "Mombasa": "Swahili",
  "Kisumu": "Anglais",
  "Eldoret": "Anglais",

  // Ouganda
  "Kampala": "Luganda",
  "Gulu": "Swahili",
  "Mbarara": "Luganda",

  // Rwanda
  "Kigali": "Kinyarwanda",
  "Butare": "Kinyarwanda",

  // Burundi
  "Bujumbura": "Kirundi",
  "Gitega": "Kirundi",

  // Éthiopie
  "Addis-Abeba": "Amharique",
  "Bahir Dar": "Amharique",
  "Mekele": "Oromo",

  // Somalie
  "Mogadiscio": "Somali",
  "Hargeisa": "Somali",
  "Kismayo": "Somali",

  // Soudan
  "Khartoum": "Arabe",
  "Port-Soudan": "Arabe",

  // Égypte
  "Le Caire": "Arabe",
  "Alexandrie": "Arabe",
  "Louxor": "Arabe",

  // Maroc
  "Casablanca": "Arabe",
  "Rabat": "Arabe",
  "Fès": "Amazigh",
  "Marrakech": "Amazigh",

  // Algérie
  "Alger": "Arabe",
  "Oran": "Arabe",
  "Constantine": "Amazigh",

  // Tunisie
  "Tunis": "Arabe",
  "Sfax": "Arabe",
  "Sousse": "Arabe",

  // Afrique du Sud
  "Johannesburg": "Anglais",
  "Pretoria": "Afrikaans",
  "Durban": "Zoulou",
  "Cape Town": "Xhosa",

  // Zambie
  "Lusaka": "Bemba",
  "Ndola": "Nyanja",
  "Kitwe": "Bemba",

  // Zimbabwe
  "Harare": "Shona",
  "Bulawayo": "Ndebele",

  // Malawi
  "Lilongwe": "Chichewa",
  "Blantyre": "Chichewa",

  // Madagascar
  "Antananarivo": "Malgache",
  "Toamasina": "Malgache"
};

export const REGION_COORDS: Record<string, { lat: number; lon: number }> = {
  // Bénin
  "Cotonou": { lat: 6.3654, lon: 2.4183 },
  "Porto-Novo": { lat: 6.4969, lon: 2.6289 },
  "Parakou": { lat: 9.3372, lon: 2.6303 },
  "Bohicon": { lat: 7.1782, lon: 2.0667 },

  // Burkina Faso
  "Ouagadougou": { lat: 12.3714, lon: -1.5197 },
  "Bobo-Dioulasso": { lat: 11.1771, lon: -4.2913 },
  "Koudougou": { lat: 12.25, lon: -2.3667 },

  // Côte d'Ivoire
  "Abidjan": { lat: 5.3600, lon: -4.0083 },
  "Bouaké": { lat: 7.6900, lon: -5.0300 },
  "Korhogo": { lat: 9.4500, lon: -5.6300 },
  "Daloa": { lat: 6.8773, lon: -6.4502 },

  // Ghana
  "Accra": { lat: 5.6037, lon: -0.1870 },
  "Kumasi": { lat: 6.6927, lon: -1.6244 },
  "Tamale": { lat: 9.4008, lon: -0.8393 },

  // Togo
  "Lomé": { lat: 6.1375, lon: 1.2125 },
  "Kara": { lat: 9.5492, lon: 1.1856 },
  "Sokodé": { lat: 8.9833, lon: 1.1333 },

  // Nigeria
  "Abuja": { lat: 9.0765, lon: 7.3986 },
  "Lagos": { lat: 6.5244, lon: 3.3792 },
  "Kano": { lat: 12.0022, lon: 8.5920 },
  "Ibadan": { lat: 7.3775, lon: 3.9470 },
  "Kaduna": { lat: 10.5105, lon: 7.4165 },

  // Niger
  "Niamey": { lat: 13.5116, lon: 2.1254 },
  "Maradi": { lat: 13.5017, lon: 7.1017 },
  "Zinder": { lat: 13.7983, lon: 8.9881 },

  // Mali
  "Bamako": { lat: 12.6392, lon: -8.0029 },
  "Sikasso": { lat: 11.3175, lon: -5.6664 },
  "Ségou": { lat: 13.4317, lon: -6.2158 },

  // Sénégal
  "Dakar": { lat: 14.7167, lon: -17.4677 },
  "Thiès": { lat: 14.7914, lon: -16.9242 },
  "Saint-Louis": { lat: 16.0244, lon: -16.5011 },
  "Kaolack": { lat: 14.1414, lon: -16.0747 },

  // Guinée
  "Conakry": { lat: 9.5092, lon: -13.7122 },
  "Kankan": { lat: 10.3853, lon: -9.3057 },
  "Labé": { lat: 11.3181, lon: -12.2847 },

  // Cameroun
  "Yaoundé": { lat: 3.8480, lon: 11.5021 },
  "Douala": { lat: 4.0500, lon: 9.7000 },
  "Garoua": { lat: 9.3000, lon: 13.4000 },
  "Bafoussam": { lat: 5.4777, lon: 10.4174 },

  // Tchad
  "N'Djamena": { lat: 12.1348, lon: 15.0557 },
  "Moundou": { lat: 8.5667, lon: 16.0833 },
  "Sarh": { lat: 9.1429, lon: 18.3923 },

  // RDC
  "Kinshasa": { lat: -4.4419, lon: 15.2663 },
  "Lubumbashi": { lat: -11.6608, lon: 27.4794 },
  "Kisangani": { lat: 0.5153, lon: 25.1909 },

  // Congo
  "Brazzaville": { lat: -4.2634, lon: 15.2832 },
  "Pointe-Noire": { lat: -4.7917, lon: 11.8425 },

  // Gabon
  "Libreville": { lat: 0.4162, lon: 9.4673 },
  "Franceville": { lat: -1.6333, lon: 13.5833 },

  // Angola
  "Luanda": { lat: -8.8390, lon: 13.2894 },
  "Huambo": { lat: -12.7758, lon: 15.7392 },
  "Benguela": { lat: -12.5763, lon: 13.4055 },

  // Mozambique
  "Maputo": { lat: -25.9692, lon: 32.5731 },
  "Beira": { lat: -19.8436, lon: 34.8725 },
  "Nampula": { lat: -15.1165, lon: 39.2631 },

  // Tanzanie
  "Dodoma": { lat: -6.1731, lon: 35.7419 },
  "Dar es Salaam": { lat: -6.7924, lon: 39.2083 },
  "Mwanza": { lat: -2.5167, lon: 32.9000 },
  "Arusha": { lat: -3.3731, lon: 36.6853 },

  // Kenya
  "Nairobi": { lat: -1.2921, lon: 36.8219 },
  "Mombasa": { lat: -4.0435, lon: 39.6682 },
  "Kisumu": { lat: -0.1022, lon: 34.7617 },
  "Eldoret": { lat: 0.5143, lon: 35.2698 },

  // Ouganda
  "Kampala": { lat: 0.3476, lon: 32.5825 },
  "Gulu": { lat: 2.7720, lon: 32.2881 },
  "Mbarara": { lat: -0.6072, lon: 30.6545 },

  // Rwanda
  "Kigali": { lat: -1.9403, lon: 30.0619 },
  "Butare": { lat: -2.5967, lon: 29.7394 },

  // Burundi
  "Bujumbura": { lat: -3.3822, lon: 29.3644 },
  "Gitega": { lat: -3.4271, lon: 29.9246 },

  // Éthiopie
  "Addis-Abeba": { lat: 9.0192, lon: 38.7469 },
  "Bahir Dar": { lat: 11.5936, lon: 37.3908 },
  "Mekele": { lat: 13.4967, lon: 39.4753 },

  // Somalie
  "Mogadiscio": { lat: 2.0408, lon: 45.3426 },
  "Hargeisa": { lat: 9.5624, lon: 44.0770 },
  "Kismayo": { lat: -0.3582, lon: 42.5454 },

  // Soudan
  "Khartoum": { lat: 15.5007, lon: 32.5599 },
  "Port-Soudan": { lat: 19.6158, lon: 37.2164 },

  // Égypte
  "Le Caire": { lat: 30.0444, lon: 31.2357 },
  "Alexandrie": { lat: 31.2001, lon: 29.9187 },
  "Louxor": { lat: 25.6872, lon: 32.6396 },

  // Maroc
  "Casablanca": { lat: 33.5731, lon: -7.5898 },
  "Rabat": { lat: 34.0209, lon: -6.8416 },
  "Fès": { lat: 34.0181, lon: -5.0078 },
  "Marrakech": { lat: 31.6295, lon: -7.9811 },

  // Algérie
  "Alger": { lat: 36.7538, lon: 3.0588 },
  "Oran": { lat: 35.6987, lon: -0.6349 },
  "Constantine": { lat: 36.3650, lon: 6.6147 },

  // Tunisie
  "Tunis": { lat: 36.8065, lon: 10.1815 },
  "Sfax": { lat: 34.7400, lon: 10.7600 },
  "Sousse": { lat: 35.8256, lon: 10.6369 },

  // Afrique du Sud
  "Johannesburg": { lat: -26.2041, lon: 28.0473 },
  "Pretoria": { lat: -25.7479, lon: 28.2293 },
  "Durban": { lat: -29.8587, lon: 31.0218 },
  "Cape Town": { lat: -33.9249, lon: 18.4241 },

  // Zambie
  "Lusaka": { lat: -15.4167, lon: 28.2833 },
  "Ndola": { lat: -12.9667, lon: 28.6333 },
  "Kitwe": { lat: -12.8000, lon: 28.2000 },

  // Zimbabwe
  "Harare": { lat: -17.8252, lon: 31.0335 },
  "Bulawayo": { lat: -20.1500, lon: 28.5833 },

  // Malawi
  "Lilongwe": { lat: -13.9626, lon: 33.7741 },
  "Blantyre": { lat: -15.7861, lon: 35.0058 },

  // Madagascar
  "Antananarivo": { lat: -18.8792, lon: 47.5079 },
  "Toamasina": { lat: -18.1492, lon: 49.4023 }
};
