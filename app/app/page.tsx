import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'

export default function AppHome() {
  return (
    <div className="grid gap-6 sm:grid-cols-3">
      <Card className="sm:col-span-2">
        <CardHeader>
          <CardTitle>Your Wealth Tower</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span>Level 1 · Seedling</span>
              <span className="text-muted">42%</span>
            </div>
            <Progress value={42} />
            <div className="flex gap-3">
              <Button>Do today’s action</Button>
              <Button variant="secondary">View streak</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daily Actions</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted">
          Placeholder list of tiny actions. Check back soon!
        </CardContent>
      </Card>
    </div>
  )
}
