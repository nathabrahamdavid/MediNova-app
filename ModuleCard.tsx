import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface Module {
  _id: string;
  category: "grossAnatomy" | "physiology";
  subcategory: string;
  title: string;
  description: string;
  content: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedTime: number;
}

interface ModuleCardProps {
  module: Module;
  theme: {
    primary: string;
    secondary: string;
    accent: string;
    light: string;
  };
}

export function ModuleCard({ module, theme }: ModuleCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  
  const updateProgress = useMutation(api.users.updateProgress);

  const difficultyColors = {
    beginner: "bg-green-100 text-green-800",
    intermediate: "bg-yellow-100 text-yellow-800",
    advanced: "bg-red-100 text-red-800",
  };

  const handleComplete = async () => {
    try {
      await updateProgress({
        category: module.category,
        subcategory: module.subcategory,
        progress: 100,
      });
      setIsCompleted(true);
      toast.success("Module completed!");
    } catch (error) {
      toast.error("Failed to update progress");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{module.title}</h3>
            <p className="text-gray-600 text-sm mb-3">{module.description}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${difficultyColors[module.difficulty]}`}>
            {module.difficulty}
          </span>
          <span className="text-sm text-gray-500">{module.estimatedTime} min</span>
        </div>

        {isExpanded && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-gray-700 text-sm leading-relaxed">{module.content}</p>
          </div>
        )}

        <div className="flex space-x-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            {isExpanded ? "Show Less" : "Read More"}
          </button>
          <button
            onClick={handleComplete}
            disabled={isCompleted}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              isCompleted
                ? "bg-green-100 text-green-800 cursor-not-allowed"
                : `bg-gradient-to-r ${theme.primary} text-white hover:opacity-90`
            }`}
          >
            {isCompleted ? "✓ Completed" : "Mark Complete"}
          </button>
        </div>
      </div>
    </div>
  );
}
