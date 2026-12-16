import { BOOK2_RECIPES } from "./recipes-book2";
import { SKYLIMIT_RECIPES } from "./recipes-skylimit";

export type Category =
  | "Appetizers"
  | "Salads"
  | "Dressings & Sauces"
  | "Soups"
  | "Mains"
  | "Desserts"
  | "Drinks";

export interface IngredientGroup {
  title?: string;
  items: string[];
}

export interface Recipe {
  id: string;
  slug: string;
  title: string;
  category: Category;
  bookOrder: number;
  image: string;
  description: string;
  servingsLabel: string;
  servingsBase: number;
  prepTime: string;
  cookTime: string;
  totalMinutes: number;
  activeMinutes: number;
  tags: string[];
  keyIngredients: string[];
  ingredients: IngredientGroup[];
  directions: string[];
  notes?: string[];
  stepGuideImage?: {
    src: string;
    caption: string;
  };
}

export const CATEGORIES: Category[] = [
  "Appetizers",
  "Salads",
  "Dressings & Sauces",
  "Soups",
  "Mains",
  "Desserts",
];

export const POPULAR_INGREDIENTS = [
  "Garlic",
  "Chicken",
  "Potatoes",
  "Salmon",
  "Shrimp",
  "Beef",
  "Mushrooms",
  "Chocolate",
  "Banana",
  "Honey",
  "Cabbage",
  "Saffron",
];

