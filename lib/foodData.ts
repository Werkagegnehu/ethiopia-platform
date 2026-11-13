// ============================================================
// Around Ethiopia — Ethiopian Food & Culinary Guide Dataset
//
// Curated from:
// - Ethiopian Food 101: The Ultimate Guide To Ethiopia's Rich And Diverse Cuisine
// - TasteAtlas: Best Rated Dishes in Ethiopia
// - Eat Ethiopian, Explore Ethiopia, and Wikipedia
// ============================================================

export interface EthiopianDish {
  id: string;
  name: string;
  amharicName: string;
  category: 'Main Dishes' | 'Breakfast & Bread' | 'Snacks & Street Food' | 'Fasting & Vegetarian';
  spiciness: 'Mild' | 'Medium' | 'Hot' | 'Extra Fiery' | 'Non-Spicy';
  isFastingVegan: boolean;
  image: string;
  description: string;
  keyIngredients: string[];
  priceETB: number;
  recipeLink?: string;
  orderLink?: string;
}

export interface EthiopianDrink {
  id: string;
  name: string;
  amharicName: string;
  category: 'Coffee & Tea' | 'Fermented & Alcoholic' | 'Juices & Non-Alcoholic';
  isAlcoholic: boolean;
  image: string;
  description: string;
  priceETB: number;
  recipeLink?: string;
  orderLink?: string;
}

export interface FoodDeliveryApp {
  name: string;
  url: string;
  description: string;
  icon: string;
}

export interface FoodGuideData {
  introduction: string;
  dishes: EthiopianDish[];
  drinks: EthiopianDrink[];
  deliveryApps: FoodDeliveryApp[];
  coffeeCeremony: {
    title: string;
    description: string;
    steps: { stepNumber: number; name: string; amharicName: string; description: string; culturalMeaning: string }[];
    threeRounds: {
      round1: { name: string; amharic: string; meaning: string };
      round2: { name: string; amharic: string; meaning: string };
      round3: { name: string; amharic: string; meaning: string };
    };
  };
  diningEtiquette: {
    title: string;
    rules: { rule: string; explanation: string }[];
  };
  keySpices: {
    name: string;
    amharicName: string;
    description: string;
  }[];
}

