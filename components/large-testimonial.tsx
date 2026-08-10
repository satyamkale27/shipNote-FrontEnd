import Image from "next/image"

export function LargeTestimonial() {
  return (
    <section className="w-full px-6 overflow-hidden flex justify-center items-center bg-gradient-to-b from-white to-gray-50/50">
      <div className="flex-1 flex flex-col justify-start items-start overflow-hidden">
        <div className="self-stretch px-6 py-8 md:px-8 md:py-12 lg:py-16 flex flex-col justify-start items-start gap-2">
          <div className="self-stretch flex justify-between items-center">
            <div className="flex-1 px-6 py-6 md:px-8 lg:px-12 md:py-6 lg:py-8 overflow-hidden rounded-2xl bg-white/80 backdrop-blur-sm border border-gray-100/50 shadow-lg flex flex-col justify-center items-center gap-6 md:gap-8">
              <div className="w-full max-w-[1024px] text-center text-foreground leading-7 md:leading-10 lg:leading-[64px] font-medium text-lg md:text-3xl lg:text-6xl">
                {
                  "ShipNote transformed our release process. What used to take hours now takes minutes, and our users love the professional changelogs."
                }
              </div>
              <div className="flex justify-center items-center gap-5">
                <div className="w-12 h-12 relative rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <span className="text-white font-semibold text-lg">SC</span>
                </div>
                <div className="flex flex-col justify-start items-start">
                  <div className="text-foreground text-base font-medium leading-6">Sarah Chen</div>
                  <div className="text-muted-foreground text-sm font-normal leading-6">Engineering Lead at TechStartup</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