const BOOK1_RECIPES: Recipe[] = [
  {
    id: "artisan-bread",
    slug: "artisan-bread",
    title: "Artisan Bread",
    category: "Appetizers",
    bookOrder: 1,
    image: "/images/recipes/artisan-bread.jpg",
    description:
      "Crusty, golden no-knead Dutch oven bread with just four pantry ingredients—mix in 5 minutes and bake fresh or chill up to 3 days.",
    servingsLabel: "10–12 slices",
    servingsBase: 12,
    prepTime: "5 min",
    cookTime: "40 min",
    totalMinutes: 195,
    activeMinutes: 45,
    tags: ["No-Knead", "Make-Ahead", "Dutch Oven", "Vegetarian", "4 Ingredients"],
    keyIngredients: ["Flour", "Yeast", "Salt", "Water"],
    ingredients: [
      {
        items: [
          "3 cups (450g) flour (all-purpose or bread flour)",
          "2 tsp instant or rapid rise yeast",
          "2 tsp kosher salt",
          "1 ½ cups very warm tap water",
        ],
      },
      {
        title: "Extra",
        items: ["1 ½ Tbsp flour, for dusting"],
      },
    ],
    directions: [
      "Mix Dough: Mix flour, yeast, and salt in a large bowl. Add water, then use the handle of a wooden spoon to mix until all the flour is incorporated. Dough will be wet and sloppy—not kneadable, but not runny like cake batter.",
      "Cover with cling wrap or a plate and leave on the counter or in a warm space for 2–3 hours until it doubles in volume, looks wobbly like jelly, and the top is bubbly.",
      "Optional – Make Ahead: At this stage, you can either bake immediately (skip to step 5) or refrigerate for up to 3 days.",
      "Take the chill out of refrigerated dough: leave the bowl on the counter for 45–60 minutes while the oven is preheating. Cold dough does not rise as well.",
      "Preheat a Dutch oven with its lid in a 450°F oven for 30 minutes prior to baking.",
      "On a piece of parchment paper large enough to fit in the Dutch oven, sprinkle 1 Tbsp flour and scrape the dough out of the bowl. Sprinkle the top with ½ Tbsp flour and form a roundish shape.",
      "Remove the piping hot Dutch oven from the oven. Use the parchment paper to lower the dough into the pot, then place the lid on.",
      "Bake 30 minutes covered, then 12 minutes uncovered until golden and crispy.",
      "Cool on a rack for 10 minutes before slicing.",
    ],
    notes: [
      "Dough can be refrigerated for up to 3 days after rising—just let it sit on the counter 45–60 minutes before baking.",
    ],
  },
  {
    id: "spinach-artichoke-dip",
    slug: "spinach-artichoke-dip",
    title: "Spinach Artichoke Dip",
    category: "Appetizers",
    bookOrder: 2,
    image: "/images/recipes/spinach-artichoke-dip.jpg",
    description:
      "Rich, bubbly baked spinach artichoke dip loaded with cream cheese, sour cream, garlic, and freshly grated parmesan.",
    servingsLabel: "10 servings",
    servingsBase: 10,
    prepTime: "10 min",
    cookTime: "20 min",
    totalMinutes: 30,
    activeMinutes: 30,
    tags: ["Quick", "Party Favorite", "Vegetarian", "Baked"],
    keyIngredients: ["Artichoke", "Spinach", "Cream Cheese", "Parmesan", "Garlic"],
    ingredients: [
      {
        items: [
          "14 oz can artichoke hearts, drained and chopped",
          "½ cup sour cream",
          "½ cup mayonnaise",
          "8 oz cream cheese, room temperature (or slightly warmed in the microwave)",
          "1 cup freshly grated parmesan cheese",
          "1 clove garlic, minced",
          "½ cup frozen spinach, thawed and liquid squeezed out",
        ],
      },
    ],
    directions: [
      "Preheat oven to 350°F.",
      "In a medium mixing bowl, add sour cream, mayonnaise, cream cheese, drained spinach, artichoke hearts, garlic, and ¾ cup of parmesan cheese. Combine until smooth.",
      "Place in a greased 8×8 baking dish and sprinkle the remaining ¼ cup of parmesan cheese on top.",
      "Bake in the preheated oven for about 20 minutes, or until hot and bubbly.",
    ],
  },
  {
    id: "potato-latkes",
    slug: "potato-latkes",
    title: "Potato Latkes",
    category: "Appetizers",
    bookOrder: 3,
    image: "/images/recipes/potato-latkes.jpg",
    description:
      "Classic crisp golden russet potato and onion latkes fried to perfection—light inside with crunchy lacy edges.",
    servingsLabel: "12 latkes",
    servingsBase: 12,
    prepTime: "15 min",
    cookTime: "20 min",
    totalMinutes: 35,
    activeMinutes: 35,
    tags: ["Quick", "Holiday Classic", "Vegetarian", "Pan-Fried"],
    keyIngredients: ["Potatoes", "Onion", "Egg", "Flour"],
    ingredients: [
      {
        items: [
          "3 medium russet potatoes, peeled and grated",
          "1 large egg, beaten",
          "2 Tbsp all-purpose flour",
          "1 small white onion, grated",
          "½ tsp salt",
          "¼ cup oil for frying, or as needed",
        ],
      },
    ],
    directions: [
      "Peel and grate the potatoes. Push the potatoes in a colander to remove as much moisture as possible—you can also use a cheesecloth and wring well.",
      "Place the shredded, drained potatoes into a medium bowl (save any extra for another use). Add egg, flour, onion, and salt, and stir until well combined.",
      "Heat ¼ inch of oil in a large, heavy-bottomed skillet over medium-high heat.",
      "Place large spoonfuls of potato mixture into the hot oil, pressing down on them to form ¼- to ½-inch-thick patties.",
      "Cook until golden brown, 4 to 5 minutes. Flip and repeat on the other side.",
      "Remove to a paper towel-lined plate to drain while you cook any remaining latkes. Serve hot.",
    ],
  },
  {
    id: "bourekas",
    slug: "bourekas",
    title: "Bourekas",
    category: "Appetizers",
    bookOrder: 4,
    image: "/images/recipes/bourekas.jpg",
    description:
      "Flaky, golden sesame-topped puff pastry triangles stuffed with creamy mashed potatoes and garlicky sautéed mushrooms. Freezer-friendly!",
    servingsLabel: "18 bourekas",
    servingsBase: 18,
    prepTime: "25 min",
    cookTime: "55 min",
    totalMinutes: 80,
    activeMinutes: 45,
    tags: ["Freezer-Friendly", "Make-Ahead", "Vegetarian", "Pastry"],
    keyIngredients: ["Puff Pastry", "Potatoes", "Mushrooms", "Onion", "Garlic", "Sesame"],
    ingredients: [
      {
        title: "Pastry & Assembly",
        items: [
          "2 sheets puff pastry",
          "2 cups cold mashed potatoes (from 4 yellow potatoes + milk)",
          "1 cup mushroom mixture (see below)",
          "2 large eggs (for filling)",
          "Salt and pepper to taste",
          "2 large egg yolks (whisked with 2 tsp cool water for egg wash)",
          "1 Tbsp sesame seeds (or poppy seeds)",
          "Nonstick cooking oil spray",
        ],
      },
      {
        title: "Mushroom Mixture",
        items: [
          "1 small onion, diced",
          "6–8 mushrooms, diced",
          "2 garlic cloves, minced",
        ],
      },
    ],
    directions: [
      "Make mashed potatoes: Place 4 yellow potatoes into cold, well-salted water, bring to a boil, and cook for about 20 minutes until potatoes fall apart with a fork. Drain and mash with a hand masher. Add 1 Tbsp of milk and mix with a hand mixer until uniform, about 3 minutes (do not overmix). Keep adding milk 1 Tbsp at a time for desired consistency, then cool.",
      "Make mushroom mixture: In a medium pan, fry the diced onion until slightly golden brown, then add the mushrooms. Once soft, add the garlic and cook for about 30 seconds. Discard any excess oil.",
      "Preheat oven to 350°F. In a mixing bowl, combine the cold mashed potatoes, mushroom mixture, eggs, a pinch of salt, and a pinch of black pepper. Use a fork to mix until well blended and reserve.",
      "On a smooth, clean, lightly floured surface, unfold one puff pastry sheet (if stuck together, roll it out as-is). Use a rolling pin to roll it to a 12×12-inch square, then cut into 9 equal squares (about 4×4 inches each).",
      "Place 1 heaping tablespoon of potato filling on one corner of each square, spreading it into a diagonal triangle ¼ inch from the edge to halfway across the square.",
      "Fold the opposite corner up and over the filling to form a triangle. Pinch firmly along the open outer edges to seal, then crimp the edges with the tines of a fork.",
      "Repeat with the remaining squares and the second sheet of puff pastry.",
      "In a small bowl, whisk together the egg yolk and 2 tsp of cool water. Brush a light layer of egg wash onto each boureka and sprinkle with sesame or poppy seeds, if desired.",
      "Bake for about 35 minutes, switching the baking sheets between the upper and lower racks halfway through, until golden brown and cooked through.",
    ],
    notes: [
      "To Freeze: Prepare, fill, and seal the pastries—do not coat with egg wash or bake. Arrange unbaked pastries in single layers separated by parchment paper so they don't stick together, then freeze.",
      "Baking from Frozen: Arrange frozen bourekas directly on a baking sheet sprayed with nonstick oil (no need to defrost). Brush with egg wash, sprinkle with sesame or poppy seeds, and bake at 350°F for 35–45 minutes until golden brown, crisp, and flaky.",
    ],
    stepGuideImage: {
      src: "/images/recipes/bourekas-fold-guide.jpg",
      caption:
        "Filling & folding guide from the family cookbook: spread filling into a diagonal triangle, then fold opposite corner over to seal.",
    },
  },
  {
    id: "caprese-style-salad",
    slug: "caprese-style-salad",
    title: "Caprese-Style Salad",
    category: "Salads",
    bookOrder: 5,
    image: "/images/recipes/caprese-style-salad.jpg",
    description:
      "Crisp, refreshing salad with diced tomatoes, cucumbers, avocado, halved bocconcini, fresh basil, garlicky lemon-oregano dressing, and balsamic.",
    servingsLabel: "4 servings",
    servingsBase: 4,
    prepTime: "15 min",
    cookTime: "No cook",
    totalMinutes: 15,
    activeMinutes: 15,
    tags: ["Quick", "No-Cook", "Fresh", "Vegetarian", "Gluten-Free"],
    keyIngredients: ["Tomatoes", "Cucumbers", "Avocado", "Bocconcini", "Basil", "Garlic"],
    ingredients: [
      {
        title: "Salad",
        items: [
          "2 tomatoes, diced",
          "2 cucumbers, diced",
          "½ head of lettuce, diced",
          "1 avocado, diced",
          "Bocconcini, halved",
          "5 leaves fresh basil, diced",
          "Balsamic vinegar, to finish",
        ],
      },
      {
        title: "Dressing",
        items: [
          "¼ cup avocado oil",
          "1 garlic clove",
          "½ tsp oregano",
          "1 tsp lemon juice",
          "½ tsp salt",
        ],
      },
    ],
    directions: [
      "In a small jar, combine all the dressing ingredients, shake or mix well, and set aside.",
      "Dice and prep all the salad ingredients in a large serving bowl.",
      "Pour the dressing over the salad, toss gently to combine, and finish with a drizzle of balsamic vinegar.",
    ],
  },
  {
    id: "garlic-turmeric-rice",
    slug: "garlic-turmeric-rice",
    title: "Garlic Turmeric Rice",
    category: "Mains",
    bookOrder: 6,
    image: "/images/recipes/garlic-turmeric-rice.jpg",
    description:
      "Fragrant, golden basmati rice toasted in garlic butter and warm turmeric, then simmered in chicken stock until light and fluffy.",
    servingsLabel: "8 servings",
    servingsBase: 8,
    prepTime: "15 min",
    cookTime: "20 min",
    totalMinutes: 35,
    activeMinutes: 15,
    tags: ["Quick", "One-Pot", "Side Dish", "Gluten-Free"],
    keyIngredients: ["Basmati Rice", "Garlic", "Butter", "Turmeric", "Chicken Stock"],
    ingredients: [
      {
        items: [
          "2 Tbsp unsalted butter",
          "4 cloves garlic, minced",
          "1 tsp turmeric powder (to taste)",
          "2 cups basmati rice, rinsed and drained",
          "3 cups chicken stock",
          "½ tsp salt",
          "¼ tsp black pepper",
          "Parsley for garnish (optional)",
        ],
      },
    ],
    directions: [
      "Melt butter in a pot over medium heat. Add minced garlic and sauté for about 1–2 minutes until fragrant.",
      "Add turmeric powder and stir to combine. Mix in the rinsed rice until the grains are evenly coated and lightly toasted.",
      "Add chicken stock, salt, and black pepper. Stir to combine and bring to a boil.",
      "Cover, reduce heat to low, and simmer for 15 minutes. Remove from heat and let rest for 5 minutes before fluffing with a fork and garnishing with parsley.",
    ],
  },
  {
    id: "persian-beef-lula-kebab",
    slug: "persian-beef-lula-kebab",
    title: "Persian Beef Lula Kebab",
    category: "Mains",
    bookOrder: 7,
    image: "/images/recipes/persian-beef-lula-kebab.jpg",
    description:
      "Juicy, aromatic sumac-and-saffron ground beef kebabs grilled over high heat and brushed with bright lemon saffron butter, served with creamy sumac garlic sauce.",
    servingsLabel: "4 servings",
    servingsBase: 4,
    prepTime: "30 min",
    cookTime: "45 min",
    totalMinutes: 135,
    activeMinutes: 45,
    tags: ["BBQ / Grill", "Middle Eastern", "High-Protein", "Gluten-Free"],
    keyIngredients: ["Ground Beef", "Saffron", "Onion", "Sumac", "Butter", "Garlic", "Lemon"],
    ingredients: [
      {
        title: "Saffron Water",
        items: [
          "½ tsp saffron",
          "½ tsp sugar",
          "1 cup hot water",
        ],
      },
      {
        title: "Kabob Mixture",
        items: [
          "1 large Spanish onion",
          "2 tsp salt",
          "1 tsp black pepper",
          "1 tsp sumac",
          "1 Tbsp ghee",
          "2 Tbsp saffron water",
          "2 lbs ground beef",
        ],
      },
      {
        title: "Saffron Butter",
        items: [
          "½ stick butter (¼ cup), melted",
          "¼ cup saffron water",
          "¼ cup lemon juice",
          "Pinch of salt",
        ],
      },
      {
        title: "Sumac Garlic Sauce",
        items: [
          "1 cup mayo",
          "¼ of a lemon (juiced)",
          "1 garlic clove, grated",
          "½ tsp sumac",
          "¼ tsp salt",
        ],
      },
    ],
    directions: [
      "Bring 1 cup of water to a boil. Once boiling, turn off the heat and set aside to cool slightly.",
      "Make saffron water by grinding saffron and sugar into a fine powder using a mortar and pestle. Pour in some of the hot (not boiling) water and stir with the pestle to release the saffron, then transfer into the remaining hot water.",
      "Grate the onion over a cheesecloth placed inside a large bowl and squeeze out all excess liquid. Discard the liquid and add the dry grated onion to the bowl.",
      "To the grated onion, add salt, pepper, sumac, 2 Tbsp saffron water, and ghee, and mix together. Add the ground beef and knead thoroughly (squeezing and folding). Throw the meat forcefully into the bowl a few times to release trapped air.",
      "Refrigerate the meat mixture for 15–30 minutes until firm.",
      "With wet hands, take about 100g of meat mixture, slide it onto a flat metal skewer, and use your fingers to spread it out evenly and press a ribbed pattern along each side. Refrigerate the skewers for about 1 hour so the meat firms up.",
      "Preheat your BBQ to 500°F. While it heats, whisk together the melted butter, ¼ cup saffron water, lemon juice, and a pinch of salt in a small bowl. Mix the sauce ingredients in a separate bowl.",
      "Place the kebabs directly over the fire. Turn them every 15 to 30 seconds for even cooking, brushing with lemon saffron butter after each flip once they are halfway cooked. Total grill time is about 6–8 minutes.",
      "Brush the cooked kebabs with more saffron butter and keep covered until ready to serve alongside the sumac garlic sauce.",
    ],
    notes: [
      "Squeezing all excess liquid out of the grated onion and chilling the skewered meat keeps the kebabs from slipping off the skewers on the grill.",
    ],
  },
  {
    id: "middle-eastern-garlic-potatoes",
    slug: "middle-eastern-garlic-potatoes",
    title: "Middle Eastern Garlic Potatoes",
    category: "Mains",
    bookOrder: 8,
    image: "/images/recipes/middle-eastern-garlic-potatoes.jpg",
    description:
      "Ultra-crispy roasted yellow potato cubes tossed in fragrant sautéed garlic, smoky paprika, chili powder, and bright lemon juice.",
    servingsLabel: "2–4 servings",
    servingsBase: 4,
    prepTime: "15 min",
    cookTime: "25 min",
    totalMinutes: 40,
    activeMinutes: 20,
    tags: ["Middle Eastern", "Crispy", "Vegetarian", "Gluten-Free"],
    keyIngredients: ["Potatoes", "Garlic", "Paprika", "Lemon", "Mayo"],
    ingredients: [
      {
        items: [
          "2 lbs yellow potatoes, peeled and cut into 1-inch cubes",
          "2 Tbsp avocado oil",
          "6–8 garlic cloves, minced",
          "1 tsp paprika",
          "¼ tsp chili powder",
          "2 Tbsp mayonnaise",
          "1 Tbsp lemon juice",
          "Salt and black pepper to taste",
        ],
      },
    ],
    directions: [
      "Parboil: Place cubed potatoes in a pot of cold salted water, bring to a boil, and cook for 3–4 minutes until slightly tender but still firm. Drain well and dry completely for maximum crispiness.",
      "Roast: Preheat oven to 425°F. Toss potatoes with mayonnaise, salt, black pepper, and paprika. Spread in a single layer on a parchment-lined baking sheet and bake for 25–30 minutes, turning halfway through, until golden and crispy.",
      "Prepare garlic mixture: While potatoes roast, heat avocado oil in a pan over medium heat. Add minced garlic and sauté for 1–2 minutes until fragrant—do not burn the garlic. Stir in the chili powder and lemon juice.",
      "Toss and serve: Transfer the hot roasted potatoes into a bowl, pour the warm garlic mixture over them, and toss well to coat.",
    ],
  },
  {
    id: "one-pan-chicken-and-couscous",
    slug: "one-pan-chicken-and-couscous",
    title: "One Pan Chicken and Couscous",
    category: "Mains",
    bookOrder: 9,
    image: "/images/recipes/one-pan-chicken-and-couscous.jpg",
    description:
      "Savory seared chicken thighs nestled into warm spiced pearl couscous simmered with cumin, turmeric, cinnamon, garlic, and fresh parsley—all in one skillet.",
    servingsLabel: "4 servings",
    servingsBase: 4,
    prepTime: "10 min",
    cookTime: "35 min",
    totalMinutes: 45,
    activeMinutes: 20,
    tags: ["One-Pan", "Weeknight Dinner", "High-Protein"],
    keyIngredients: ["Chicken", "Pearl Couscous", "Onion", "Garlic", "Cumin", "Turmeric", "Cinnamon"],
    ingredients: [
      {
        title: "Chicken Marinade",
        items: [
          "4–5 boneless chicken thighs",
          "1 Tbsp olive oil",
          "½ tsp paprika",
          "½ tsp garlic powder",
          "¼ tsp salt",
          "¼ tsp black pepper",
        ],
      },
      {
        title: "Couscous",
        items: [
          "8 oz pearl couscous (1 ½ cups dry)",
          "2 cups chicken broth (or water)",
          "½ yellow onion, diced",
          "2 cloves garlic, crushed",
          "½ tsp salt",
          "½ tsp cumin",
          "¼ tsp turmeric",
          "¼ tsp cinnamon",
          "¼ tsp black pepper",
          "½ cup parsley, chopped",
          "1–2 Tbsp olive oil (for searing)",
        ],
      },
    ],
    directions: [
      "Marinate the chicken thighs in about 1 Tbsp of olive oil and season evenly with paprika, garlic powder, salt, and black pepper.",
      "Heat a large skillet over medium heat and drizzle in another 1–2 Tbsp of olive oil. Sear the chicken over medium-high heat for about 2 minutes per side until browned. Remove the chicken and set aside.",
      "To the same pan over medium heat, add the diced onion and cook for 4–5 minutes until softened.",
      "Add the crushed garlic, pearl couscous, and spices (salt, cumin, turmeric, cinnamon, black pepper). Toss together for 1–2 minutes until fragrant, then pour in 2 cups of chicken broth or water and stir.",
      "Nestle the chicken back into the couscous and top with chopped parsley. Cover and cook on low heat for about 20–25 minutes until the couscous is tender and chicken is cooked through.",
    ],
  },
  {
    id: "chocolate-chip-cookies",
    slug: "chocolate-chip-cookies",
    title: "Chocolate Chip Cookies",
    category: "Desserts",
    bookOrder: 10,
    image: "/images/recipes/chocolate-chip-cookies.jpg",
    description:
      "Soft, chewy, bakery-style chocolate chip cookies made with brown and white sugar, butter, vanilla, and plenty of chocolate chips.",
    servingsLabel: "36 cookies",
    servingsBase: 36,
    prepTime: "10 min",
    cookTime: "8 min",
    totalMinutes: 23,
    activeMinutes: 18,
    tags: ["Quick", "Baking", "Kid Favorite", "Crowd Pleaser"],
    keyIngredients: ["Butter", "Chocolate", "Flour", "Brown Sugar", "Vanilla", "Eggs"],
    ingredients: [
      {
        items: [
          "1 cup butter, softened",
          "1 cup granulated sugar",
          "1 cup light brown sugar, packed",
          "2 tsp vanilla extract",
          "2 large eggs",
          "3 cups all-purpose flour",
          "1 tsp baking soda",
          "½ tsp baking powder",
          "⅛ tsp salt",
          "2 cups chocolate chips",
        ],
      },
    ],
    directions: [
      "Preheat oven to 375°F. Line three baking sheets with parchment paper and set aside.",
      "In a medium bowl, whisk together flour, baking soda, baking powder, and salt. Set aside.",
      "Cream together softened butter and both sugars until well combined.",
      "Beat in eggs and vanilla extract until light and fluffy, about 1 minute.",
      "Mix in the dry ingredients until just combined.",
      "Add chocolate chips and mix well.",
      "Roll 2–3 tablespoons of dough at a time (depending on how large you like your cookies) into balls and space them evenly on the prepared cookie sheets.",
      "Bake in the preheated oven for approximately 8–10 minutes. Take them out when they are just barely starting to turn brown.",
      "Let cookies sit on the baking pan for 5 minutes before transferring to a cooling rack.",
    ],
  },
  {
    id: "granola-bars",
    slug: "granola-bars",
    title: "Granola Bars",
    category: "Desserts",
    bookOrder: 11,
    image: "/images/recipes/granola-bars.jpg",
    description:
      "Chewy, wholesome homemade granola bars packed with quick oats, puffed rice, chopped nuts, mini chocolate chips, honey, and creamy almond butter.",
    servingsLabel: "12 bars",
    servingsBase: 12,
    prepTime: "15 min",
    cookTime: "25 min",
    totalMinutes: 100,
    activeMinutes: 20,
    tags: ["Snack", "Make-Ahead", "Kid Favorite", "Baking"],
    keyIngredients: ["Oats", "Almond Butter", "Honey", "Chocolate", "Nuts", "Butter", "Vanilla"],
    ingredients: [
      {
        items: [
          "2 cups quick-cooking oats",
          "1 cup puffed rice cereal",
          "½ cup roughly chopped nuts",
          "½ cup mini chocolate chips",
          "¼ tsp sea salt",
          "½ cup honey",
          "⅓ cup creamy almond butter",
          "¼ cup butter",
          "2 tsp vanilla extract",
        ],
      },
    ],
    directions: [
      "Preheat oven to 325°F. Line an 8×8-inch baking pan with parchment paper extending up the sides (or line the bottom and spray the sides with nonstick spray).",
      "In a large bowl, stir together the dry ingredients: oats, puffed rice cereal, chopped nuts, mini chocolate chips, and sea salt.",
      "In a medium bowl, stir together the wet ingredients—honey, almond butter, butter, and vanilla—until smooth.",
      "Pour the dry ingredients into the wet ingredients and mix until well combined.",
      "Transfer the mixture into the lined baking pan. Using another piece of parchment paper, firmly press and pat the mixture flat and even.",
      "Bake for 25 minutes until just barely starting to turn golden.",
      "Let the granola bars cool to room temperature in the pan, then refrigerate for 1 hour to firm up before slicing into bars or squares.",
    ],
  },
  {
    id: "banana-pancakes",
    slug: "banana-pancakes",
    title: "Banana Pancakes",
    category: "Desserts",
    bookOrder: 12,
    image: "/images/recipes/banana-pancakes.jpg",
    description:
      "Fluffy, cinnamon-kissed banana pancakes made with sweet mashed overripe bananas—ready from bowl to table in 15 minutes.",
    servingsLabel: "4 servings",
    servingsBase: 4,
    prepTime: "5 min",
    cookTime: "10 min",
    totalMinutes: 15,
    activeMinutes: 15,
    tags: ["Quick", "Breakfast", "Kid Favorite", "Vegetarian"],
    keyIngredients: ["Banana", "Flour", "Cinnamon", "Milk", "Egg", "Vanilla"],
    ingredients: [
      {
        items: [
          "1 cup all-purpose flour",
          "1 Tbsp baking powder",
          "½ tsp cinnamon",
          "¼ tsp salt",
          "¾ cup mashed overripe banana (about 2 large bananas)",
          "1 large egg",
          "¾ cup milk",
          "1 tsp vanilla extract",
        ],
      },
    ],
    directions: [
      "In a medium bowl, whisk together the flour, baking powder, cinnamon, and salt.",
      "In another larger bowl, beat the mashed banana and egg together until blended. Whisk in the milk and vanilla until combined, then whisk in the dry ingredients—the batter will be slightly lumpy.",
      "Heat a large nonstick pan over medium heat and spray with nonstick cooking spray.",
      "Using a ⅓-cup measuring cup, pour 3–4 circles of batter into the pan. Cook until puffed on top and golden brown on the bottom (2–3 minutes), then flip and cook 1–2 minutes more until risen and cooked through.",
    ],
  },
  {
    id: "sufganiyot",
    slug: "sufganiyot",
    title: "Sufganiyot",
    category: "Desserts",
    bookOrder: 13,
    image: "/images/recipes/sufganiyot.jpg",
    description:
      "Pillow-soft homemade Hanukkah donuts kissed with fresh orange zest and vanilla, fried golden, piped with Nutella or jam, and snowed with powdered sugar.",
    servingsLabel: "10 donuts",
    servingsBase: 10,
    prepTime: "10 min",
    cookTime: "2 h 15 min",
    totalMinutes: 145,
    activeMinutes: 35,
    tags: ["Holiday Classic", "Yeast Dough", "Fried", "Vegetarian"],
    keyIngredients: ["Flour", "Yeast", "Orange Zest", "Milk", "Eggs", "Vanilla"],
    ingredients: [
      {
        title: "Dough",
        items: [
          "4 cups (500g) all-purpose flour, sifted",
          "½ cup (100g) white sugar",
          "1 Tbsp dry yeast",
          "1 tsp salt",
          "1 tsp baking powder",
          "¼ cup (60mL) oil, plus extra for frying",
          "2 eggs",
          "¾ cup (175mL) warm milk",
          "1 Tbsp orange zest",
          "1 Tbsp vanilla extract",
        ],
      },
      {
        title: "Filling & Dusting",
        items: [
          "1 cup filling (Nutella, jam, or condensed milk)",
          "¼ cup powdered sugar",
        ],
      },
    ],
    directions: [
      "Place sifted flour, sugar, yeast, baking powder, and salt into the bowl of a stand mixer and mix.",
      "Add oil, eggs, warm milk, orange zest, and vanilla extract. Knead using a dough hook on low speed for 10 minutes until smooth but slightly tacky.",
      "Transfer dough to an oiled bowl, cover with a towel or plastic wrap, and let rise for 1.5–2 hours until doubled in size.",
      "Place dough on a well-floured surface and sprinkle the top with flour. Roll out to about ½-inch thickness and cut circles with a 3-inch cookie cutter. Place each circle on a floured tray.",
      "Gather the remaining scraps, knead together, and repeat rolling and cutting until all dough is used up.",
      "Sprinkle the circles lightly with flour, cover with a towel, and let rise in a warm place for 40 minutes.",
      "Fill a large pot with 2 inches (5 cm) of frying oil and heat to 340°F. Fry 4 sufganiyot at a time without crowding—cook 1 ½ minutes per side until golden brown, then remove and drain.",
      "Using a squeeze bottle or pastry syringe filled with Nutella, jam, or condensed milk, puncture the top of each donut to fill, then dust generously with powdered sugar.",
    ],
  },
  {
    id: "soft-gingerbread-cookies",
    slug: "soft-gingerbread-cookies",
    title: "Soft Gingerbread Cookies",
    category: "Desserts",
    bookOrder: 14,
    image: "/images/recipes/soft-gingerbread-cookies.jpg",
    description:
      "Warmly spiced, tender cut-out gingerbread cookies infused with molasses, ginger, cinnamon, and cloves, finished with a sweet maple-vanilla icing.",
    servingsLabel: "30+ cookies",
    servingsBase: 30,
    prepTime: "30 min",
    cookTime: "10 min (+ 4 h chill)",
    totalMinutes: 280,
    activeMinutes: 40,
    tags: ["Holiday Classic", "Make-Ahead", "Baking", "Spiced"],
    keyIngredients: ["Flour", "Ginger", "Cinnamon", "Molasses", "Butter", "Brown Sugar", "Maple Syrup"],
    ingredients: [
      {
        title: "Cookies",
        items: [
          "3 cups (360g) all-purpose flour",
          "1 tsp baking soda",
          "¼ tsp salt",
          "2 tsp ground ginger",
          "1 tsp cinnamon",
          "¼ tsp ground cloves",
          "¾ cup (170g) unsalted butter, room temperature",
          "¾ cup (165g) firmly packed light brown sugar",
          "½ cup (120mL) unsulphured molasses",
          "1 large egg, room temperature",
          "1 tsp (5mL) vanilla extract",
        ],
      },
      {
        title: "Maple Vanilla Icing",
        items: [
          "1 cup powdered sugar",
          "1 Tbsp milk (add slowly, 1 tsp at a time)",
          "2 Tbsp maple syrup",
          "¼ tsp vanilla extract",
        ],
      },
    ],
    directions: [
      "In a large bowl, whisk together the flour, baking soda, salt, ground ginger, cinnamon, and cloves.",
      "Using a stand mixer fitted with a paddle attachment, cream butter, brown sugar, and molasses on medium speed until fluffy, about 3–5 minutes.",
      "Add the egg and vanilla extract and mix until combined. Scrape down the bowl and mix once more.",
      "With the mixer on low speed, gradually add the flour mixture until a smooth dough forms.",
      "Divide the dough in half, shape into flat disks, wrap in plastic wrap, and refrigerate for about 4 hours or overnight.",
      "When ready to bake, preheat oven to 350°F and line two large baking sheets with parchment paper or silicone baking mats.",
      "On a lightly floured surface, roll out one chilled disk at a time to about ¼-inch thickness. Dip cookie cutters in flour, cut out shapes, and transfer to baking sheets leaving 1 inch between cookies.",
      "Bake one sheet at a time for 10 minutes, then let cookies cool completely.",
      "For Icing: Mix powdered sugar, maple syrup, and vanilla extract, then slowly add milk 1 tsp at a time until desired piping or drizzling consistency is reached.",
    ],
    notes: [
      "Chilling the dough for 4 hours (or overnight) helps the cutouts keep crisp edges while baking soft and chewy.",
    ],
  },
  {
    id: "brownie",
    slug: "brownie",
    title: "Brownie",
    category: "Desserts",
    bookOrder: 15,
    image: "/images/recipes/brownie.jpg",
    description:
      "Deeply chocolatey, one-bowl melted-butter brownies packed with cocoa powder and semisweet chocolate chips—fudgy or cakey to your liking.",
    servingsLabel: "16 brownies",
    servingsBase: 16,
    prepTime: "10 min",
    cookTime: "35 min",
    totalMinutes: 45,
    activeMinutes: 15,
    tags: ["One-Bowl", "Baking", "Chocolate Lovers", "Crowd Pleaser"],
    keyIngredients: ["Butter", "Chocolate", "Cocoa Powder", "Eggs", "Vanilla", "Flour"],
    ingredients: [
      {
        items: [
          "1 cup (226g) unsalted butter",
          "2 cups (400g) granulated sugar",
          "¾ cup (75g) unsweetened cocoa powder",
          "3 large eggs, room temperature",
          "1 Tbsp vanilla extract",
          "1 tsp salt",
          "1 cup (120g) all-purpose flour",
          "1 ½ cups (270g) semisweet chocolate chips",
        ],
      },
    ],
    directions: [
      "Preheat the oven to 350°F. Lightly grease an 8×8-inch baking pan with baking spray and line it with parchment paper.",
      "In a large microwave-safe bowl, melt the butter in 20-second intervals, stirring between each, until fully melted (about 2 minutes).",
      "Add the sugar and cocoa powder and whisk vigorously for 30 seconds. Whisk in the eggs, vanilla extract, and salt.",
      "Add the flour and chocolate chips and fold together with a spatula until just combined. Spread batter evenly into the prepared pan (sprinkle extra chocolate chips on top if desired).",
      "Bake for 35–40 minutes. Check doneness with a toothpick in the center: remove with several moist crumbs for fudgy brownies, or just a few crumbs for cakey brownies. Cool completely in the pan before slicing.",
    ],
    notes: [
      "Pairs amazingly folded into our Homemade Vanilla Ice Cream recipe!",
    ],
  },
  {
    id: "ice-cream",
    slug: "ice-cream",
    title: "Ice Cream",
    category: "Desserts",
    bookOrder: 16,
    image: "/images/recipes/ice-cream.jpg",
    description:
      "Velvety, custard-base homemade vanilla ice cream churned rich and creamy—customize with brownie chunks or your favorite mix-ins.",
    servingsLabel: "1 ½ pints",
    servingsBase: 6,
    prepTime: "4+ hours (chill)",
    cookTime: "30 min",
    totalMinutes: 270,
    activeMinutes: 35,
    tags: ["Make-Ahead", "Custard Base", "Summer Favorite", "Gluten-Free"],
    keyIngredients: ["Heavy Cream", "Whole Milk", "Egg Yolks", "Vanilla", "Sugar"],
    ingredients: [
      {
        items: [
          "2 cups heavy cream",
          "1 cup whole milk",
          "⅔ cup granulated sugar",
          "⅛ tsp fine sea salt",
          "6 large egg yolks",
          "2 tsp vanilla extract",
          "Add your choice of flavouring or mix-ins (chunks of our homemade Brownie work great!)",
        ],
      },
    ],
    directions: [
      "In a small pot, simmer heavy cream, whole milk, sugar, and salt until the sugar completely dissolves, about 5 minutes. Remove from heat.",
      "In a separate bowl, whisk the egg yolks. Whisking constantly, slowly drizzle about one-third of the hot cream mixture into the yolks to temper them.",
      "Whisk the warmed yolk mixture back into the pot with the remaining cream. Return to medium-low heat and cook gently until thick enough to coat the back of a spoon (about 170°F on an instant-read thermometer).",
      "Strain the custard through a fine-mesh sieve into a clean bowl, then stir in the vanilla extract.",
      "Cool the mixture to room temperature, then cover and chill in the refrigerator for at least 4 hours or overnight.",
      "Churn in an ice cream machine according to manufacturer's instructions (about 27 minutes). Add toppings such as chopped brownies and churn for another 3 minutes.",
      "Serve directly from the machine for soft serve, or transfer to a freezer container until firm.",
    ],
    notes: [
      "For an irresistible Brownie Swirl Ice Cream, fold in chunks of the family Brownie recipe during the final 3 minutes of churning.",
    ],
  },
];

export const RECIPES: Recipe[] = [
  ...BOOK1_RECIPES,
  ...BOOK2_RECIPES,
  ...SKYLIMIT_RECIPES,
];

export function getRecipeBySlug(slug: string): Recipe | undefined {
  return RECIPES.find((r) => r.slug === slug);
}
