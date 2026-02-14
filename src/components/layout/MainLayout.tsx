import { ReactNode } from 'react'
import Sidebar from './Sidebar'
import TopNav from './TopNav'

interface MainLayoutProps {
  children: ReactNode
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-clinical-white">
      <Sidebar />
      <TopNav />
      <main className="ml-64 pt-16 min-h-screen">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
