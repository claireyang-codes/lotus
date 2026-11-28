export const FOOD_GROUPS = [
  { value: "fruit_veg", label: "Fruits & vegetables" },
  { value: "grains", label: "Grains" },
  { value: "protein", label: "Protein" },
  { value: "dairy", label: "Dairy & alternatives" },
  { value: "fats", label: "Healthy fats" },
  { value: "other", label: "Other" },
];

export const GROUP_LABEL = FOOD_GROUPS.reduce((acc, group) => {
  acc[group.value] = group.label;
  return acc;
}, {});

export const GROUP_HEX = {
  fruit_veg: "#6EB1AD",
  grains: "#A7BCBD",
  protein: "#E9A9A8",
  dairy: "#E6748E",
  fats: "#2D3748",
  other: "#CFD9D8",
};

export const GROUP_SUGGESTIONS = {
  fruit_veg: "Berries, leafy greens, carrots, frozen vegetables",
  grains: "Oats, quinoa, brown rice, whole-grain bread",
  protein: "Lentils, chickpeas, eggs, tofu, fish, chicken",
  dairy: "Plain yogurt, lassi, milk or fortified alternatives",
  fats: "Sesame oil, avocado, nuts, seeds, canola",
  other: "Herbs, spices, tomatoes, stock",
};