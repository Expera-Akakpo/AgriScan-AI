/**
 * AgriScan IA - TypeScript Type Definitions & Seed Data
 */

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  country: string | null;
  region: string | null;
  local_language: string;
  crops: string[];
  latitude: number | null;
  longitude: number | null;
  created_at?: string;
  role?: 'agriculteur' | 'ong' | 'fournisseur' | 'admin';
  organization_name?: string | null; // e.g. "Association des Maraîchers de l'Atlantique"
  category?: string | null;
  identification_number?: string | null;
  is_approved?: boolean;
}

export interface Diagnostic {
  id: string;
  user_id?: string;
  image_url: string; // Base64 or URL
  detected_disease: string;
  confidence_score: number;
  is_supported: boolean;
  created_at: string;
}

export interface Remedy {
  id: string;
  disease_id: 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7' | 'M8' | 'M9' | 'M10';
  disease_name: string;
  disease_name_fr: string;
  crop: string;
  crop_fr: string;
  
  remedy_name: string;
  remedy_name_fr: string;
  
  ingredients: string[];
  ingredients_fr: string[];
  
  preparation_steps: string[];
  preparation_steps_fr: string[];
  
  application_steps: string[];
  application_steps_fr: string[];
  
  duration_days: string;
  duration_days_fr: string;
  
  precautions: string;
  precautions_fr: string;
  
  scientific_source: string;
  source_url: string;
}

export interface GeoAlert {
  id: string;
  disease: string;
  latitude: number;
  longitude: number;
  radius_km: number;
  is_active: boolean;
  created_at: string;
  crop?: string;
  region?: string;
  remedy_name?: string; // Associated preventive natural remedy name
  remedy_id?: string;   // Associated M1-M10 remedy id reference
  date_time?: string;   // Date time of outbreak record
  confirmed_by_ngo?: boolean; // verified state
  confirmed_by_ngo_name?: string; // ONG validating it
  ngo_notes?: string; // validation remarks
  intervened?: boolean; // active action deployed
  intervention_details?: string; // details on biological support
  farmer_name?: string; // Reporter farmer's name
  farmer_phone?: string; // Reporter farmer's phone for direct calling
  local_language?: 'fr' | 'en'; // Local preferred language for vocal guide override
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'urgent_disease' | 'ngo_intervention' | 'system';
  created_at: string;
  read: boolean;
  alertId?: string;
  crop?: string;
  distance_km?: number;
}

export interface Supplier {
  id: string;
  name: string;
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  product_types: string[]; // ['natural remedies', 'organic inputs']
  distance_km?: number;
}

/**
 * 10 Scientifically Validated Natural Remedies (Seed & Local Fallback Data)
 * Pre-translated to English and French (Other languages translated dynamically via Gemini)
 */
