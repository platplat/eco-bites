import React from "react";

// Dietary filter options shown as pill buttons.
// "All" means no filtering; the other options match a drop's dietary_tags.
const CATEGORIES = ["All", "Vegan", "Vegetarian", "Gluten-Free", "Dairy-Free", "Halal"];

// Renders clickable filter pills for narrowing food drops by dietary category.
function CategoryPills(props) {
  const { selectedCategory, onSelectCategory } = props;

  return (
    <div className="category-pills">
      {CATEGORIES.map((category) => (
        <button
          key={category}
          className={
            category === selectedCategory ? "pill pill-active" : "pill"
          }
          onClick={() => onSelectCategory(category)}
        >
          {category}
        </button>
      ))}
    </div>
  );
}

export default CategoryPills;

