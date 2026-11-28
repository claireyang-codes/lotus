// Neutral swaps, never "forbidden" foods — just options that may suit you better.
export const SUBSTITUTIONS = [
  {
    id: "grains",
    from: "Refined grains",
    fromDetail: "White bread, white rice",
    to: "Whole-grain bread, brown rice, quinoa",
    why: "Whole grains usually bring more fibre, which can help a meal feel more filling for longer.",
    image:
      "https://media.base44.com/images/public/6b0b1220cd88adfe9612dfab/bc3f0fe38ddb7251d9e02ece1c76f60f_generated_image.png",
    altImage:
      "https://media.base44.com/images/public/6b0b1220cd88adfe9612dfab/fbc98ceb8ca480ccb2d9706321129801_generated_image.png",
    add: { name: "Whole-grain bread", food_group: "grains", quantity: "1 loaf" },
  },
  {
    id: "drinks",
    from: "Sugary drinks",
    fromDetail: "Fizzy drinks, fruit juice",
    to: "Water, sparkling water, unsweetened tea",
    why: "Drinks without added sugar are a simple way to stay hydrated through the day.",
    image:
      "https://media.base44.com/images/public/6b0b1220cd88adfe9612dfab/926ed475dc36614b380b2e5b5f23e84e_generated_image.png",
    altImage:
      "https://media.base44.com/images/public/6b0b1220cd88adfe9612dfab/d9e752d6419a0b8bda78cb8c8b4167a2_generated_image.png",
    add: { name: "Sparkling water", food_group: "other", quantity: "2 bottles" },
  },
  {
    id: "snacks",
    from: "Lower-fibre snacks",
    fromDetail: "Crisps, plain crackers",
    to: "Fruit, nuts, seeds, roasted chickpeas",
    why: "Pairing a snack with fibre or protein often carries you further to your next meal.",
    image:
      "https://media.base44.com/images/public/6b0b1220cd88adfe9612dfab/f20a8e5b0d1280c867cf5a7c8ff11249_generated_image.png",
    altImage:
      "https://media.base44.com/images/public/6b0b1220cd88adfe9612dfab/bddc2869098e80937be2b93f012a83c6_generated_image.png",
    add: { name: "Mixed nuts", food_group: "fats", quantity: "1 bag" },
  },
  {
    id: "yogurt",
    from: "Sweetened yogurt",
    fromDetail: "Fruit or flavoured yogurt",
    to: "Plain yogurt with fresh fruit",
    why: "You keep the protein and add fruit, with less added sugar along the way.",
    image:
      "https://media.base44.com/images/public/6b0b1220cd88adfe9612dfab/c0e5666e7d89e162986efa0de67be555_generated_image.png",
    altImage:
      "https://media.base44.com/images/public/6b0b1220cd88adfe9612dfab/66639a823f58581842f0b0f214dc050b_generated_image.png",
    add: { name: "Plain yogurt", food_group: "dairy", quantity: "500 g" },
  },
  {
    id: "dressing",
    from: "Creamy dressings",
    fromDetail: "Bottled creamy dressing",
    to: "Olive oil and lemon, tahini thinned with water",
    why: "A simple dressing adds healthy fats without hiding the taste of the vegetables.",
    image:
      "https://media.base44.com/images/public/6b0b1220cd88adfe9612dfab/3740c619ec85954ee4f7f9852b746743_generated_image.png",
    altImage:
      "https://media.base44.com/images/public/6b0b1220cd88adfe9612dfab/f718e51616051ef0e5fa1869b0cc9785_generated_image.png",
    add: { name: "Olive oil", food_group: "fats", quantity: "1 bottle" },
  },
  {
    id: "pasta",
    from: "White pasta",
    fromDetail: "Standard dried pasta",
    to: "Whole-wheat or legume pasta",
    why: "Legume pasta adds protein and fibre alongside the same comforting meal.",
    image:
      "https://media.base44.com/images/public/6b0b1220cd88adfe9612dfab/d73f5a39f0e1f348ed86d56e720f4922_generated_image.png",
    altImage:
      "https://media.base44.com/images/public/6b0b1220cd88adfe9612dfab/e078aaa6a50e3fb2253b2e2fefb1390e_generated_image.png",
    add: { name: "Whole-wheat pasta", food_group: "grains", quantity: "500 g" },
  },
];