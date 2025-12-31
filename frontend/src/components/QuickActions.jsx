import { MessageSquare, FileText, Map } from "lucide-react";

function QuickActions({ onSelect }) {
  const actions = [
    {
      icon: MessageSquare,
      title: "AI Career Q&A",
      description: "Instant intelligent answers to your career questions",
      points: [
        "Real-time AI responses",
        "Personalized guidance",
        "Market insights",
      ],
      prompt:
        "I would like to discuss my career path and get guidance on my next steps.",
      gradient: "from-blue-500 to-cyan-500",
      border: "border-blue-400/30",
    },
    {
      icon: FileText,
      title: "Resume Analyzer",
      description: "AI-powered resume optimization and feedback",
      points: ["Deep analysis", "ATS optimization", "Instant feedback"],
      prompt:
        "I would like help reviewing and improving my resume. Can you guide me through what information you need?",
      gradient: "from-purple-500 to-pink-500",
      border: "border-pink-400/30",
    },
    {
      icon: Map,
      title: "Roadmap Generator",
      description: "Personalized career pathways with AI planning",
      points: ["Custom pathways", "Skill mapping", "Smart milestones"],
      prompt:
        "I want to create a career roadmap. Can you help me plan my career progression?",
      gradient: "from-orange-500 to-red-500",
      border: "border-orange-400/30",
    },
  ];

  return (
    <section className="px-6 py-10 text-white">
      {/* ===== HERO ===== */}
      <div className="mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur border border-white/20 mb-6">
          <span className="text-sm">⚡ Welcome back, Rishil Aman</span>
        </div>

        <h1 className="text-5xl font-extrabold mb-4">
          Your AI Career Tools
        </h1>

        <p className="text-lg text-white/70 max-w-2xl">
          Next-generation career intelligence at your fingertips
        </p>
      </div>

      {/* ===== CARDS ===== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => onSelect(action.prompt)}
            className={`group relative text-left rounded-3xl p-8 min-h-[420px]
              bg-white/10 backdrop-blur-xl border ${action.border}
              hover:shadow-2xl hover:-translate-y-2 transition-all overflow-hidden`}
          >
            {/* Gradient glow */}
            <div
              className={`absolute inset-0 bg-gradient-to-br ${action.gradient}
              opacity-0 group-hover:opacity-20 transition-opacity`}
            />

            <div className="relative z-10">
              {/* Icon */}
              <div
                className={`w-14 h-14 mb-6 rounded-2xl flex items-center justify-center
                bg-gradient-to-br ${action.gradient} shadow-lg`}
              >
                <action.icon className="w-7 h-7 text-white" />
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold mb-4">
                {action.title}
              </h3>

              {/* Description */}
              <p className="text-white/70 mb-6">
                {action.description}
              </p>

              {/* Bullet points */}
              <ul className="space-y-3 mb-10">
                {action.points.map((point, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 rounded-full bg-white/70" />
                    {point}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <div className="flex items-center gap-2 font-semibold text-white">
                Get Started <span className="text-xl">→</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

export default QuickActions;
