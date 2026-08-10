import { Star } from "lucide-react"

const testimonials = [
  {
    quote:
      "ShipNote saved us hours every release. Our changelogs are now professional and consistent without any manual work.",
    name: "Sarah Chen",
    company: "TechStartup Inc",
    role: "Engineering Lead",
  },
  {
    quote:
      "The automatic breaking changes detection is a lifesaver. Our users always know what might break in new releases.",
    name: "Marcus Johnson",
    company: "DevTools Co",
    role: "Product Manager",
  },
  {
    quote: "Integrating with our GitHub workflow was seamless. It just works, and our team loves it.",
    name: "Elena Rodriguez",
    company: "CloudServices Ltd",
    role: "DevOps Engineer",
  },
  {
    quote:
      "We switched from manual changelog management to ShipNote and never looked back. Best decision for our team.",
    name: "David Park",
    company: "OpenSource Foundation",
    role: "Project Lead",
  },
  {
    quote:
      "The customization options let us match our brand perfectly. Our changelogs now look as professional as our product.",
    name: "Lisa Thompson",
    company: "SaaS Platform",
    role: "Marketing Director",
  },
  {
    quote:
      "ShipNote's API is powerful and well-documented. We built custom integrations that fit our workflow perfectly.",
    name: "James Wilson",
    company: "Enterprise Solutions",
    role: "Tech Lead",
  },
]

const TestimonialCard = ({ quote, name, company, role }) => (
  <div className="group relative rounded-2xl border border-blue-100/30 bg-white p-6 hover:shadow-lg hover:border-blue-200/50 transition-all duration-300">
    <div className="space-y-4">
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
        ))}
      </div>
      <p className="text-foreground leading-relaxed">{quote}</p>
      <div className="pt-2 border-t border-blue-100/30">
        <p className="font-semibold text-foreground">{name}</p>
        <p className="text-sm text-muted-foreground">
          {role} at {company}
        </p>
      </div>
    </div>
  </div>
)

export function TestimonialGridSection() {
  return (
    <section id="testimonials-section" className="relative w-full px-6 py-16 md:py-24 lg:py-32 bg-white">
      <div className="max-w-7xl mx-auto">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={index} {...testimonial} />
          ))}
        </div>
      </div>
    </section>
  )
}
