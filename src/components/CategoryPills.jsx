import React from "react";

// The four filter options required by issue #12.
// "All" means no filtering; the other three match a drop's dietaryTags.
const CATEGORIES = ["All", "Vegan", "Vegetarian", "Gluten-Free", "Dairy-Free", "Halal"];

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
