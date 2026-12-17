import Link from "next/link";
import { ArrowRight, BadgeCheck, Bot, FileHeart, Lock, MessageSquareHeart, ShieldAlert, Sparkles, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AiPromo() {
  return (
    <section className="section-pad">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2.2rem] bg-pine text-white">
          <div className="pointer-events-none absolute -right-16 -top-24 size-96 rounded-full bg-mint/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-10 size-80 rounded-full bg-coral/20 blur-3xl" />
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-10" />

          <div className="relative grid gap-12 p-7 sm:p-12 lg:grid-cols-2 lg:items-center lg:p-16">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-mint">
                <Sparkles className="size-3.5" /> AI Health Assistant
              </span>
              <h2 className="mt-5 font-display text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-balance sm:text-[42px]">
                Not sure which specialist to see? Describe your symptoms.
              </h2>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/70">
                The CareSync assistant listens, flags warning signs that need urgent care, and points you to the right
                department at Fouad Al-Khateeb Hospital — then suggests available specialists you can book straight
                away.
              </p>

              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: Stethoscope, text: "Department recommendation" },
                  { icon: ShieldAlert, text: "Red-flag & urgency checks" },
                  { icon: BadgeCheck, text: "Matched verified specialists" },
                  { icon: FileHeart, text: "Clear, practical next steps" },
                ].map((item) => (
                  <li key={item.text} className="flex items-center gap-2.5 text-[13.5px] font-semibold text-white/85">
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/10 text-mint">
                      <item.icon className="size-4" />
                    </span>
                    {item.text}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button render={<Link href="/ai-assistant" />} variant="coral" size="lg" className="rounded-2xl">
                  <MessageSquareHeart className="size-4" /> Ask the assistant
                  <ArrowRight className="size-4" />
                </Button>
                <span className="inline-flex items-center gap-2 text-xs font-medium text-white/60">
                  <Lock className="size-3.5" /> No account needed · Private by design
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <div className="rounded-[1.8rem] border border-white/15 bg-white/[0.07] p-4 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 place-items-center rounded-xl bg-mint text-pine">
                      <Bot className="size-[18px]" />
                    </span>
                    <div>
                      <p className="text-[13px] font-bold">CareSync Assistant</p>
                      <p className="text-[10.5px] text-mint">Online · Clinical triage</p>
                    </div>
                  </div>
                  <Sparkles className="size-4 text-coral" />
                </div>

                <div className="space-y-3 pt-4 text-[13px] leading-relaxed">
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-white/12 px-4 py-2.5 text-white/90">
                    I&apos;ve had a throbbing headache with light sensitivity for 3 days. Which doctor should I see?
                  </div>
                  <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-mint px-4 py-3 text-pine">
                    <p>
                      Your symptoms sound like a migraine pattern. A <strong>Neurology</strong> consultation is the best
                      first step — unless you have sudden weakness, fever with neck stiffness, or visual loss, which need
                      emergency care.
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10.5px] font-bold">
                      <span className="rounded-full bg-pine/10 px-2 py-0.5">Neurology</span>
                      <span className="rounded-full bg-pine/10 px-2 py-0.5">Routine · book soon</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-[11.5px] text-white/65">
                    <ShieldAlert className="size-4 shrink-0 text-coral" />
                    Not a diagnosis. For emergencies call +880 341 523 999.
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-3 hidden rotate-3 items-center gap-2 rounded-2xl border border-white/15 bg-pine px-3.5 py-2.5 text-[11.5px] font-bold shadow-xl sm:flex">
                <BadgeCheck className="size-4 text-mint" /> 3 matched specialists
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
