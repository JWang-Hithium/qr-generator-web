import { Button } from '@/components/ui/button'

function App() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 text-center">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          React + shadcn/ui
        </h1>
        <p className="text-muted-foreground">
          Start building with your component library.
        </p>
      </div>
      <Button>Get started</Button>
    </main>
  )
}

export default App
