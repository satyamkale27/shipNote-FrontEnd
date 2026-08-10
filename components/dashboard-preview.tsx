import Image from "next/image"

export function DashboardPreview() {
  return (
    <div className="w-[calc(100vw-32px)] md:w-[1100px] rounded-2xl overflow-hidden shadow-2xl border border-blue-100/40 bg-white ring-1 ring-black/5">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-slate-50 to-purple-50/40">
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-400/80" />
        </div>
        <span className="text-xs text-muted-foreground font-medium ml-2">Published Changelog</span>
      </div>
      <Image
        src="/more-assets/shipnote-changlog-sample.png"
        alt="ShipNote published changelog example"
        width={1600}
        height={1000}
        className="w-full h-auto"
      />
    </div>
  )
}
