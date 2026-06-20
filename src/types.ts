/**
 * AgriScan IA - TypeScript Type Definitions & Seed Data
 */

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  country: string | null;
  region: string | null;
  local_language: 'fr' | 'bm' | 'en' | 'fon' | 'yo';
  crops: string[];
  latitude: number | null;
  longitude: number | null;
  created_at?: string;
  role?: 'agriculteur' | 'ong' | 'admin';
  organization_name?: string | null; // e.g. "Association des Maraîchers du Kadiogo"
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
  disease_name_bm: string;
  crop: 'Tomato' | 'Corn' | 'Potato';
  crop_fr: 'Tomate' | 'Maïs' | 'Pomme de terre';
  
  remedy_name: string;
  remedy_name_fr: string;
  remedy_name_bm: string;
  
  ingredients: string[];
  ingredients_fr: string[];
  ingredients_bm: string[];
  
  preparation_steps: string[];
  preparation_steps_fr: string[];
  preparation_steps_bm: string[];
  
  application_steps: string[];
  application_steps_fr: string[];
  application_steps_bm: string[];
  
  duration_days: string;
  duration_days_fr: string;
  duration_days_bm: string;
  
  precautions: string;
  precautions_fr: string;
  precautions_bm: string;
  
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
  // Extended fields for automated agricultural flows:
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
  local_language?: 'fr' | 'bm' | 'en'; // Local preferred language for vocal guide override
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
 * Pre-translated to English, French, and Bambara
 */