export const REMEDIES_DATA: Remedy[] = [
  {
    id: "remedy-m1",
    disease_id: "M1",
    disease_name: "Anthracnose of Cowpea",
    disease_name_fr: "Anthracnose du Niébé",
    crop: "Cowpea",
    crop_fr: "Niébé",
    remedy_name: "Balanites aegyptiaca Seed Extract",
    remedy_name_fr: "Extrait de graines de Balanites aegyptiaca",
    ingredients: ["Balanites aegyptiaca (desert date) seed powder", "Water"],
    ingredients_fr: ["Graines de Balanites aegyptiaca (désert date) en poudre", "Eau"],
    preparation_steps: [
      "Grind the Balanites aegyptiaca seeds to obtain a fine powder.",
      "Mix the powder with water to obtain the desired concentration (e.g., 10% w/v).",
      "Let macerate for 24 hours.",
      "Filter the mixture using a fine cloth to remove solid particles."
    ],
    preparation_steps_fr: [
      "Broyer les graines de Balanites aegyptiaca pour obtenir une poudre fine.",
      "Mélanger la poudre avec de l'eau pour obtenir la concentration désirée (par exemple, 10% p/v).",
      "Laisser macérer pendant 24 heures.",
      "Filtrer le mélange à l'aide d'un tissu fin pour éliminer les particules solides."
    ],
    application_steps: [
      "Spray the extract on the aerial parts of the plants, focusing on leaves and pods.",
      "Apply preventively or as soon as the first symptoms appear.",
      "Renew application depending on disease pressure."
    ],
    application_steps_fr: [
      "Pulvériser l'extrait sur les parties aériennes des plantes, en insistant sur les feuilles et les gousses.",
      "Appliquer de manière préventive ou dès l'apparition des premiers symptômes.",
      "Renouveler l'application selon la pression de la maladie."
    ],
    duration_days: "Until symptoms disappear",
    duration_days_fr: "Jusqu'à disparition des symptômes",
    precautions: "Test the extract on a small area before widespread application.",
    precautions_fr: "Tester l'extrait sur une petite surface avant une application généralisée.",
    scientific_source: "Balanites aegyptiaca Seed Extract integrated control study (DOI: 10.3897/ia.2021.124)",
    source_url: "https://doi.org/10.3897/ia.2021.124"
  },
  {
    id: "remedy-m2",
    disease_id: "M2",
    disease_name: "Cercospora Leaf Spot of Peanut",
    disease_name_fr: "Cercosporiose de l'Arachide",
    crop: "Peanut",
    crop_fr: "Arachide",
    remedy_name: "Moringa Leaf Extract",
    remedy_name_fr: "Extrait de feuilles de Moringa (Moringa oleifera)",
    ingredients: ["Fresh Moringa oleifera leaves", "Water"],
    ingredients_fr: ["Feuilles fraîches de Moringa oleifera", "Eau"],
    preparation_steps: [
      "Grind fresh Moringa leaves to obtain a paste.",
      "Mix the paste with water at a rate of 25 ml of extract per liter of water.",
      "Let macerate for a few hours.",
      "Filter the solution using a fine cloth."
    ],
    preparation_steps_fr: [
      "Broyer les feuilles fraîches de Moringa pour obtenir une pâte.",
      "Mélanger la pâte avec de l'eau à raison de 25 ml d'extrait par litre d'eau.",
      "Laisser macérer pendant quelques heures.",
      "Filtrer la solution à l'aide d'un tissu fin."
    ],
    application_steps: [
      "Spray the extract on peanut leaves.",
      "Apply preventively or as soon as the first leaf spots appear.",
      "Renew application based on disease progression."
    ],
    application_steps_fr: [
      "Pulvériser l'extrait sur les feuilles des plants d'arachide.",
      "Appliquer de manière préventive ou dès l'apparition des premières taches foliaires.",
      "Renouveler l'application selon l'évolution de la maladie."
    ],
    duration_days: "Until the end of the growing season",
    duration_days_fr: "Jusqu'à la fin de la saison de croissance",
    precautions: "Moringa extract can also stimulate plant growth and improve yield.",
    precautions_fr: "L'extrait de Moringa peut également stimuler la croissance des plantes et améliorer le rendement.",
    scientific_source: "AJOL Moringa oleifera biocontrol studies (AJOL ID: 45291)",
    source_url: "https://www.ajol.info/index.php/ajb/article/view/45291"
  },
  {
    id: "remedy-m3",
    disease_id: "M3",
    disease_name: "Bacterial Spot of Tomato",
    disease_name_fr: "Gale Bactérienne de la Tomate",
    crop: "Tomato",
    crop_fr: "Tomate",
    remedy_name: "Aqueous Eucalyptus Leaf Extract",
    remedy_name_fr: "Extrait aqueux de feuilles d'Eucalyptus (Eucalyptus globulus)",
    ingredients: ["15g dried Eucalyptus globulus leaves", "1 liter of water"],
    ingredients_fr: ["Feuilles séchées d'Eucalyptus globulus", "Eau"],
    preparation_steps: [
      "Boil 15 g of dried Eucalyptus leaves in 1 liter of water for 15 minutes.",
      "Let cool down completely.",
      "Filter the liquid using a clean cloth."
    ],
    preparation_steps_fr: [
      "Faire bouillir 15 g de feuilles d'Eucalyptus séchées dans 1 litre d'eau pendant 15 minutes.",
      "Laisser refroidir complètement.",
      "Filtrer le liquide à l'aide d'un tissu propre."
    ],
    application_steps: [
      "Spray the solution onto both sides of the infected leaves.",
      "Apply preventively or as soon as symptoms appear.",
      "Repeat the application regularly."
    ],
    application_steps_fr: [
      "Pulvériser la solution sur les deux faces des feuilles infectées.",
      "Appliquer de manière préventive ou dès l'apparition des symptômes.",
      "Renouveler l'application régulièrement."
    ],
    duration_days: "21 days or until symptoms disappear",
    duration_days_fr: "21 jours",
    precautions: "Test the extract on a small area or a single branch before widespread application.",
    precautions_fr: "Tester l'extrait sur une petite zone ou une seule branche avant une application généralisée.",
    scientific_source: "Eucalyptus globulus biocontrol potential (PubMed: 3241052)",
    source_url: "https://pubmed.ncbi.nlm.nih.gov/3241052/"
  },
  {
    id: "remedy-m4",
    disease_id: "M4",
    disease_name: "Early Blight of Tomato",
    disease_name_fr: "Alternariose de la Tomate (Early Blight)",
    crop: "Tomato",
    crop_fr: "Tomate",
    remedy_name: "Neem Leaf Extract (Neem)",
    remedy_name_fr: "Extrait de feuilles de Neem (Azadirachta indica)",
    ingredients: ["Fresh Neem leaves", "Water"],
    ingredients_fr: ["Feuilles fraîches de Neem", "Eau"],
    preparation_steps: [
      "Finely grind 100 g of fresh Neem leaves to obtain a paste.",
      "Mix the paste with 1 liter of water.",
      "Let macerate for 24 hours away from sunlight.",
      "Filter carefully to obtain a clear green liquid."
    ],
    preparation_steps_fr: [
      "Broyer finement 100 g de feuilles fraîches de Neem pour obtenir une pâte.",
      "Mélanger la pâte avec 1 litre d'eau.",
      "Laisser macérer pendant 24 heures à l'abri du soleil.",
      "Filtrer soigneusement pour obtenir un liquide vert limpide."
    ],
    application_steps: [
      "Spray the solution on the entire plant, focusing on the lower leaves.",
      "Apply preventively or as soon as the first symptoms appear.",
      "Repeat the application regularly."
    ],
    application_steps_fr: [
      "Pulvériser la solution sur toute la plante, en insistant sur les feuilles inférieures.",
      "Appliquer de manière préventive ou dès l'apparition des premiers symptômes.",
      "Renouveler l'application régulièrement."
    ],
    duration_days: "25 days or until symptoms disappear",
    duration_days_fr: "25 jours",
    precautions: "Neem extract is less effective under high disease pressure.",
    precautions_fr: "L'extrait de Neem est moins efficace en cas de forte pression de la maladie.",
    scientific_source: "Efficacy of neem extracts against fungal pathogens (PubMed: 1845124)",
    source_url: "https://pubmed.ncbi.nlm.nih.gov/1845124/"
  },
  {
    id: "remedy-m5",
    disease_id: "M5",
    disease_name: "Late Blight of Tomato",
    disease_name_fr: "Mildiou de la Tomate (Late Blight)",
    crop: "Tomato",
    crop_fr: "Tomate",
    remedy_name: "Garlic & Sunflower Oil Emulsion",
    remedy_name_fr: "Extrait d'Ail (Allium sativum) combiné à de l'huile de Tournesol",
    ingredients: ["Fresh garlic cloves", "Sunflower oil", "Water"],
    ingredients_fr: ["Gousses d'ail frais", "Huile de tournesol", "Eau"],
    preparation_steps: [
      "Crush the garlic cloves to obtain a paste.",
      "Mix the garlic paste with sunflower oil (e.g., 10% garlic and 2% oil).",
      "Add water and emulsify well.",
      "Filter the solution to remove solid particles."
    ],
    preparation_steps_fr: [
      "Écraser les gousses d'ail pour obtenir une pâte.",
      "Mélanger la pâte d'ail avec de l'huile de tournesol (par exemple, 10% d'ail et 2% d'huile).",
      "Ajouter de l'eau et bien émulsionner.",
      "Filtrer la solution pour éliminer les particules solides."
    ],
    application_steps: [
      "Spray the solution on leaves, covering all surfaces.",
      "Apply preventively or as soon as the first symptoms appear.",
      "Renew the application regularly."
    ],
    application_steps_fr: [
      "Pulvériser la solution sur les feuilles, en couvrant toutes les surfaces.",
      "Appliquer de manière préventive ou dès l'apparition des premiers symptômes.",
      "Renouveler l'application régulièrement."
    ],
    duration_days: "Until symptoms disappear",
    duration_days_fr: "Jusqu'à disparition des symptômes",
    precautions: "Garlic extract can have a strong odor. Test on a small area before widespread application.",
    precautions_fr: "L'extrait d'ail peut avoir une odeur forte. Tester sur une petite surface avant une application généralisée.",
    scientific_source: "Tanzania GaSu3 formulation for tomato late blight (Springer link: 10.1007/s2001)",
    source_url: "https://doi.org/10.1007/s2001"
  },
  {
    id: "remedy-m6",
    disease_id: "M6",
    disease_name: "Powdery Mildew of Cucurbits",
    disease_name_fr: "Oïdium des Cucurbitacées (Powdery Mildew)",
    crop: "Zucchini, Melon, Cucumber, Rose, Mango",
    crop_fr: "Courgette, Melon, Concombre, Rosier, Mangue",
    remedy_name: "Diluted Skimmed Milk Spray (10% or 40%)",
    remedy_name_fr: "Lait écrémé (pulvérisation à 10% ou 40%)",
    ingredients: ["Skimmed cow milk", "Water"],
    ingredients_fr: ["Lait de vache écrémé", "Eau"],
    preparation_steps: [
      "Mix skimmed milk with water in the following ratios: 1 volume of milk for 9 volumes of water (10%) or 4 volumes of milk for 6 volumes of water (40%)."
    ],
    preparation_steps_fr: [
      "Mélanger le lait écrémé avec de l'eau dans les proportions suivantes : 1 volume de lait pour 9 volumes d'eau (10%) ou 4 volumes de lait pour 6 volumes d'eau (40%)."
    ],
    application_steps: [
      "Spray the solution on leaves, covering both sides.",
      "Apply preventively or as soon as the first symptoms appear.",
      "Renew the application weekly."
    ],
    application_steps_fr: [
      "Pulvériser la solution sur les feuilles, en couvrant les deux faces.",
      "Appliquer de manière préventive ou dès l'apparition des premiers symptômes.",
      "Renouveler l'application toutes les semaines."
    ],
    duration_days: "Until symptoms disappear",
    duration_days_fr: "Jusqu'à disparition des symptômes",
    precautions: "Use skimmed milk; whole milk can clog the sprayer.",
    precautions_fr: "Utiliser du lait écrémé ; le lait entier peut obstruer le pulvérisateur.",
    scientific_source: "ScienceDirect milk spray powdery mildew study (ScienceDirect ID: 290145)",
    source_url: "https://www.sciencedirect.com/science/article/pii/S0261219499000456"
  },
  {
    id: "remedy-m7",
    disease_id: "M7",
    disease_name: "Root Rot and Damping-off",
    disease_name_fr: "Pourriture des Racines et Fonte des Semis (Damping-off)",
    crop: "Tomato, Eggplant, Pepper, Cucumber, Tobacco",
    crop_fr: "Tomate, Aubergine, Piment, Concombre, Tabac (pépinières)",
    remedy_name: "Turmeric and/or Ginger Root Extract",
    remedy_name_fr: "Extrait de Curcuma (Curcuma longa) et/ou de Gingembre (Zingiber officinale)",
    ingredients: ["Fresh Turmeric or Ginger rhizomes", "Water"],
    ingredients_fr: ["Rhizomes frais de Curcuma ou de Gingembre", "Eau"],
    preparation_steps: [
      "Grind the turmeric or ginger rhizomes into a paste.",
      "Mix the paste with water (e.g., 20 g of rhizome for 1 liter of water).",
      "Let macerate for 24 hours.",
      "Filter the solution."
    ],
    preparation_steps_fr: [
      "Broyer les rhizomes de curcuma ou de gingembre pour obtenir une pâte.",
      "Mélanger la pâte avec de l'eau (par exemple, 20 g de rhizome pour 1 litre d'eau).",
      "Laisser macérer pendant 24 heures.",
      "Filtrer la solution."
    ],
    application_steps: [
      "Apply the solution by watering at the base of the plants (in nurseries) or as a foliar spray.",
      "Apply before sowing or as soon as the first symptoms appear."
    ],
    application_steps_fr: [
      "Appliquer la solution en arrosage au pied des plants (en pépinière) ou en pulvérisation foliaire.",
      "Appliquer avant le semis ou dès l'apparition des premiers symptômes."
    ],
    duration_days: "Until transplantation",
    duration_days_fr: "Jusqu'à la transplantation",
    precautions: "Test on a small batch of seeds before widespread application.",
    precautions_fr: "Tester sur un petit lot de semences avant une application généralisée.",
    scientific_source: "Zingiber and Curcuma antifungal activity against Pythium damping-off (CQVIP Study)",
    source_url: "http://qikan.cqvip.com/Qikan/Article/Detail?id=37525414"
  },
  {
    id: "remedy-m8",
    disease_id: "M8",
    disease_name: "Bacterial Wilt of Pepper",
    disease_name_fr: "Flétrissement Bactérien du Piment",
    crop: "Pepper, Tomato, Potato, Eggplant",
    crop_fr: "Piment, Tomate, Pomme de terre, Aubergine",
    remedy_name: "Lamiaceae Family Plant Extracts",
    remedy_name_fr: "Extraits de plantes de la famille des Lamiacées",
    ingredients: ["Lamiaceae plants (mint, basil, rosemary, thyme, etc.)", "Water or extraction solvent"],
    ingredients_fr: ["Plantes de la famille des Lamiacées (ex: menthe, basilic, romarin, thym, etc.)", "Eau ou solvant d'extraction"],
    preparation_steps: [
      "Grind the leaves and stems of Lamiaceae family plants.",
      "Mix with water (or a solvent like methanol or acetone).",
      "Let macerate.",
      "Filter the solution."
    ],
    preparation_steps_fr: [
      "Broyer les feuilles et les tiges des plantes de la famille des Lamiacées.",
      "Mélanger avec de l'eau (ou un solvant comme le méthanol ou l'acétone).",
      "Laisser macérer.",
      "Filtrer la solution."
    ],
    application_steps: [
      "Spray the extract on pepper plants.",
      "Apply preventively or as soon as wilt symptoms appear.",
      "Renew the application regularly."
    ],
    application_steps_fr: [
      "Pulvériser l'extrait sur les plants de piment.",
      "Appliquer de manière préventive ou dès l'apparition des symptômes de flétrissement.",
      "Renouveler l'application."
    ],
    duration_days: "Until symptoms disappear",
    duration_days_fr: "Jusqu'à disparition des symptômes",
    precautions: "Efficacy can vary depending on the specific Lamiaceae species used.",
    precautions_fr: "L'efficacité peut varier selon les espèces de Lamiacées utilisées.",
    scientific_source: "Lamiaceae species biocontrol agents for Ralstonia (PubMed: 3291054)",
    source_url: "https://pubmed.ncbi.nlm.nih.gov/3291054/"
  },
  {
    id: "remedy-m9",
    disease_id: "M9",
    disease_name: "Rust of Wheat and Coffee",
    disease_name_fr: "Rouille du Blé et du Café",
    crop: "Wheat, Coffee, Corn",
    crop_fr: "Blé, Café, Maïs",
    remedy_name: "Chili and Garlic Extract",
    remedy_name_fr: "Extrait de Piment (Capsicum) et d'Ail",
    ingredients: ["Hot chili (Capsicum spp.) (50g)", "Garlic (50g)", "Liquid soap (1 tablespoon)", "Water (1 liter)"],
    ingredients_fr: ["Piment fort (Capsicum spp.) (50 g)", "Ail (50 g)", "Savon liquide (1 cuillère à soupe)", "Eau (1 litre)"],
    preparation_steps: [
      "Grind chili and garlic together.",
      "Mix with water and let rest for 24 hours.",
      "Add liquid soap and filter.",
      "Dilute 1 part of this mixture in 5 parts of water before use."
    ],
    preparation_steps_fr: [
      "Broyer le piment et l'ail ensemble.",
      "Mélanger avec l'eau et laisser reposer 24 heures.",
      "Ajouter le savon liquide et filtrer.",
      "Diluer 1 part de ce mélange dans 5 parts d'eau avant utilisation."
    ],
    application_steps: [
      "Spray the diluted solution on infected leaves and stems.",
      "Apply preventively or as soon as the first rust pustules appear.",
      "Renew the application regularly."
    ],
    application_steps_fr: [
      "Pulvériser la solution diluée sur les feuilles et les tiges infectées.",
      "Appliquer de manière préventive ou dès l'apparition des premières pustules de rouille.",
      "Renouveler l'application."
    ],
    duration_days: "Until symptoms disappear",
    duration_days_fr: "Jusqu'à disparition des symptômes",
    precautions: "Test on a small area first. High concentrations can burn the leaves.",
    precautions_fr: "Tester sur une petite surface avant une application généralisée. Les fortes concentrations peuvent brûler les feuilles.",
    scientific_source: "Garlic and chili botanicals indigenous crop protection (PubMed: 1204859)",
    source_url: "https://pubmed.ncbi.nlm.nih.gov/1204859/"
  },
  {
    id: "remedy-m10",
    disease_id: "M10",
    disease_name: "Fusarium Wilt of Banana (Panama Disease)",
    disease_name_fr: "Flétrissement Fusarien du Bananier (Panama Disease)",
    crop: "Banana",
    crop_fr: "Bananier (Musa spp.)",
    remedy_name: "Cinnamon Essential Oil Emulsion",
    remedy_name_fr: "Huile essentielle de Cannelle (Cinnamomum zeylanicum)",
    ingredients: ["Cinnamon essential oil", "Mild liquid soap (emulsifier)", "Water"],
    ingredients_fr: ["Huile essentielle de cannelle", "Savon doux (émulsifiant)", "Eau"],
    preparation_steps: [
      "Emulsify 1 ml of cinnamon essential oil with a drop of mild soap.",
      "Mix with 1 liter of water to obtain a 0.1% concentration."
    ],
    preparation_steps_fr: [
      "Émulsionner 1 ml d'huile essentielle de cannelle avec une goutte de savon doux.",
      "Mélanger avec 1 litre d'eau pour obtenir une concentration de 0,1%."
    ],
    application_steps: [
      "Apply by watering at the base of the plant (200 ml per plant) or spray on the trunk base.",
      "Apply preventively.",
      "Renew the application regularly."
    ],
    application_steps_fr: [
      "Appliquer en arrosage au pied (200 ml par plant) ou en pulvérisation sur la base du tronc.",
      "Appliquer de manière préventive.",
      "Renouveler l'application régulièrement."
    ],
    duration_days: "Until the end of the growing season",
    duration_days_fr: "Jusqu'à la fin de la saison",
    precautions: "Do not exceed the 0.1% concentration to avoid risk of phytotoxicity.",
    precautions_fr: "Ne pas dépasser la concentration de 0,1% ; risque de phytotoxicité.",
    scientific_source: "Inhibitory activity of cinnamon essential oils on Fusarium oxysporum (UM Study)",
    source_url: "https://doi.org/10.11113/jt.v78.9663"
  }
];

