import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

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

interface ProgressOverviewProps {
  userProfile: UserProfile;
  theme: {
    primary: string;
    secondary: string;
    accent: string;
    light: string;
  };
}

export function ProgressOverview({ userProfile, theme }: ProgressOverviewProps) {
  const quizResults = useQuery(api.quizzes.getUserQuizResults);

  const anatomyModules = [
    { key: "upperLimb", label: "Upper Limb", icon: "🦾" },
    { key: "lowerLimb", label: "Lower Limb", icon: "🦵" },
    { key: "thorax", label: "Thorax", icon: "🫁" },
    { key: "abdomen", label: "Abdomen", icon: "🫃" },
    { key: "pelvisPerineumm", label: "Pelvis & Perineum", icon: "🦴" },
  ];

  const physiologyModules = [
    { key: "muscle", label: "Muscle Physiology", icon: "💪" },
    { key: "blood", label: "Blood Physiology", icon: "🩸" },
    { key: "cardiovascular", label: "Cardiovascular", icon: "❤️" },
    { key: "gastrointestinal", label: "Gastrointestinal", icon: "🫃" },
  ];

  const calculateOverallProgress = () => {
    const anatomyValues = Object.values(userProfile.progress.grossAnatomy);
    const physiologyValues = Object.values(userProfile.progress.physiology);
    const allValues = [...anatomyValues, ...physiologyValues];
    return allValues.length > 0 ? Math.round(allValues.reduce((a, b) => a + b, 0) / allValues.length) : 0;
  };

  const getRecentActivity = () => {
    if (!quizResults) return [];
    return quizResults
      .slice(0, 5)
      .map(result => ({
        type: "quiz",
        title: "Quiz Completed",
        score: `${result.score}/${result.totalQuestions}`,
        date: new Date(result.completedAt).toLocaleDateString(),
      }));
  };

  const overallProgress = calculateOverallProgress();
  const recentActivity = getRecentActivity();

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center space-x-4">
            <div className={`w-12 h-12 bg-gradient-to-r ${theme.primary} rounded-lg flex items-center justify-center`}>
              <span className="text-white text-xl">📊</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Overall Progress</h3>
              <p className="text-3xl font-bold text-gray-900">{overallProgress}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center space-x-4">
            <div className={`w-12 h-12 bg-gradient-to-r ${theme.secondary} rounded-lg flex items-center justify-center`}>
              <span className="text-white text-xl">📝</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Quizzes Taken</h3>
              <p className="text-3xl font-bold text-gray-900">{quizResults?.length || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-xl">🏆</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Best Score</h3>
              <p className="text-3xl font-bold text-gray-900">
                {quizResults && quizResults.length > 0
                  ? Math.max(...quizResults.map(r => Math.round((r.score / r.totalQuestions) * 100)))
                  : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Gross Anatomy Progress */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Gross Anatomy Progress</h3>
          <div className="space-y-4">
            {anatomyModules.map((module) => {
              const progress = userProfile.progress.grossAnatomy[module.key] || 0;
              return (
                <div key={module.key}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">{module.icon}</span>
                      <span className="font-medium text-gray-900">{module.label}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-600">{progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`bg-gradient-to-r ${theme.primary} h-2 rounded-full transition-all`}
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Physiology Progress */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Physiology Progress</h3>
          <div className="space-y-4">
            {physiologyModules.map((module) => {
              const progress = userProfile.progress.physiology[module.key] || 0;
              return (
                <div key={module.key}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">{module.icon}</span>
                      <span className="font-medium text-gray-900">{module.label}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-600">{progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`bg-gradient-to-r ${theme.secondary} h-2 rounded-full transition-all`}
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h3>
        {recentActivity.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-4">📈</div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">No activity yet</h4>
            <p className="text-gray-600">Start taking quizzes and completing modules to see your activity here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 text-sm">📝</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{activity.title}</h4>
                    <p className="text-sm text-gray-600">Score: {activity.score}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">{activity.date}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Study Streak */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Study Streak</h3>
        <div className="flex items-center space-x-4">
          <div className="text-6xl">🔥</div>
          <div>
            <p className="text-3xl font-bold text-gray-900">0 days</p>
            <p className="text-gray-600">Keep studying to build your streak!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