export const ETHIOPIAN_FOOD_DATA: FoodGuideData = {
  introduction:
    'Ethiopian cuisine is one of the most distinctive, nutrient-dense, and communal food traditions on Earth. Anchored by Injera, it transforms eating into a shared ritual of warmth, connection, and fellowship. Explore our rich variety of main dishes, breakfasts, snacks, and fasting foods.',
  dishes: [
    // Main Dishes
    {
      id: 'dish-doro-wat',
      name: 'Doro Wat (Chicken Stew)',
      amharicName: 'ዶሮ ወጥ',
      category: 'Main Dishes',
      spiciness: 'Hot',
      isFastingVegan: false,
      image: '/images/food/doro-wat.jpg',
      description: 'Ethiopia’s undisputed national celebratory dish, slow-simmered for hours with caramelized red onions, rich Berbere spice blend, spiced clarified butter (Niter Kibbeh), and hard-boiled eggs.',
      keyIngredients: ['Chicken', 'Red onions', 'Berbere', 'Niter Kibbeh', 'Boiled eggs'],
      priceETB: 850,
      recipeLink: 'https://eatethiopian.com/',
      orderLink: 'https://habeshaeats.com/',
    },
    {
      id: 'dish-siga-wat',
      name: 'Siga Wat (Beef Stew)',
      amharicName: 'ሥጋ ወጥ',
      category: 'Main Dishes',
      spiciness: 'Hot',
      isFastingVegan: false,
      image: '/images/food/siga-wat.jpg',
      description: 'A deeply flavorful and spicy beef stew simmered in a thick sauce of onions and berbere, often served during non-fasting days.',
      keyIngredients: ['Beef', 'Red onions', 'Berbere', 'Niter Kibbeh'],
      priceETB: 700,
      recipeLink: 'https://exploreethiopia.travel/food-and-drink',
      orderLink: 'https://duka.et/',
    },
    {
      id: 'dish-kitfo',
      name: 'Kitfo (Spiced Tartare)',
      amharicName: 'ክትፎ',
      category: 'Main Dishes',
      spiciness: 'Hot',
      isFastingVegan: false,
      image: '/images/food/kitfo.jpg',
      description: 'A prized culinary masterpiece from the Gurage people. Ultra-lean prime beef is freshly minced by hand, then tossed with warmed aromatic Niter Kibbeh infused with cardamom and Kosseret, and seasoned with piquant orange Mitmita chili powder.',
      keyIngredients: ['Prime beef', 'Niter Kibbeh', 'Mitmita', 'Ayib (cheese)'],
      priceETB: 1000,
    },
    {
      id: 'dish-tibs',
      name: 'Tibs (Sautéed Meat)',
      amharicName: 'ጥብስ',
      category: 'Main Dishes',
      spiciness: 'Medium',
      isFastingVegan: false,
      image: '/images/food/tibs.jpg',
      description: 'Tender cubes of prime beef or goat sautéed over high flame with fresh rosemary sprigs, red onions, garlic, and fiery green jalapeño peppers. Often served sizzling in a clay pot.',
      keyIngredients: ['Beef or goat', 'Rosemary', 'Onions', 'Jalapeños'],
      priceETB: 900,
    },
    {
      id: 'dish-gored-gored',
      name: 'Gored Gored (Cubed Raw Beef)',
      amharicName: 'ጎረድ ጎረድ',
      category: 'Main Dishes',
      spiciness: 'Extra Fiery',
      isFastingVegan: false,
      image: '/images/food/gored-gored.jpg',
      description: 'Lean raw prime beef cut into neat bite-sized cubes, rolled in fiery awaze paste and warmed fragrant niter kibbeh spiced butter.',
      keyIngredients: ['Prime beef', 'Awaze', 'Niter Kibbeh', 'Mitmita'],
      priceETB: 950,
    },

    // Fasting & Vegetarian
    {
      id: 'dish-shiro',
      name: 'Shiro Tegabino',
      amharicName: 'ሽሮ ተጋቢኖ',
      category: 'Fasting & Vegetarian',
      spiciness: 'Medium',
      isFastingVegan: true,
      image: '/images/food/shiro.jpg',
      description: 'Ethiopia’s ultimate comfort food. Ground chickpeas and broad beans are milled with spices into a fine powder, then slow-cooked in a traditional heavy clay pot until thick and bubbling intensely.',
      keyIngredients: ['Shiro powder (chickpeas)', 'Onions', 'Garlic', 'Berbere', 'Oil'],
      priceETB: 300,
      recipeLink: 'https://www.moa.gov.et/wp-content/uploads/2025/01/Food-Recipes-Compendium-table-of-content-only.pdf',
      orderLink: 'https://habeshaeats.com/',
    },
    {
      id: 'dish-misir-wat',
      name: 'Misir Wat (Red Lentil Stew)',
      amharicName: 'ምስር ወጥ',
      category: 'Fasting & Vegetarian',
      spiciness: 'Medium',
      isFastingVegan: true,
      image: '/images/food/misir-wat.jpg',
      description: 'A rich, spicy red lentil stew made with berbere, onions, and garlic. A staple of the fasting platter (Beyainatu).',
      keyIngredients: ['Red lentils', 'Berbere', 'Onions', 'Garlic'],
      priceETB: 250,
    },
    {
      id: 'dish-gomen',
      name: 'Gomen (Collard Greens)',
      amharicName: 'ጎመን',
      category: 'Fasting & Vegetarian',
      spiciness: 'Mild',
      isFastingVegan: true,
      image: '/images/food/gomen.jpg',
      description: 'Braised collard greens gently simmered with onions, garlic, and sometimes mild spices. Provides a great textural contrast to spicy stews.',
      keyIngredients: ['Collard greens', 'Onions', 'Garlic', 'Ginger'],
      priceETB: 200,
    },
    {
      id: 'dish-beyaynetu',
      name: 'Beyaynetu (Fasting Platter)',
      amharicName: 'በያይነቱ',
      category: 'Fasting & Vegetarian',
      spiciness: 'Medium',
      isFastingVegan: true,
      image: '/images/food/beyaynetu.jpg',
      description: 'A colorful communal vegetarian feast served atop teff injera, featuring an assortment of Misir Wat, Kik Alicha, Shiro, Gomen, beets, and fresh salad.',
      keyIngredients: ['Injera', 'Lentils', 'Split peas', 'Collard greens', 'Beets', 'Salad'],
      priceETB: 350,
      recipeLink: 'https://eatethiopian.com/',
    },

    // Breakfast & Bread
    {
      id: 'dish-chechebsa',
      name: 'Chechebsa (Kita Firfir)',
      amharicName: 'ጨጨብሳ',
      category: 'Breakfast & Bread',
      spiciness: 'Mild',
      isFastingVegan: false,
      image: '/images/food/chechebsa.jpg',
      description: 'A beloved sweet-and-savory breakfast dish made from pan-fried unleavened flatbread torn into small bite-sized pieces and warmed gently in a pan with fragrant Niter Kibbeh and a hint of berbere.',
      keyIngredients: ['Wheat flatbread', 'Niter Kibbeh', 'Berbere', 'Honey'],
      priceETB: 250,
    },
    {
      id: 'dish-firfir',
      name: 'Firfir (Fitfit)',
      amharicName: 'ፍርፍር',
      category: 'Breakfast & Bread',
      spiciness: 'Medium',
      isFastingVegan: true,
      image: '/images/food/firfir.jpg',
      description: 'Torn rolls of injera tossed and soaked into a spicy, rich berbere and onion sauce until thoroughly infused with savory flavors. A hearty breakfast favorite.',
      keyIngredients: ['Injera', 'Berbere', 'Onions', 'Oil or Butter'],
      priceETB: 300,
    },
    {
      id: 'dish-kinche',
      name: 'Kinche (Cracked Wheat)',
      amharicName: 'ክንጬ',
      category: 'Breakfast & Bread',
      spiciness: 'Non-Spicy',
      isFastingVegan: false,
      image: '/images/food/kinche.jpg',
      description: 'The Ethiopian equivalent of oatmeal, kinche is boiled cracked wheat often mixed with Niter Kibbeh or milk for a warm, nourishing breakfast.',
      keyIngredients: ['Cracked wheat', 'Water/Milk', 'Niter Kibbeh'],
      priceETB: 200,
    },
    {
      id: 'dish-genfo',
      name: 'Genfo (Porridge)',
      amharicName: 'ገንፎ',
      category: 'Breakfast & Bread',
      spiciness: 'Medium',
      isFastingVegan: false,
      image: '/images/food/genfo.jpg',
      description: 'A stiff porridge typically made from barley or wheat flour, shaped into a mound with a well in the center filled with Niter Kibbeh and berbere.',
      keyIngredients: ['Barley or wheat flour', 'Water', 'Niter Kibbeh', 'Berbere'],
      priceETB: 350,
    },
    {
      id: 'dish-ful-medames',
      name: 'Ful Medames (Fava Beans)',
      amharicName: 'ፉል',
      category: 'Breakfast & Bread',
      spiciness: 'Mild',
      isFastingVegan: true,
      image: '/images/food/ful-medames.jpg',
      description: 'Slow-simmered fava beans mashed and topped with diced onions, tomatoes, jalapeños, boiled egg, spiced butter or olive oil, served with crusty bread.',
      keyIngredients: ['Fava beans', 'Tomatoes', 'Onions', 'Boiled egg', 'Yogurt/Ayib'],
      priceETB: 200,
    },
    {
      id: 'dish-ambasha',
      name: 'Ambasha (Celebratory Bread)',
      amharicName: 'አምባሻ',
      category: 'Breakfast & Bread',
      spiciness: 'Non-Spicy',
      isFastingVegan: true,
      image: '/images/food/ambasha.jpg',
      description: 'A traditional slightly sweet and fragrant Ethiopian round bread, spiced with ground cardamom and ginger, scored into decorative wheel-spoke patterns before baking.',
      keyIngredients: ['Wheat flour', 'Cardamom', 'Nigella seeds', 'Fenugreek', 'Oil'],
      priceETB: 180,
    },

    // Snacks & Street Food
    {
      id: 'dish-sambusa',
      name: 'Sambusa',
      amharicName: 'ሳምቡሳ',
      category: 'Snacks & Street Food',
      spiciness: 'Mild',
      isFastingVegan: true,
      image: '/images/food/sambusa.jpg',
      description: 'Triangular deep-fried pastries typically filled with spiced lentils (during fasting periods) or minced meat. A very popular street food and appetizer.',
      keyIngredients: ['Pastry dough', 'Lentils or Meat', 'Onions', 'Green chilies'],
      priceETB: 100,
    },
    {
      id: 'dish-kolo',
      name: 'Kolo (Roasted Grains)',
      amharicName: 'ቆሎ',
      category: 'Snacks & Street Food',
      spiciness: 'Non-Spicy',
      isFastingVegan: true,
      image: '/images/food/kolo.jpg',
      description: 'A traditional snack of roasted barley, often mixed with roasted chickpeas, peanuts, and sunflower seeds. Commonly served during the coffee ceremony.',
      keyIngredients: ['Roasted barley', 'Chickpeas', 'Peanuts'],
      priceETB: 50,
    },
  ],
  drinks: [
    {
      id: 'drink-buna',
      name: 'Buna (Coffee)',
      amharicName: 'ቡና',
      category: 'Coffee & Tea',
      isAlcoholic: false,
      image: '/images/food/buna.jpg',
      description: 'Ethiopian coffee, the cornerstone of the culture, usually roasted, ground, and brewed fresh in a traditional jebena (clay pot).',
      priceETB: 30,
    },
    {
      id: 'drink-kuti',
      name: 'Kuti (Coffee Leaf Tea)',
      amharicName: 'ኩቲ',
      category: 'Coffee & Tea',
      isAlcoholic: false,
      image: '/images/food/kuti.jpg',
      description: 'A lightly caffeinated tea made by boiling the leaves of the coffee plant, popular in regions where coffee is grown.',
      priceETB: 25,
    },
    {
      id: 'drink-tej',
      name: 'Tej (Honey Wine)',
      amharicName: 'ጠጅ',
      category: 'Fermented & Alcoholic',
      isAlcoholic: true,
      image: '/images/food/tej.jpg',
      description: 'A traditional sweet mead or honey wine, brewed with gesho (a local hops-like plant). Typically served in a rounded flask called a berele.',
      priceETB: 300,
      recipeLink: 'https://exploreethiopia.travel/food-and-drink',
    },
    {
      id: 'drink-tella',
      name: 'Tella (Traditional Beer)',
      amharicName: 'ጠላ',
      category: 'Fermented & Alcoholic',
      isAlcoholic: true,
      image: '/images/food/tella.jpg',
      description: 'A traditional home-brewed beer made from various grains like teff, barley, or sorghum, and flavored with gesho leaves.',
      priceETB: 50,
      recipeLink: 'https://link.springer.com/article/10.1186/s42779-020-00050-8',
    },
    {
      id: 'drink-areki',
      name: 'Areki (Local Spirit)',
      amharicName: 'አረቄ',
      category: 'Fermented & Alcoholic',
      isAlcoholic: true,
      image: '/images/food/areki.jpg',
      description: 'A highly potent distilled spirit often made from grains or fermented fruits, usually consumed in small quantities.',
      priceETB: 100,
    },
    {
      id: 'drink-spris',
      name: 'Spris (Layered Juice)',
      amharicName: 'ስፕሪስ',
      category: 'Juices & Non-Alcoholic',
      isAlcoholic: false,
      image: '/images/food/spris.jpg',
      description: 'A visually stunning layered fruit juice, typically made from pureed avocado, mango, and papaya, completely unmixed.',
      priceETB: 150,
    },
    {
      id: 'drink-besso',
      name: 'Besso Drink',
      amharicName: 'በሶ',
      category: 'Juices & Non-Alcoholic',
      isAlcoholic: false,
      image: '/images/food/besso.jpg',
      description: 'A refreshing and filling beverage made from roasted barley flour mixed with water and sugar or honey.',
      priceETB: 120,
    },
    {
      id: 'drink-berz',
      name: 'Berz (Honey Drink)',
      amharicName: 'ብርዝ',
      category: 'Juices & Non-Alcoholic',
      isAlcoholic: false,
      image: '/images/food/berz.jpg',
      description: 'A luscious traditional non-alcoholic or mildly fermented honey beverage sweetened with pure raw Ethiopian highland honey.',
      priceETB: 150,
    },
  ],
  deliveryApps: [
    {
      name: 'HabeshEats',
      url: 'https://habeshaeats.com/',
      description: 'Restaurant discovery, Ethiopian meals, menu browsing and delivery. The #1 Food Delivery in Addis Ababa.',
      icon: '🛵'
    },
    {
      name: 'injeraGo',
      url: 'https://play.google.com/store/apps/details?id=app.injerago.android',
      description: 'Restaurant discovery, pickup ordering and Ethiopian payment options on Google Play.',
      icon: '📱'
    },
    {
      name: 'Esoora Food Delivery',
      url: 'https://play.google.com/store/apps/details?id=com.ethioclicks.esoora_food_delivery',
      description: 'A broader menu that includes both Ethiopian dishes and international food delivery.',
      icon: '🍔'
    },
    {
      name: 'Duka',
      url: 'https://duka.et/',
      description: 'Useful for learning how restaurants present menus in Amharic and English, with food pictures and dietary labels.',
      icon: '🏪'
    }
  ],
  coffeeCeremony: {
    title: 'The Sacred Ethiopian Coffee Ceremony (ቡና ማፍላት)',
    description: 'Ethiopia is the birthplace of Arabica coffee. The coffee ceremony is a spiritual, sensory, and communal ritual that represents hospitality and respect.',
    steps: [
      {
        stepNumber: 1,
        name: 'Washing & Roasting',
        amharicName: 'ቡና ማጠብ እና ማመስ',
        description: 'Raw green coffee beans are washed and roasted over live charcoal in a flat iron pan until glossy dark brown.',
        culturalMeaning: 'The fragrant roasted aroma is waved toward guests to enjoy.'
      },
      {
        stepNumber: 2,
        name: 'Grinding & Brewing',
        amharicName: 'ቡና መውቀስ እና ማፍላት',
        description: 'Beans are ground by hand in a mortar and brewed in a black clay pot (Jebena).',
        culturalMeaning: 'Frankincense (Ittan) is burned, creating a serene atmosphere.'
      },
      {
        stepNumber: 3,
        name: 'Serving in Cini Cups',
        amharicName: 'በሲኒ ማፍሰስ',
        description: 'The brew is poured into handle-less ceramic cups (Cini) and served with popcorn or roasted barley.',
        culturalMeaning: 'Guests are served 3 ritual rounds (Abol, Tona, Baraka).'
      }
    ],
    threeRounds: {
      round1: { name: 'Abol', amharic: 'አቦል', meaning: 'The first and strongest brew; sipped with solemn conversation.' },
      round2: { name: 'Tona', amharic: 'ቶና', meaning: 'The second extraction; represents friendship, bonding, and warmth.' },
      round3: { name: 'Baraka', amharic: 'በረካ', meaning: 'The third round; literally translates to "The Blessing" conferring peace.' },
    },
  },
  diningEtiquette: {
    title: 'Ethiopian Dining Etiquette & Cultural Traditions',
    rules: [
      {
        rule: 'The Sacred Art of Gursha (ጉርሻ)',
        explanation: 'During a meal, rolling a savory bite of injera and lovingly feeding it into a friend\'s mouth signifies respect and affection.',
      },
      {
        rule: 'Right-Hand Rule Only',
        explanation: 'Ethiopians eat exclusively with their right hand. The left hand is considered disrespectful when touching communal food.',
      },
      {
        rule: 'Washing Hands at the Table',
        explanation: 'A host brings a pitcher of warm water and a washbasin to each guest so everyone cleans their hands before and after the meal.',
      },
    ],
  },
  keySpices: [
    { name: 'Berbere (በርበሬ)', amharicName: 'በርበሬ', description: 'The fiery red soul of Ethiopian cuisine: sun-dried red chili peppers blended with garlic, ginger, and korarima.' },
    { name: 'Mitmita (ሚጥሚጣ)', amharicName: 'ሚጥሚጣ', description: 'Ultra-hot powdered piquant orange spice made from bird’s eye chili peppers, cloves, cardamom, and salt.' },
    { name: 'Niter Kibbeh (ንጥር ቅቤ)', amharicName: 'ንጥር ቅቤ', description: 'Clarified grass-fed butter slow-simmered with garlic, ginger, korarima, turmeric, and dried herbs.' },
  ],
};
