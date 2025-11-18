import { Navbar } from '@/components/ui/navbar'
import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard'
import { WorldBackground } from '@/components/world/WorldBackground'

export default function OnboardingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050720] text-white">
      <WorldBackground />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-16 pt-12 sm:px-6">
          <OnboardingWizard />
        </main>
      </div>
    </div>
  )
}