export const REMEDIES_DATA: Remedy[] = [
  {
    id: "remedy-m1",
    disease_id: "M1",
    disease_name: "Bacterial Spot (Tomato)",
    disease_name_fr: "Gale Bactérienne (Tomate)",
    disease_name_bm: "Tomato Bana kulu (Tomato bacterial spot)",
    crop: "Tomato",
    crop_fr: "Tomate",
    remedy_name: "Aqueous Eucalyptus Leaf Extract",
    remedy_name_fr: "Extrait Aqueux de Feuilles d'Eucalyptus",
    remedy_name_bm: "Eucalyptus fura dji suma",
    ingredients: ["15g dried Eucalyptus leaves", "1 liter of water"],
    ingredients_fr: ["15g de feuilles d'Eucalyptus séchées", "1 litre d'eau courante"],
    ingredients_bm: ["Eucalyptus bulu dja mabuya gramme 15", "Dji litiri kelen"],
    preparation_steps: [
      "Boil the leaves in water for 15 minutes.",
      "Let cool and strain the liquid using a clean cloth."
    ],
    preparation_steps_fr: [
      "Faites bouillir les feuilles d'eucalyptus dans l'eau pendant 15 minutes.",
      "Laissez refroidir complètement puis filtrez le liquide avec un tissu propre."
    ],
    preparation_steps_bm: [
      "Eucalyptus furaw biri dji la, a tèmè tula miniti 15.",
      "A to a ka suma, o kofe a fita ni fani saniya len ye."
    ],
    application_steps: [
      "Spray the solution onto both sides of the infected leaves.",
      "Repeat every 7 days."
    ],
    application_steps_fr: [
      "Pulvérisez la solution sur les deux faces des feuilles infectées.",
      "Répétez l'application tous les 7 jours."
    ],
    application_steps_bm: [
      "O dji foni bana fura bulu can fla bɛɛ la.",
      "A kɛ tile wolonwula o tile wolonwula."
    ],
    duration_days: "21 days",
    duration_days_fr: "21 jours",
    duration_days_bm: "Tile mugan ni kelen",
    precautions: "Test on a small area or single branch before widespread application.",
    precautions_fr: "Tester sur une petite zone ou une seule branche avant d'appliquer sur tout le champ.",
    precautions_bm: "A koro a dɔoni kɛ yan tɛmɛsiri kelen san k'a diala senɛ-furu bɛɛ la.",
    scientific_source: "DOI: 10.1016/j.jip.2020.107381",
    source_url: "https://doi.org/10.1016/j.jip.2020.107381"
  },
  {
    id: "remedy-m2",
    disease_id: "M2",
    disease_name: "Early Blight (Tomato)",
    disease_name_fr: "Alternariose (Tomate)",
    disease_name_bm: "Tomato Bana fɔlɔ (Tomato early blight)",
    crop: "Tomato",
    crop_fr: "Tomate",
    remedy_name: "Neem Leaf Extract (Neem)",
    remedy_name_fr: "Extrait de Feuilles de Margousier (Neem)",
    remedy_name_bm: "Neem fura dji kumu",
    ingredients: ["100g fresh Neem leaves", "1 liter of water"],
    ingredients_fr: ["100g de feuilles de Neem fraîches", "1 litre d'eau de puits ou de pluie"],
    ingredients_bm: ["Neem bulu kènè gramme 100", "Dji litiri kelen"],
    preparation_steps: [
      "Crush the fresh Neem leaves into a fine paste.",
      "Macerate in water for 24 hours in a shaded place.",
      "Strain the green liquid carefully."
    ],
    preparation_steps_fr: [
      "Broyez finement les feuilles fraîches de Neem en une pâte.",
      "Laisser macérer dans l'eau pendant 24 heures à l'abri du soleil.",
      "Filtrez soigneusement pour obtenir un liquide vert limpide."
    ],
    preparation_steps_bm: [
      "Neem bulu kènè soso ka nugu.",
      "A bila dji la tile kelen (leredi 24) tile dula duman la.",
      "A sègri saniya la ka dji djoro kelen sɔrɔ."
    ],
    application_steps: [
      "Spray onto the crop thoroughly, especially on the lower leaves.",
      "Repeat every 5 days."
    ],
    application_steps_fr: [
      "Pulvérisez abondamment sur tout le plant, en insistant sur le bas des tiges.",
      "Répétez tous les 5 jours d'intervalle."
    ],
    application_steps_bm: [
      "A foni fura bulu flan bɛɛ kan, sankan fura dugumaye.",
      "A kɛ tile loorula o tile loorula."
    ],
    duration_days: "25 days",
    duration_days_fr: "25 jours",
    duration_days_bm: "Tile mugan ni looru",
    precautions: "Best applied in late afternoon to avoid leaf scorching by the sun.",
    precautions_fr: "Appliquer de préférence en fin d'après-midi pour éviter que le soleil ne brûle les feuilles humides.",
    precautions_bm: "A kɛ wula fana fura bana sun ye katugu tile bɛ se ka fura bulu djan.",
    scientific_source: "DOI: 10.1016/j.cropro.2019.104906",
    source_url: "https://doi.org/10.1016/j.cropro.2019.104906"
  },
  {
    id: "remedy-m3",
    disease_id: "M3",
    disease_name: "Late Blight (Tomato)",
    disease_name_fr: "Mildiou de la Tomate",
    disease_name_bm: "Tomato blon-blon bana (Tomato late blight)",
    crop: "Tomato",
    crop_fr: "Tomate",
    remedy_name: "Baking Soda & Vinegar Mix",
    remedy_name_fr: "Mélange de Bicarbonate et de Vinaigre",
    remedy_name_bm: "Soda sogo ni dji kumu fura",
    ingredients: ["1kg baking soda", "1 liter of white vinegar", "10 liters of water"],
    ingredients_fr: ["1kg de bicarbonate de soude", "1 litre de vinaigre blanc d'agrumes", "10 litres d'eau"],
    ingredients_bm: ["Bicarbonate kilo kelen", "Vinaigre litiri kelen", "Dji litiri tan"],
    preparation_steps: [
      "Dilute the baking soda and white vinegar into the 10 liters of water.",
      "Stir gently until the bubbling ceases completely."
    ],
    preparation_steps_fr: [
      "Diluez le bicarbonate de soude et le vinaigre blanc dans les 10 litres d'eau.",
      "Mélangez doucement jusqu'à l'arrêt complet de la réaction effervescente."
    ],
    preparation_steps_bm: [
      "Bicarbonate ni vinaigre dumu dji litiri tan la.",
      "A dɔni kɛ nɛnɛ sani k'a la kɛni munu-munu tilen."
    ],
    application_steps: [
      "Apply immediately after high-humidity events or rain showers.",
      "Repeat every 10 days."
    ],
    application_steps_fr: [
      "Appliquez immédiatement après de fortes pluies ou des périodes de haute humidité.",
      "Répétez l'application tous les 10 jours."
    ],
    application_steps_bm: [
      "A foni sandji gban la walima ni san dèmèn kɛnyɛ run nugu.",
      "A kɛ tile tan o tile tan."
    ],
    duration_days: "20 days",
    duration_days_fr: "20 jours",
    duration_days_bm: "Tile mugan",
    precautions: "Do not exceed recommended dose as vinegar is highly acidic.",
    precautions_fr: "Ne pas dépasser les doses prescrites, car le vinaigre blanc peut agresser le feuillage.",
    precautions_bm: "Kana vinaigre caia katugu dji kumu bɛ se ka kologwun fura.",
    scientific_source: "Agroreview Field Study 2022",
    source_url: "https://doi.org/10.1016/j.cropro.2019.104906"
  },
  {
    id: "remedy-m4",
    disease_id: "M4",
    disease_name: "Leaf Mold (Tomato)",
    disease_name_fr: "Moisissure Olive (Tomate)",
    disease_name_bm: "Tomato fura mugu-mugu bana",
    crop: "Tomato",
    crop_fr: "Tomate",
    remedy_name: "Horsetail Purine & Baking Soda",
    remedy_name_fr: "Purin de Prêle et Bicarbonate",
    remedy_name_bm: "Prêle fura bara ni soda mixi",
    ingredients: ["1kg fresh horsetail", "10 liters of water", "2 tablespoons of baking soda"],
    ingredients_fr: ["1kg de prêle fraîche des champs", "10 litres d'eau", "2 cuillères à soupe de bicarbonate"],
    ingredients_bm: ["Prêle bulu kilo kelen", "Dji litiri tan", "Bicarbonate tami fla"],
    preparation_steps: [
      "Boil the horsetail in 10 liters of water for 1 hour.",
      "Let steep for 24 hours, filter the broth, then dissolve the baking soda."
    ],
    preparation_steps_fr: [
      "Faire bouillir la prêle dans les 10 litres d'eau pendant 1 heure.",
      "Laissez infuser pendant 24 heures, filtrez puis ajoutez le bicarbonate de soude."
    ],
    preparation_steps_bm: [
      "Prêle biri dji litiri tan ni leredi kelen.",
      "To a ka ta tile kelen fɛ nugu k'a sègri k'a bicarbonate la."
    ],
    application_steps: [
      "Foliar spray especially in greenhouse or dense canopies.",
      "Apply every 7 days."
    ],
    application_steps_fr: [
      "Pulvérisez sur le feuillage, particulièrement sous abri ou zones denses.",
      "Appliquez tous les 7 jours."
    ],
    application_steps_bm: [
      "A foni kɛ fura bulu can fla djorɔ, k'a can fura fula bɛɛ bulu.",
      "A kɛ tile wolonwula o tile wolonwula."
    ],
    duration_days: "14 days",
    duration_days_fr: "14 jours",
    duration_days_bm: "Tile tan ni naan",
    precautions: "Assure good air aeration in the fields.",
    precautions_fr: "Assurer une bonne aération des cultures en éliminant les branches inférieures.",
    precautions_bm: "Fo ka senɛ-furu can ya dji tilɛ fo fura bulu daka can ka dun.",
    scientific_source: "DOI: 10.1111/j.1365-3059.2005.01300.x",
    source_url: "https://doi.org/10.1111/j.1365-3059.2005.01300.x"
  },
  {
    id: "remedy-m5",
    disease_id: "M5",
    disease_name: "Septoria Leaf Spot (Tomato)",
    disease_name_fr: "Septoriose (Tomate)",
    disease_name_bm: "Tomato septoriose bana (Septoria)",
    crop: "Tomato",
    crop_fr: "Tomate",
    remedy_name: "Fermented Nettle Purine",
    remedy_name_fr: "Purin d'Ortie Fermenté",
    remedy_name_bm: "Ortie fura koronin djirami bura",
    ingredients: ["1kg fresh nettles", "10 liters of rainwater"],
    ingredients_fr: ["1kg d'orties fraîches concassées", "10 litres d'eau de pluie ou de puits"],
    ingredients_bm: ["Ortie fura kènè kilo kelen", "Sandji dji litiri tan"],
    preparation_steps: [
      "Macerate active nettles in a plastic container of rainwater for 5 to 10 days.",
      "Stir once daily until bubbles disappear, signifying fermentation complete.",
      "Dilute 1 part extract to 10 parts plain water."
    ],
    preparation_steps_fr: [
      "Macérer les orties dans un grand seau en plastique contenant l'eau de pluie pendant 5 à 10 jours.",
      "Mélangez une fois par jour jusqu'à disparition des bulles de fermentation.",
      "Diluez à hauteur de 10% (1 litre de purin pour 10 litres d'eau) avant vaporisation."
    ],
    preparation_steps_bm: [
      "Ortie fura dji tora seau gban munu plastik la tile looru fo tile tan.",
      "A can munu tile o tile fo boko-boko dji ka dabila.",
      "A diluer dji kènè na (litiri kelen duman litiri tan la)."
    ],
    application_steps: [
      "Apply as a foliar mist in quiet wind conditions.",
      "Repeat every 7 days."
    ],
    application_steps_fr: [
      "Vaporisez sous forme de fine brume par temps calme sans vent.",
      "Répétez tous les 7 jours."
    ],
    application_steps_bm: [
      "A foni fine-fine suli duman ye ni fɔy kɛrɛ la tile saniya fɛ.",
      "A kɛ tile wolonwula o tile wolonwula."
    ],
    duration_days: "21 days",
    duration_days_fr: "21 jours",
    duration_days_bm: "Tile mugan ni kelen",
    precautions: "Never use metal containers for fermentation as nettle acids corrode them.",
    precautions_fr: "N'utilisez jamais de récipients métalliques pour la fermentation car les acides corrodent le métal.",
    precautions_bm: "Kana seau nɛgɛ-ma kɛ fermentation la katugu kumu bɛ nɛgɛ tinian.",
    scientific_source: "INRA Validated Traditional Method",
    source_url: "https://www.inrae.fr"
  },
  {
    id: "remedy-m6",
    disease_id: "M6",
    disease_name: "Common Rust (Corn)",
    disease_name_fr: "Rouille Commune (Maïs)",
    disease_name_bm: "Maïs to nion bana (Maïs rust)",
    crop: "Corn",
    crop_fr: "Maïs",
    remedy_name: "Neem Decoction & Soil Black Soap",
    remedy_name_fr: "Décoction de Neem et Savon Noir",
    remedy_name_bm: "Neem decoction ni safine-fin fura",
    ingredients: ["1kg Neem leaves", "5 liters of water", "2 tablespoons of organic black soap"],
    ingredients_fr: ["1kg de feuilles de Neem", "5 litres d'eau", "2 cuillères à soupe de savon noir liquide"],
    ingredients_bm: ["Neem bulu kilo kelen", "Dji litiri looru", "Safine-fin gbe tami fla"],
    preparation_steps: [
      "Boil the Neem leaves in 5 liters of water for 30 minutes.",
      "Allow to cool completely, filter, then stir in the black soap as an emulsifier."
    ],
    preparation_steps_fr: [
      "Bouillir les feuilles de Neem dans les 5 litres d'eau pendant 30 minutes.",
      "Laissez refroidir complètement, filtrez, puis ajoutez le savon noir pour l'adhérence."
    ],
    preparation_steps_bm: [
      "Neem bulu biri dji litiri looru la a ko tèmè leredi fla dɔni tile miniti 30.",
      "To a ka suma, sègri k'a safine-fin kɛ nugu a la."
    ],
    application_steps: [
      "Spray directly on the orange-spots corn leaves.",
      "Apply every 7 days."
    ],
    application_steps_fr: [
      "Pulvérisez directement sur les feuilles de Maïs présentant des taches de rouille.",
      "Appliquez tous les 7 jours."
    ],
    application_steps_bm: [
      "A foni maïs bulu lanyini kan munu la to-nion fura bɛ can yɛ.",
      "A kɛ tile wolonwula o tile wolonwula."
    ],
    duration_days: "28 days",
    duration_days_fr: "28 jours",
    duration_days_bm: "Tile mugan ni rani",
    precautions: "Best applied in wind-free conditions or early morning.",
    precautions_fr: "Appliquer de préférence tôt le matin par vent faible.",
    precautions_bm: "A foni sɔgɔma da-fɛ ni fèn tɛ munu kɛ.",
    scientific_source: "DOI: 10.1016/j.biocontrol.2018.06.012",
    source_url: "https://doi.org/10.1016/j.biocontrol.2018.06.012"
    },
    {
    id: "remedy-m7",
    disease_id: "M7",
    disease_name: "Northern Leaf Blight (Corn)",
    disease_name_fr: "Helminthosporiose du Maïs",
    disease_name_bm: "Maïs northern blight bana (Leaf blight)",
    crop: "Corn",
    crop_fr: "Maïs",
    remedy_name: "Compost & Clean Wood Ash Purine",
    remedy_name_fr: "Extrait de Compost et Cendres de Bois",
    remedy_name_bm: "Kompost ni bugu dolo djirami fura",
    ingredients: ["1kg premium organic compost", "1kg pure clean wood ash", "10 liters of water"],
    ingredients_fr: ["1kg de compost bien mûr", "1kg de cendres de bois de feu de cuisine", "10 litres d'eau"],
    ingredients_bm: ["Kompost saniya kilo kelen", "Bugu dolo duman kilo kelen", "Dji litiri tan"],
    preparation_steps: [
      "Incorporate mature compost and wood ash in 10 liters of water.",
      "Let steep for 48 hours, stirring occasionally, then strain through cloth filter."
    ],
    preparation_steps_fr: [
      "Mélangez le compost mûr et la cendre de bois tamisée dans les 10 litres d'eau.",
      "Laissez reposer pendant 48 heures en remuant parfois, puis filtrez à l'aide d'un linge fin."
    ],
    preparation_steps_bm: [
      "Kompost ni bugu dolo mixi dji litiri tan yɛ.",
      "A bila dji la leredi 48 tile fla dɔni, o kɔ a sègri."
    ],
    application_steps: [
      "Vaporize leaves thoroughly to modify the pH and block fungal replication.",
      "Apply every 8 days."
    ],
    application_steps_fr: [
      "Vaporisez abondamment sur le feuillage pour modifier le pH de surface et stopper le champignon.",
      "Appliquez tous les 8 jours."
    ],
    application_steps_bm: [
      "A foni fura bulu bɛɛ kan ka surface pH dɛmɛ ka foko funye kunko dabila.",
      "A kɛ tile segin o tile segin."
    ],
    duration_days: "24 days",
    duration_days_fr: "24 jours",
    duration_days_bm: "Tile mugan ni naan",
    precautions: "Filter very thoroughly to avoid blocking backpack sprayer nozzles.",
    precautions_fr: "Filtrez très finement pour ne pas boucher les buses de votre pulvérisateur dorsal.",
    precautions_bm: "A fita fin-fin saniya la ka bus foni dabila spray can bulu.",
    scientific_source: "AFJBS Study 2023",
    source_url: "https://www.afjbs.com"
  },
  {
    id: "remedy-m8",
    disease_id: "M8",
    disease_name: "Cercospora Leaf Spot (Corn)",
    disease_name_fr: "Cercosporiose du Maïs",
    disease_name_bm: "Maïs cercosporiose bana",
    crop: "Corn",
    crop_fr: "Maïs",
    remedy_name: "Ginger & Garlic Anti-fungal Extract",
    remedy_name_fr: "Extrait Antifongique d'Ail et de Gingembre",
    remedy_name_bm: "Nyamaku ni aï dji kumu fura",
    ingredients: ["100g fresh ginger root", "50g raw garlic bulbs", "1 liter of pure water"],
    ingredients_fr: ["100g de rhizomes de gingembre frais", "50g de gousses d'ail", "1 litre d'eau saine"],
    ingredients_bm: ["Nyamaku kènè gramme 100", "Aï bulu kènè gramme 50", "Dji litiri kelen"],
    preparation_steps: [
      "Crush and grind raw ginger and garlic together with a splash of water into a paste.",
      "Macerate paste in 1 liter of water for 48 hours, then strain through a fine mesh."
    ],
    preparation_steps_fr: [
      "Piler finement l'ail et le gingembre ensemble avec un filet d'eau pour former une pâte.",
      "Laissez macérer cette pâte dans le litre d'eau pendant 48 heures, puis filtrez."
    ],
    preparation_steps_bm: [
      "Nyamaku ni aï soso ka dugunyɛ nugu ni dji dɔoni.",
      "Komini dji bulu la leredi 48 tile fla, k'a sègri k'a furi bɛ dji la."
    ],
    application_steps: [
      "Spray at dawn before the sun dries the natural sulfur compounds.",
      "Repeat every 5 to 7 days."
    ],
    application_steps_fr: [
      "Pulvérisez tôt le matin à l'aube pour que le soleil ne dégrade pas les composés soufrés protecteurs.",
      "Répétez tous les 5 à 7 jours."
    ],
    application_steps_bm: [
      "A foni sɔgɔma da-fɛ kèlè tile ka a dji sukurumu sannya tila.",
      "A kɛ tile looru fo tile wolonwula can firi kelen."
    ],
    duration_days: "20 days",
    duration_days_fr: "20 jours",
    duration_days_bm: "Tile mugan",
    precautions: "Sulfur smells remain strong; wash hands with soap after spraying.",
    precautions_fr: "L'odeur de soufre naturel est très tenace; lavez-vous bien les mains après application.",
    precautions_bm: "Kumu gas suki ka gbe san firi kɔ, i to k'i bolo ko ni safine ye.",
    scientific_source: "PubMed ID: 32941654",
    source_url: "https://pubmed.ncbi.nlm.nih.gov/32941654"
  },
  {
    id: "remedy-m9",
    disease_id: "M9",
    disease_name: "Early Blight (Potato)",
    disease_name_fr: "Alternariose (Pomme de terre)",
    disease_name_bm: "Potato fura alternariose bana (Early blight)",
    crop: "Potato",
    crop_fr: "Pomme de terre",
    remedy_name: "Neem Leaf Fungal Extract",
    remedy_name_fr: "Extrait de Neem Antifongique des Tubercules",
    remedy_name_bm: "Neem bulu fura kumu potato ma",
    ingredients: ["100g fresh Neem leaves", "1 liter of water"],
    ingredients_fr: ["100g de feuilles de Neem fraîches", "1 litre d'eau"],
    ingredients_bm: ["Neem bulu kènè gramme 100", "Dji litiri kelen"],
    preparation_steps: [
      "Crush leaves into paste.",
      "Macerate in shade for 24 hours.",
      "Filter thoroughly before use."
    ],
    preparation_steps_fr: [
      "Concassez les feuilles de Neem fraîches.",
      "Laissez infuser à l'ombre durant 24 heures.",
      "Filtrez bien le liquide pour éliminer les débris."
    ],
    preparation_steps_bm: [
      "Neem bulu sogo biri dji la.",
      "To tile kelen leredi 24 a ko suma tile daka la.",
      "A sègri fin-fin sannya fola dji."
    ],
    application_steps: [
      "Vaporize leaves completely, applying during early vegetative layout.",
      "Confirm spray every 6 days."
    ],
    application_steps_fr: [
      "Vaporisez l'entièreté des plants dès l'apparition des premières taches brunes.",
      "Appliquez tous les 6 jours."
    ],
    application_steps_bm: [
      "A foni fura bulu bɛɛ kèlè.",
      "A kɛ tile woron o tile woron."
    ],
    duration_days: "18 days",
    duration_days_fr: "18 jours",
    duration_days_bm: "Tile tan ni segin",
    precautions: "Do not expose prepared neem extract to direct sunlight, use immediately.",
    precautions_fr: "Ne pas conserver le purin de Neem en plein soleil, utilisez-le immédiatement après filtration.",
    precautions_bm: "Kana neem extract to direct tile sun fura bulu kan.",
    scientific_source: "DOI: 10.1016/j.cropro.2019.104906",
    source_url: "https://doi.org/10.1016/j.cropro.2019.104906"
  },
  {
    id: "remedy-m10",
    disease_id: "M10",
    disease_name: "Late Blight (Potato)",
    disease_name_fr: "Mildiou de la Pomme de terre",
    disease_name_bm: "Potato mildiou bana (Late blight)",
    crop: "Potato",
    crop_fr: "Pomme de terre",
    remedy_name: "Baking Soda & Protective Citric Acid Mix",
    remedy_name_fr: "Bicarbonate Protecteur et Acide Citrique",
    remedy_name_bm: "Bicarbonate ni dji kumu potato mildiou ma",
    ingredients: ["1kg baking soda", "1 liter of white vinegar", "10 liters of pure water"],
    ingredients_fr: ["1kg de bicarbonate de soude", "1 litre de vinaigre blanc", "10 litres d'eau de puits"],
    ingredients_bm: ["Bicarbonate kilo kelen", "Vinaigre litiri kelen", "Dji litiri tan"],
    preparation_steps: [
      "Mix vinegar and baking soda in a large plastic bucket of pure water.",
      "Stir gently until reaction stops complete."
    ],
    preparation_steps_fr: [
      "Mélangez le vinaigre blanc et le bicarbonate de soude dans un grand seau plastique d'eau.",
      "Remuez jusqu'à arrêt complet de la mousse."
    ],
    preparation_steps_bm: [
      "Bicarbonate ni vinaigre dumu plastik seau kelen la ni dji tan.",
      "A munu dɔni fola o ko fɛ."
    ],
    application_steps: [
      "Apply extensively to both leaves and visible surface tubers.",
      "Conduct treatment every 7 days."
    ],
    application_steps_fr: [
      "Appliquez largement sur le feuillage et sur les buttes de terre protégeant les tubercules.",
      "Répétez tous les 7 jours."
    ],
    application_steps_bm: [
      "A foni fura bulu can fla djorɔ ni potato dugu bulu.",
      "A kɛ tile wolonwula o tile wolonwula."
    ],
    duration_days: "21 days",
    duration_days_fr: "21 jours",
    duration_days_bm: "Tile mugan ni kelen",
    precautions: "Check for leaf stress markers overnight.",
    precautions_fr: "Surveiller les signes de stress des feuilles après le premier traitement.",
    precautions_bm: "A lanyini ko sɔgma si fura ma bana ko.",
    scientific_source: "DOI: 10.1094/PHYTO-12-18-0481-R",
    source_url: "https://doi.org/10.1094/PHYTO-12-18-0481-R"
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
