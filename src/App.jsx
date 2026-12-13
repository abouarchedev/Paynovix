import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import AuthPage from './pages/Auth.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Transactions from './pages/Transactions.jsx'
import Budgets from './pages/Budgets.jsx'
import Categories from './pages/Categories.jsx'
import MyCard from './pages/MyCard.jsx'
import Converter from './pages/Converter.jsx'
import Reports from './pages/Reports.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import NotFound from './pages/NotFound.jsx'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import { CurrencyProvider } from './context/CurrencyContext.jsx'
import { FinanceProvider } from './context/FinanceContext.jsx'

function Protected(){
 const {user}=useAuth()
 return user?<FinanceProvider key={user.id}><Layout/></FinanceProvider>:<Navigate to="/connexion" replace/>
}

export default function App(){
 return <AuthProvider><CurrencyProvider><Routes>
  <Route path="/connexion" element={<AuthPage key="login"/>}/><Route path="/inscription" element={<AuthPage key="register" signup/>}/>
  <Route element={<Protected/>}>
   <Route index element={<Dashboard/>}/><Route path="/transactions" element={<Transactions/>}/><Route path="/carte" element={<MyCard/>}/>
   <Route path="/budgets" element={<Budgets/>}/><Route path="/categories" element={<Categories/>}/><Route path="/convertisseur" element={<Converter/>}/>
   <Route path="/rapports" element={<Reports/>}/><Route path="/parametres" element={<SettingsPage/>}/><Route path="*" element={<NotFound/>}/>
  </Route>
 </Routes></CurrencyProvider></AuthProvider>
}
