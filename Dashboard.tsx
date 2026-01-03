import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { SignOutButton } from "../SignOutButton";
import { ModuleGrid } from "./ModuleGrid";
import { AITutor } from "./AITutor";
import { QuizSection } from "./QuizSection";
import { AnatomyViewer } from "./AnatomyViewer";
import { ProgressOverview } from "./ProgressOverview";

type TabType = "modules" | "ai-tutor" | "quizzes" | "anatomy" | "progress";

interface UserProfile {
  _id: string;
  name: string;
  gender: "male" | "female";
  theme: "blue" | "pink";
  progress: {
    grossAnatomy: Record<string, number>;
    physiology: Record<string, number>;
  };
}

interface DashboardProps {
  userProfile: UserProfile;
}

export function Dashboard({ userProfile }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>("modules");
  const seedModules = useMutation(api.modules.seedModules);
  const seedQuizzes = useMutation(api.quizzes.seedQuizzes);

  // Initialize data on first load
  const handleSeedData = async () => {
    try {
      await seedModules();
      await seedQuizzes();
    } catch (error) {
      console.error("Error seeding data:", error);
    }
  };

  // Seed data on component mount
  React.useEffect(() => {
    handleSeedData();
  }, []);

  const themeColors = {
    blue: {
      primary: "from-blue-600 to-indigo-600",
      secondary: "from-blue-500 to-indigo-500",
      accent: "blue-500",
      light: "blue-50",
    },
    pink: {
      primary: "from-pink-600 to-rose-600",
      secondary: "from-pink-500 to-rose-500",
      accent: "pink-500",
      light: "pink-50",
    },
  };

  const theme = themeColors[userProfile.theme];

  const tabs = [
    { id: "modules" as const, label: "Modules", icon: "📚" },
    { id: "ai-tutor" as const, label: "Dr. Eden", icon: "🤖" },
    { id: "quizzes" as const, label: "Quizzes", icon: "📝" },
    { id: "anatomy" as const, label: "3D Anatomy", icon: "🫀" },
    { id: "progress" as const, label: "Progress", icon: "📊" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 bg-gradient-to-r ${theme.primary} rounded-lg flex items-center justify-center`}>
                <span className="text-white font-bold text-lg">M</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">MediNova</h1>
                <p className="text-sm text-gray-500">Welcome back, {userProfile.name}</p>
              </div>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? `border-${theme.accent} text-${theme.accent}`
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "modules" && <ModuleGrid theme={theme} />}
        {activeTab === "ai-tutor" && <AITutor theme={theme} />}
        {activeTab === "quizzes" && <QuizSection theme={theme} />}
        {activeTab === "anatomy" && <AnatomyViewer theme={theme} />}
        {activeTab === "progress" && <ProgressOverview userProfile={userProfile} theme={theme} />}
      </main>
    </div>
  );
}
