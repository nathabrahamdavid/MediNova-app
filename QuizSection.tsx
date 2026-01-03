import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface QuizSectionProps {
  theme: {
    primary: string;
    secondary: string;
    accent: string;
    light: string;
  };
}

export function QuizSection({ theme }: QuizSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<"grossAnatomy" | "physiology">("grossAnatomy");
  const [activeQuiz, setActiveQuiz] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  
  const modules = useQuery(api.modules.getModulesByCategory, { category: selectedCategory });
  const quizzes = useQuery(api.quizzes.getQuizzesByModule, 
    activeQuiz ? { moduleId: activeQuiz as any } : "skip"
  );
  const submitQuizResult = useMutation(api.quizzes.submitQuizResult);
  const userResults = useQuery(api.quizzes.getUserQuizResults);

  const categories = [
    { id: "grossAnatomy" as const, label: "Gross Anatomy", icon: "🦴" },
    { id: "physiology" as const, label: "Physiology", icon: "⚡" },
  ];

  const handleStartQuiz = (moduleId: string) => {
    setActiveQuiz(moduleId);
    setCurrentQuestion(0);
    setSelectedAnswers([]);
    setShowResults(false);
  };

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestion] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < (quizzes?.[0]?.questions.length || 0) - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      handleFinishQuiz();
    }
  };

  const handleFinishQuiz = async () => {
    if (!quizzes?.[0]) return;

    const quiz = quizzes[0];
    const score = selectedAnswers.reduce((acc, answer, index) => {
      return acc + (answer === quiz.questions[index].correctAnswer ? 1 : 0);
    }, 0);

    try {
      await submitQuizResult({
        quizId: quiz._id,
        answers: selectedAnswers,
        score,
        totalQuestions: quiz.questions.length,
      });
      setShowResults(true);
      toast.success(`Quiz completed! Score: ${score}/${quiz.questions.length}`);
    } catch (error) {
      toast.error("Failed to submit quiz results");
    }
  };

  const handleBackToQuizzes = () => {
    setActiveQuiz(null);
    setShowResults(false);
  };

  if (activeQuiz && quizzes?.[0]) {
    const quiz = quizzes[0];
    const question = quiz.questions[currentQuestion];

    if (showResults) {
      const score = selectedAnswers.reduce((acc, answer, index) => {
        return acc + (answer === quiz.questions[index].correctAnswer ? 1 : 0);
      }, 0);

      return (
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
              <p className="text-xl text-gray-600">
                You scored {score} out of {quiz.questions.length}
              </p>
              <div className={`inline-block px-6 py-2 rounded-full text-white font-medium mt-4 bg-gradient-to-r ${theme.primary}`}>
                {Math.round((score / quiz.questions.length) * 100)}%
              </div>
            </div>

            <div className="space-y-6 mb-8">
              {quiz.questions.map((q, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-3">{q.question}</h3>
                  <div className="space-y-2">
                    {q.options.map((option, optionIndex) => (
                      <div
                        key={optionIndex}
                        className={`p-3 rounded-lg border ${
                          optionIndex === q.correctAnswer
                            ? "bg-green-50 border-green-200 text-green-800"
                            : selectedAnswers[index] === optionIndex
                            ? "bg-red-50 border-red-200 text-red-800"
                            : "bg-gray-50 border-gray-200"
                        }`}
                      >
                        {option}
                        {optionIndex === q.correctAnswer && " ✓"}
                        {selectedAnswers[index] === optionIndex && optionIndex !== q.correctAnswer && " ✗"}
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-gray-600 mt-3 italic">{q.explanation}</p>
                </div>
              ))}
            </div>

            <button
              onClick={handleBackToQuizzes}
              className={`w-full py-3 px-4 bg-gradient-to-r ${theme.primary} text-white rounded-lg font-medium hover:opacity-90 transition-all`}
            >
              Back to Quizzes
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{quiz.title}</h2>
            <button
              onClick={handleBackToQuizzes}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Question {currentQuestion + 1} of {quiz.questions.length}</span>
              <span>{Math.round(((currentQuestion + 1) / quiz.questions.length) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`bg-gradient-to-r ${theme.primary} h-2 rounded-full transition-all`}
                style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">{question.question}</h3>
            <div className="space-y-3">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  className={`w-full p-4 text-left border-2 rounded-lg transition-all ${
                    selectedAnswers[currentQuestion] === index
                      ? `border-${theme.accent} bg-${theme.light}`
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleNextQuestion}
            disabled={selectedAnswers[currentQuestion] === undefined}
            className={`w-full py-3 px-4 bg-gradient-to-r ${theme.primary} text-white rounded-lg font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all`}
          >
            {currentQuestion < quiz.questions.length - 1 ? "Next Question" : "Finish Quiz"}
          </button>
        </div>
      </div>
    );
  }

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
                <p className="text-gray-600">Test your knowledge</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Quiz Grid */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {categories.find(c => c.id === selectedCategory)?.label} Quizzes
        </h2>
        
        {modules === undefined ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm animate-pulse">
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="h-3 bg-gray-200 rounded mb-2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : modules.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No quizzes available</h3>
            <p className="text-gray-600">Quizzes are being prepared for this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module) => {
              const moduleResults = userResults?.filter(result => 
                // This is a simplified check - in a real app you'd properly link quiz to module
                true
              ) || [];
              
              const bestScore = moduleResults.length > 0 
                ? Math.max(...moduleResults.map(r => Math.round((r.score / r.totalQuestions) * 100)))
                : null;

              return (
                <div key={module._id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{module.title} Quiz</h3>
                    <p className="text-gray-600 text-sm mb-4">Test your knowledge of {module.title.toLowerCase()}</p>
                    
                    {bestScore !== null && (
                      <div className="mb-4">
                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                          <span>Best Score</span>
                          <span>{bestScore}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`bg-gradient-to-r ${theme.primary} h-2 rounded-full`}
                            style={{ width: `${bestScore}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    <button
                      onClick={() => handleStartQuiz(module._id)}
                      className={`w-full py-3 px-4 bg-gradient-to-r ${theme.primary} text-white rounded-lg font-medium hover:opacity-90 transition-all`}
                    >
                      {bestScore !== null ? "Retake Quiz" : "Start Quiz"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
