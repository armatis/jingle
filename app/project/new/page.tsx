import Link from 'next/link'
import TabEditor from '@/components/TabEditor'

export default function NewProject() {
  return (
    <div className="w-full min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold tracking-tight">New Tab</h1>
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Back to Home
          </Link>
        </div>
        <TabEditor />
      </div>
    </div>
  )
}
