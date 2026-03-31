import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import Dashboard from '../pages/Dashboard'
import PatientsPage from '../pages/PatientsPage'
import AppointmentsPage from '../pages/AppointmentsPage'
import FinancePage from '../pages/FinancePage'

export default function AppPage() {
  const { user, currentSection, setCurrentSection } = useApp()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div id="pg-app" style={{ display: 'flex' }}>
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentSection={currentSection}
        onNavClick={(section) => {
          setCurrentSection(section)
          setSidebarOpen(false)
        }}
      />

      <div className="app-body">
        <Topbar
          user={user}
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          onSearch={(query) => {
            // Implement search
            console.log('Search:', query)
          }}
        />

        <main className="main">
          {currentSection === 's-dashboard' && <Dashboard />}
          {currentSection === 's-patients' && <PatientsPage />}
          {currentSection === 's-appts' && <AppointmentsPage />}
          {currentSection === 's-finance' && <FinancePage />}
        </main>
      </div>
    </div>
  )
}
