import { translate } from './i18n/language.js'
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
const Layout = lazy(() => import('./components/layout/Layout.jsx'))
import AuthPage from './pages/Auth.jsx'
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const Transactions = lazy(() => import('./pages/Transactions.jsx'))
const Budgets = lazy(() => import('./pages/Budgets.jsx'))
const Categories = lazy(() => import('./pages/Categories.jsx'))
const MyCard = lazy(() => import('./pages/MyCard.jsx'))
const Converter = lazy(() => import('./pages/Converter.jsx'))
const Reports = lazy(() => import('./pages/Reports.jsx'))
const Planning = lazy(() => import('./pages/Planning.jsx'))
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'))
import NotFound from './pages/NotFound.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { useAuth } from './hooks/useAuth.js'
import { CurrencyProvider } from './context/CurrencyContext.jsx'
import { FinanceProvider } from './context/FinanceContext.jsx'

function Protected() {
  const { user } = useAuth()
  return user ? (
    <FinanceProvider key={user.id}>
      <Layout />
    </FinanceProvider>
  ) : (
    <Navigate to="/connexion" replace />
  )
}

export default function App() {
  return (
    <AuthProvider>
      <CurrencyProvider>
        <Suspense
          fallback={
            <main className="route-loading" role="status">
              {translate('Chargement de Paynovix…')}
            </main>
          }
        >
          <Routes>
            <Route path="/connexion" element={<AuthPage key="login" />} />
            <Route path="/inscription" element={<AuthPage key="register" signup />} />
            <Route element={<Protected />}>
              <Route index element={<Dashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/carte" element={<MyCard />} />
              <Route path="/budgets" element={<Budgets />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/convertisseur" element={<Converter />} />
              <Route path="/rapports" element={<Reports />} />
              <Route path="/planification" element={<Planning />} />
              <Route path="/parametres" element={<SettingsPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </CurrencyProvider>
    </AuthProvider>
  )
}
