export function SocialProof() {
  return (
    <section className="self-stretch py-12 md:py-16 flex flex-col justify-center items-center gap-8 overflow-hidden">
      <div className="text-center">
        <p className="text-muted-foreground text-sm font-medium">Trusted by developers at leading companies</p>
      </div>
      <div className="self-stretch grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 justify-items-center px-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="w-24 h-12 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center text-xs font-semibold text-blue-600 hover:shadow-md transition-shadow"
          >
            Company {i + 1}
          </div>
        ))}
      </div>
    </section>
  )
}
