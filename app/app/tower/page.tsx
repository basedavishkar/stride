import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { XPBar } from '@/components/progression/XPBar'
import { WealthTower } from '@/components/progression/WealthTower'

export default function TowerPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Your Wealth Tower</CardTitle>
        </CardHeader>
        <CardContent>
          <XPBar />
          <div className="mt-6">
            <WealthTower />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
