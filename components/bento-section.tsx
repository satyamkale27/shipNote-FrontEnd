import { GitBranch, Zap, AlertCircle } from "lucide-react"

const FeatureCard = ({ icon: Icon, title, description }) => (
  <div className="group relative overflow-hidden rounded-2xl border border-blue-100/30 bg-gradient-to-br from-white to-blue-50/50 p-8 hover:shadow-lg transition-all duration-300 hover:border-blue-200/50">
    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />

    <div className="relative z-10 space-y-4">
      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <h3 className="text-lg font-bold text-foreground">{title}</h3>
        <p className="text-muted-foreground mt-2">{description}</p>
      </div>
    </div>
  </div>
)

export function BentoSection() {
  const features = [
    {
      icon: GitBranch,
      title: "GitHub CI/CD Integration",
      description:
        "Seamlessly connect your GitHub repositories and automatically generate changelogs on every release.",
    },
    {
      icon: Zap,
      title: "Auto-Generate from Commits",
      description: "Intelligently parse commit messages and create organized, readable changelogs in seconds.",
    },
    {
      icon: AlertCircle,
      title: "Breaking Changes Detection",
      description: "Automatically identify and highlight breaking changes to keep your users informed.",
    },
  ]

  return (
    <section id="features-section" className="relative w-full px-6 py-16 md:py-24 lg:py-32 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
            Powerful Features for Modern Teams
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to create professional changelogs that your users will love.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </div>
    </section>
  )
}
