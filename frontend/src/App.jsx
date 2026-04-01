import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import RootLayout from './components/Layout/RootLayout'

// Pages
import Home from './pages/Public/Home'
import Gallery from './pages/Public/Gallery'
import Notices from './pages/Public/Notices'
import Results from './pages/Public/Results'
import Achievements from './pages/Public/Achievements'
import Placements from './pages/Public/Placements'
import Login from './pages/Auth/Login'
import Dashboard from './pages/Dashboard/Dashboard'

function App() {
  const { user, token } = useAuth()

  const ProtectedRoute = ({ children }) => {
    if (!token) {
      return <Navigate to="/login" replace />
    }
    return children
  }

  return (
    <Router>
      <Routes>
        <Route element={<RootLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/notices" element={<Notices />} />
          <Route path="/results" element={<Results />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/placements" element={<Placements />} />
          <Route path="/login" element={<Login />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