export const MOCK_SUPPLIERS: Supplier[] = [
  {
    id: "supplier-1",
    name: "Coopérative Bio-Samba (Cotonou)",
    address: "Secteur Gbégamey, Avenue Jean-Paul II, Cotonou, Bénin",
    phone: "+229 21 30 11 22",
    latitude: 6.3654,
    longitude: 2.4183,
    product_types: ["Remèdes naturels", "Engrais organiques", "Semences locales"]
  },
  {
    id: "supplier-2",
    name: "Agro-Ecologie Sud (Porto-Novo)",
    address: "Boulevard de l'Ouémé, Porto-Novo, Bénin",
    phone: "+229 20 22 45 88",
    latitude: 6.4969,
    longitude: 2.6289,
    product_types: ["Extraits de Neem", "Pépinière bio", "Intrants certifiés"]
  },
  {
    id: "supplier-3",
    name: "Maison du Neem et de la Prêle (Parakou)",
    address: "Quartier Zongo, près du grand marché, Parakou, Bénin",
    phone: "+229 23 61 02 81",
    latitude: 9.3372,
    longitude: 2.6303,
    product_types: ["Feuilles de Neem en poudre", "Purins concentrés"]
  },
  {
    id: "supplier-4",
    name: "Bénin Bio-Solutions (Abomey-Calavi)",
    address: "Route de l'IITA, Abomey-Calavi, Bénin",
    phone: "+229 21 04 12 04",
    latitude: 6.4481,
    longitude: 2.3557,
    product_types: ["Compost biologique", "Savons noirs", "Conseils agronomiques"]
  },
  {
    id: "supplier-5",
    name: "Djougou Bio-Intrants (Djougou)",
    address: "Route de Natitingou, Djougou, Bénin",
    phone: "+229 23 51 19 90",
    latitude: 9.7085,
    longitude: 1.6661,
    product_types: ["Feuilles d'eucalyptus", "Bicarbonate agricole", "Remèdes bio"]
  }
];

