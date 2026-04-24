import { useState } from 'react'
import './index.css'
import Login from './pages/Login'
import Home from './pages/Home'
import Receive from './pages/Receive'
import Ship from './pages/Ship'
import Inventory from './pages/Inventory'
import Products from './pages/Products'

const PAGES = ['home', 'receive', 'ship', 'inventory', 'products']

function NavIcon({ page }) {
  const icons = {
    home: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 12L12 3l9 9"/><path d="M9 21V12h6v9"/></svg>,
    receive: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3v13"/><path d="M7 11l5 5 5-5"/><path d="M3 21h18"/></svg>,
    ship: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3"/><rect x="9" y="11" width="14" height="10" rx="2"/><circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/></svg>,
    inventory: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>,
    products: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>,
  }
  return icons[page] || null
}

const NAV_LABELS = { home: 'Главная', receive: 'Приёмка', ship: 'Отгрузка', inventory: 'Учёт', products: 'Товары' }

export default function App() {
  const [user, setUser] = useState(null)
  const [page, setPage] = useState('home')

  if (!user) return <Login onLogin={setUser} />

  const renderPage = () => {
    if (page === 'home') return <Home user={user} />
    if (page === 'receive') return <Receive user={user} />
    if (page === 'ship') return <Ship user={user} />
    if (page === 'inventory') return <Inventory user={user} />
    if (page === 'products') return <Products />
    return null
  }

  return (
    <div className="app">
      {renderPage()}
      <nav className="bottom-nav">
        {PAGES.map(p => (
          <button key={p} className={`nav-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>
            <NavIcon page={p} />
            {NAV_LABELS[p]}
          </button>
        ))}
      </nav>
    </div>
  )
}
