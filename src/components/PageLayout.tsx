import Sidebar from './Sidebar'
import Header from './Header'
import RightBar from './RightBar'

interface Props {
  activePage: string
  onNavigate: (page: string) => void
  children: React.ReactNode
}

export default function PageLayout({ activePage, onNavigate, children }: Props) {
  return (
    <div className="app-root">
      <Sidebar activePage={activePage} onNavigate={onNavigate} />
      <div className="main-area">
        <Header onNavigate={onNavigate} />
        {children}
      </div>
      <RightBar />
    </div>
  )
}