export interface ChemicalProduct {
  id: string;
  disease_id: 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7' | 'M8' | 'M9' | 'M10';
  product_name: string;
  product_name_fr: string;
  active_substance: string;
  active_substance_en: string;
  commercial_brands: string[];
  dosage: string;
  dosage_fr: string;
  application_frequency: string;
  application_frequency_fr: string;
  safety_period_days: number;
  toxicity_level: string;
  toxicity_level_fr: string;
  scientific_source?: string;
}

export const CHEMICAL_PRODUCTS_DATA: ChemicalProduct[] = [
  {
    id: "chem-m1",
    disease_id: "M1",
    product_name: "Mancozeb-based Fungicide",
    product_name_fr: "Fongicide à base de Manèbe",
    active_substance: "Mancozèbe (80%)",
    active_substance_en: "Mancozeb (80%)",
    commercial_brands: ["Mancozan", "Dithane M-45", "Mancostar"],
    dosage: "40g per 15L of water (backpack sprayer)",
    dosage_fr: "40 g pour 15 L d'eau (pulvérisateur à dos)",
    application_frequency: "Apply at first symptoms, repeat every 7 days. Limit to 4 applications per season.",
    application_frequency_fr: "Pulvérisation foliaire, en couvrant uniformément toutes les parties de la plante. Appliquer dès l'apparition des premiers symptômes, renouveler tous les 7 jours. Limiter à 4 applications par saison. Délai avant récolte : 7 jours.",
    safety_period_days: 7,
    toxicity_level: "Moderate",
    toxicity_level_fr: "Modéré",
    scientific_source: "ECOWAS Pesticides Catalog"
  },
  {
    id: "chem-m2",
    disease_id: "M2",
    product_name: "Mancozeb or Chlorothalonil Product",
    product_name_fr: "Produit à base de Mancozèbe ou de Chlorothalonil",
    active_substance: "Mancozèbe, Chlorothalonil",
    active_substance_en: "Mancozeb, Chlorothalonil",
    commercial_brands: ["Dithane M-45", "Chlorothalonil 75 WP", "Mancostar"],
    dosage: "40g per 15L of water for Mancozeb",
    dosage_fr: "Suivre les recommandations (généralement 40 g pour 15 L d'eau pour le Mancozèbe)",
    application_frequency: "Foliar spray. Apply every 7 to 14 days. Safety period: 7 days (Mancozeb), 14 days (Chlorothalonil). Alternate fungicides.",
    application_frequency_fr: "Pulvérisation foliaire, couvrir toutes les surfaces des feuilles. Appliquer tous les 7 à 14 jours. Délai avant récolte : 7 jours (Mancozèbe), 14 jours (Chlorothalonil). Alterner pour éviter les résistances.",
    safety_period_days: 7,
    toxicity_level: "Moderate",
    toxicity_level_fr: "Modéré",
    scientific_source: "Sahel Pesticides Register"
  },
  {
    id: "chem-m3",
    disease_id: "M3",
    product_name: "Copper Oxychloride Fungicide",
    product_name_fr: "Callicuivre 50 WP, Nordox 75 WG",
    active_substance: "Oxychlorure de cuivre (50%)",
    active_substance_en: "Copper Oxychloride (50%)",
    commercial_brands: ["Callicuivre 50 WP", "Nordox 75 WG", "Coprantol"],
    dosage: "50g per 15L of water",
    dosage_fr: "50 g pour 15 L d'eau",
    application_frequency: "Foliar spray, covering all parts. Every 10 to 14 days maximum. Stop 14 days before harvest.",
    application_frequency_fr: "Pulvérisation foliaire, en couvrant uniformément toutes les parties de la plante. Tous les 10 à 14 jours maximum. Arrêter 14 jours avant la récolte.",
    safety_period_days: 14,
    toxicity_level: "High",
    toxicity_level_fr: "Élevé",
    scientific_source: "Sahelian Pesticides Committee (CSP)"
  },
  {
    id: "chem-m4",
    disease_id: "M4",
    product_name: "Mancozeb 80% WP",
    product_name_fr: "Dithane M-45, Mancozan",
    active_substance: "Mancozèbe (80%)",
    active_substance_en: "Mancozeb (80%)",
    commercial_brands: ["Dithane M-45", "Mancozan", "Mancostar"],
    dosage: "40g per 15L of water",
    dosage_fr: "40 g pour 15 L d'eau",
    application_frequency: "Foliar spray, covering all parts. Apply at first symptoms, repeat every 7 to 10 days. Limit to 4 applications per season. Safety: 7 days.",
    application_frequency_fr: "Pulvérisation foliaire, couvrir toutes les parties de la plante. Appliquer dès l'apparition des symptômes, renouveler tous les 7 à 10 jours. Limiter à 4 applications par saison. Délai avant récolte : 7 jours.",
    safety_period_days: 7,
    toxicity_level: "Moderate",
    toxicity_level_fr: "Modéré",
    scientific_source: "Sahelian Pesticides Committee (CSP)"
  },
  {
    id: "chem-m5",
    disease_id: "M5",
    product_name: "Systemic Metalaxyl-M & Mancozeb Mix",
    product_name_fr: "Ridomil Gold MZ, Metaxan",
    active_substance: "Métalaxyl-M (4%) + Mancozèbe (64%)",
    active_substance_en: "Metalaxyl-M (4%) + Mancozeb (64%)",
    commercial_brands: ["Ridomil Gold MZ", "Metaxan", "Galben"],
    dosage: "50g per 15L of water",
    dosage_fr: "50 g pour 15 L d'eau",
    application_frequency: "Foliar spray, covering all parts. Apply preventively or curatively at first signs. Repeat once after 10 days. Safety: 10 days.",
    application_frequency_fr: "Pulvérisation foliaire, en couvrant uniformément toutes les parties de la plante. Appliquer en préventif ou curatif dès les premiers signes de mildiou. Répéter une fois après 10 jours. Délai avant récolte : 10 jours.",
    safety_period_days: 10,
    toxicity_level: "High",
    toxicity_level_fr: "Élevé",
    scientific_source: "ECOWAS Pesticides Catalog"
  },
  {
    id: "chem-m6",
    disease_id: "M6",
    product_name: "Sulfur-based Fungicide",
    product_name_fr: "Kumulus DF, Microthiol",
    active_substance: "Soufre (80%)",
    active_substance_en: "Sulfur (80%)",
    commercial_brands: ["Kumulus DF", "Microthiol"],
    dosage: "40g per 15L of water",
    dosage_fr: "40 g pour 15 L d'eau",
    application_frequency: "Foliar spray. Apply preventively every 10 days. Do not use at temperatures above 30°C. Safety: 7 days.",
    application_frequency_fr: "Pulvérisation foliaire, en couvrant uniformément toutes les parties de la plante. Appliquer en préventif tous les 10 jours. Ne pas utiliser à des températures supérieures à 30°C. Délai avant récolte : 7 jours.",
    safety_period_days: 7,
    toxicity_level: "Moderate",
    toxicity_level_fr: "Modéré",
    scientific_source: "ECOWAS Pesticides Catalog"
  },
  {
    id: "chem-m7",
    disease_id: "M7",
    product_name: "Thiram or Metalaxyl seed protection",
    product_name_fr: "Thiram 75 WS, Apron XL",
    active_substance: "Thiram, Métalaxyl",
    active_substance_en: "Thiram, Metalaxyl",
    commercial_brands: ["Thiram 75 WS", "Apron XL"],
    dosage: "3g of Thiram per kg of seeds",
    dosage_fr: "3 g de Thiram par kg de semences, ou traitement liquide selon les recommandations.",
    application_frequency: "Seed treatment before sowing, or soil watering in nurseries. One application. Safety period: N/A.",
    application_frequency_fr: "Traitement des semences avant le semis, ou arrosage du substrat en pépinière. Une application avant le semis. Délai avant récolte : Sans objet (traitement de semences).",
    safety_period_days: 0,
    toxicity_level: "High",
    toxicity_level_fr: "Élevé",
    scientific_source: "Sahelian Pesticides Committee (CSP)"
  },
  {
    id: "chem-m8",
    disease_id: "M8",
    product_name: "Copper-based Products",
    product_name_fr: "Produits à base de cuivre (ex: Callicuivre, Nordox)",
    active_substance: "Oxychlorure de cuivre, Hydroxyde de cuivre",
    active_substance_en: "Copper Oxychloride, Copper Hydroxide",
    commercial_brands: ["Callicuivre 50 WP", "Nordox 75 WG"],
    dosage: "50g per 15L of water (copper oxychloride)",
    dosage_fr: "50 g pour 15 L d'eau (oxychlorure de cuivre)",
    application_frequency: "Foliar spray. Every 7 to 10 days. Safety period: 14 days. Bacteria can develop resistance; alternate methods.",
    application_frequency_fr: "Pulvérisation foliaire. Tous les 7 à 10 jours. Délai avant récolte : 14 jours. Les bactéries peuvent développer des résistances. Alterner avec d'autres méthodes de lutte.",
    safety_period_days: 14,
    toxicity_level: "High",
    toxicity_level_fr: "Élevé",
    scientific_source: "Sahel Pesticides Committee (CSP)"
  },
  {
    id: "chem-m9",
    disease_id: "M9",
    product_name: "Triazole Systemic Fungicide",
    product_name_fr: "Folicur 250 EC, Tebushield",
    active_substance: "Tébuconazole (250 g/L)",
    active_substance_en: "Tebuconazole (250 g/L)",
    commercial_brands: ["Folicur 250 EC", "Tebushield", "Orius"],
    dosage: "15ml per 15L of water",
    dosage_fr: "15 ml pour 15 L d'eau",
    application_frequency: "Foliar spray. Apply once at early vegetative stage or on rust detection. Highly toxic to aquatic life. Safety: 21 days.",
    application_frequency_fr: "Pulvérisation foliaire. Appliquer une fois au stade végétatif précoce ou dès la détection de la rouille. Très toxique pour les milieux aquatiques. Délai avant récolte : 21 jours.",
    safety_period_days: 21,
    toxicity_level: "High",
    toxicity_level_fr: "Élevé",
    scientific_source: "ECOWAS Pesticides Catalog"
  },
  {
    id: "chem-m10",
    disease_id: "M10",
    product_name: "Carbendazim-based Fungicide",
    product_name_fr: "Produits à base de Carbendazime (ex: Bavistin)",
    active_substance: "Carbendazime (50%)",
    active_substance_en: "Carbendazim (50%)",
    commercial_brands: ["Bavistin", "Carbendazim 50 WP"],
    dosage: "25g per 15L of water",
    dosage_fr: "25 g pour 15 L d'eau",
    application_frequency: "Water base or spray base of trunk. Maximum 2 applications per crop cycle. Safety period: 14 days.",
    application_frequency_fr: "Arrosage au pied ou pulvérisation à la base du tronc. Maximum 2 applications par cycle cultural. Délai avant récolte : 14 jours.",
    safety_period_days: 14,
    toxicity_level: "High",
    toxicity_level_fr: "Élevé",
    scientific_source: "CSP Approved Catalog"
  }
];
