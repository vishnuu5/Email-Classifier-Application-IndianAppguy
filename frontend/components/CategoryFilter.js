"use client";

const categories = [
  { id: "all", label: "All", icon: "📧" },
  { id: "important", label: "Important", icon: "⭐" },
  { id: "promotions", label: "Promotions", icon: "🎉" },
  { id: "social", label: "Social", icon: "👥" },
  { id: "marketing", label: "Marketing", icon: "📢" },
  { id: "spam", label: "Spam", icon: "🚫" },
  { id: "general", label: "General", icon: "📝" },
];

export default function CategoryFilter({
  selectedCategory,
  onCategoryChange,
  emailCounts,
}) {
  return (
    <div className="mb-6 overflow-x-auto">
      <div className="flex gap-2 pb-2">
        {categories.map((category) => {
          const count = emailCounts[category.id] || 0;
          const isSelected = selectedCategory === category.id;

          return (
            <button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                isSelected
                  ? "bg-primary text-white shadow-md"
                  : "bg-white text-gray-700 border border-gray-300 hover:border-primary"
              }`}
            >
              <span className="mr-2">{category.icon}</span>
              {category.label}
              <span
                className={`ml-2 text-sm ${
                  isSelected ? "opacity-90" : "opacity-70"
                }`}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
