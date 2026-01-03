import { useState } from "react";

interface AnatomyViewerProps {
  theme: {
    primary: string;
    secondary: string;
    accent: string;
    light: string;
  };
}

export function AnatomyViewer({ theme }: AnatomyViewerProps) {
  const [selectedSystem, setSelectedSystem] = useState("skeletal");
  const [selectedView, setSelectedView] = useState("anterior");
  const [isAnimating, setIsAnimating] = useState(false);

  const anatomySystems = [
    { id: "skeletal", label: "Skeletal System", icon: "🦴", color: "from-gray-400 to-gray-600" },
    { id: "muscular", label: "Muscular System", icon: "💪", color: "from-red-400 to-red-600" },
    { id: "cardiovascular", label: "Cardiovascular", icon: "❤️", color: "from-red-500 to-pink-600" },
    { id: "nervous", label: "Nervous System", icon: "🧠", color: "from-yellow-400 to-orange-500" },
    { id: "respiratory", label: "Respiratory", icon: "🫁", color: "from-blue-400 to-cyan-500" },
    { id: "digestive", label: "Digestive System", icon: "🫃", color: "from-green-400 to-emerald-600" },
  ];

  const anatomyViews = [
    { id: "anterior", label: "Anterior (Front)" },
    { id: "posterior", label: "Posterior (Back)" },
    { id: "lateral", label: "Lateral (Side)" },
    { id: "sagittal", label: "Sagittal (Cross-section)" },
  ];

  const physiologyAnimations = [
    { id: "heartbeat", label: "Cardiac Cycle", icon: "💓" },
    { id: "breathing", label: "Respiratory Cycle", icon: "🫁" },
    { id: "bloodflow", label: "Blood Circulation", icon: "🩸" },
    { id: "digestion", label: "GI Motility", icon: "🔄" },
    { id: "muscle", label: "Muscle Contraction", icon: "💪" },
  ];

  return (
    <div className="space-y-8">
      {/* System Selection */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">3D Anatomy Explorer</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {anatomySystems.map((system) => (
            <button
              key={system.id}
              onClick={() => setSelectedSystem(system.id)}
              className={`p-4 rounded-2xl border-2 transition-all ${
                selectedSystem === system.id
                  ? `border-${theme.accent} bg-${theme.light}`
                  : "border-gray-200 hover:border-gray-300 bg-white"
              }`}
            >
              <div className="text-center">
                <div className="text-3xl mb-2">{system.icon}</div>
                <div className="text-sm font-medium text-gray-900">{system.label}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* 3D Model Area */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  {anatomySystems.find(s => s.id === selectedSystem)?.label}
                </h3>
                <div className="flex space-x-2">
                  <button className="px-3 py-1 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                    Reset View
                  </button>
                  <button className="px-3 py-1 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                    Fullscreen
                  </button>
                </div>
              </div>
            </div>
            
            {/* 3D Model Placeholder */}
            <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative overflow-hidden">
              <div className="text-center">
                <div className="text-8xl mb-4 animate-pulse">
                  {anatomySystems.find(s => s.id === selectedSystem)?.icon}
                </div>
                <h3 className="text-2xl font-bold text-gray-700 mb-2">3D Model Viewer</h3>
                <p className="text-gray-600 max-w-md">
                  Interactive 3D model of the {anatomySystems.find(s => s.id === selectedSystem)?.label.toLowerCase()}. 
                  Click and drag to rotate, scroll to zoom.
                </p>
                <div className="mt-6 text-sm text-gray-500">
                  🖱️ Click & Drag to Rotate • 🔍 Scroll to Zoom • 📱 Touch Gestures Supported
                </div>
              </div>
              
              {/* Simulated 3D controls overlay */}
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 space-y-2">
                <button className="block w-8 h-8 bg-gray-200 rounded hover:bg-gray-300 transition-colors">🔄</button>
                <button className="block w-8 h-8 bg-gray-200 rounded hover:bg-gray-300 transition-colors">🔍</button>
                <button className="block w-8 h-8 bg-gray-200 rounded hover:bg-gray-300 transition-colors">📐</button>
              </div>
            </div>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="space-y-6">
          {/* View Controls */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">View Controls</h4>
            <div className="space-y-3">
              {anatomyViews.map((view) => (
                <button
                  key={view.id}
                  onClick={() => setSelectedView(view.id)}
                  className={`w-full p-3 text-left rounded-lg border transition-all ${
                    selectedView === view.id
                      ? `border-${theme.accent} bg-${theme.light}`
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="font-medium text-gray-900">{view.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Layer Controls */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Layers</h4>
            <div className="space-y-3">
              <label className="flex items-center space-x-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-gray-700">Bones</span>
              </label>
              <label className="flex items-center space-x-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-gray-700">Muscles</span>
              </label>
              <label className="flex items-center space-x-3">
                <input type="checkbox" className="rounded" />
                <span className="text-gray-700">Organs</span>
              </label>
              <label className="flex items-center space-x-3">
                <input type="checkbox" className="rounded" />
                <span className="text-gray-700">Blood Vessels</span>
              </label>
              <label className="flex items-center space-x-3">
                <input type="checkbox" className="rounded" />
                <span className="text-gray-700">Nerves</span>
              </label>
            </div>
          </div>

          {/* Transparency */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Transparency</h4>
            <input
              type="range"
              min="0"
              max="100"
              defaultValue="0"
              className="w-full"
            />
            <div className="flex justify-between text-sm text-gray-500 mt-1">
              <span>Opaque</span>
              <span>Transparent</span>
            </div>
          </div>
        </div>
      </div>

      {/* Physiology Animations */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Animated Physiology</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {physiologyAnimations.map((animation) => (
            <button
              key={animation.id}
              onClick={() => setIsAnimating(!isAnimating)}
              className={`p-6 rounded-2xl border-2 transition-all bg-white hover:shadow-md ${
                isAnimating ? `border-${theme.accent} bg-${theme.light}` : "border-gray-200"
              }`}
            >
              <div className="text-center">
                <div className={`text-4xl mb-3 ${isAnimating ? 'animate-pulse' : ''}`}>
                  {animation.icon}
                </div>
                <div className="text-sm font-medium text-gray-900">{animation.label}</div>
                <div className="text-xs text-gray-500 mt-1">
                  {isAnimating ? "Playing..." : "Click to animate"}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
