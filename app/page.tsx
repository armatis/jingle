import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <h1 className="text-4xl font-bold tracking-tight mb-4">
        Guitar Tab Collaboration Tool
      </h1>
      <p className="text-muted-foreground mb-8">
        Create and collaborate on guitar tabs in real-time
      </p>
      <Link
        href="/project/new"
        className="bg-primary text-primary-foreground px-6 py-3 rounded-md hover:opacity-90 transition-opacity font-medium"
      >
        Create New Project
      </Link>
    </div>
  )
}
