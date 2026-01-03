import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ModuleCard } from "./ModuleCard";

interface ModuleGridProps {
  theme: {
    primary: string;
    secondary: string;
    accent: string;
    light: string;
  };
}

export function ModuleGrid({ theme }: ModuleGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<"grossAnatomy" | "physiology">("grossAnatomy");
  
  const modules = useQuery(api.modules.getModulesByCategory, { category: selectedCategory });

  const categories = [
    {
      id: "grossAnatomy" as const,
      label: "Gross Anatomy",
      description: "Study anatomical structures and their relationships",
      icon: "🦴",
    },
    {
      id: "physiology" as const,
      label: "Physiology",
      description: "Understand how body systems function",
      icon: "⚡",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Category Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`p-6 rounded-2xl border-2 transition-all text-left ${
              selectedCategory === category.id
                ? `border-${theme.accent} bg-${theme.light}`
                : "border-gray-200 hover:border-gray-300 bg-white"
            }`}
          >
            <div className="flex items-center space-x-4">
              <div className="text-4xl">{category.icon}</div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">{category.label}</h3>
                <p className="text-gray-600">{category.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Modules Grid */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {categories.find(c => c.id === selectedCategory)?.label} Modules
        </h2>
        
        {modules === undefined ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm animate-pulse">
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="h-3 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : modules.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No modules available</h3>
            <p className="text-gray-600">Modules are being prepared for this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module) => (
              <ModuleCard key={module._id} module={module} theme={theme} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
