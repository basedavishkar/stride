import { Navbar } from '@/components/ui/navbar'
import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard'

export default function OnboardingPage() {
  return (
    <div>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
        <OnboardingWizard />
      </main>
    </div>
  )
}
