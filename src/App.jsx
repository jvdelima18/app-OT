import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Auth from './components/Auth'
import RidesTab from './components/RidesTab'
import EventsTab from './components/EventsTab'
import TeamTab from './components/TeamTab'
import RankingTab from './components/RankingTab'
import {
  Bike,
  Trophy,
  Mountain,
  ShieldCheck,
  LogOut,
  Loader2,
  Crown,
  Award,
  KeyRound
} from 'lucide-react'

export default function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('rides')
  const [headerImgError, setHeaderImgError] = useState(false)

  const [isRecoveringPassword, setIsRecoveringPassword] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [updatingPassword, setUpdatingPassword] = useState(false)
  const [recoveryMessage, setRecoveryMessage] = useState({ type: '', text: '' })

  const fetchProfile = async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (!error && data) {
      setProfile(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) {
        fetchProfile(session.user.id)
      } else {
        setLoading(false)
      }
    })

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveringPassword(true)
      }
      setSession(session)
      if (session) {
        setLoading(true)
        fetchProfile(session.user.id)
      } else {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    setUpdatingPassword(true)
    setRecoveryMessage({ type: '', text: '' })

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })

    setUpdatingPassword(false)

    if (error) {
      setRecoveryMessage({ type: 'error', text: error.message })
    } else {
      setNewPassword('')
      setIsRecoveringPassword(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setActiveTab('rides')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-300 gap-3">
        <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
        <p className="text-xs text-slate-400">Carregando OITICICA TEAM...</p>
      </div>
    )
  }

  if (isRecoveringPassword) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center px-4 py-8">
        <div className="max-w-md w-full mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mb-3">
              <KeyRound className="w-7 h-7 text-amber-400" />
            </div>
            <h1 className="text-xl font-bold text-white">Definir Nova Senha</h1>
            <p className="text-xs text-slate-400 mt-1">
              Digite sua nova senha abaixo para acessar o OITICICA TEAM
            </p>
          </div>

          {recoveryMessage.text && (
            <div className="mb-4 p-3 rounded-xl text-sm border bg-red-500/10 border-red-500/30 text-red-300">
              {recoveryMessage.text}
            </div>
          )}

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Nova Senha (minimo 6 caracteres)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="********"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={updatingPassword}
              className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {updatingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
              Salvar Nova Senha e Entrar
            </button>
          </form>
        </div>
      </div>
    )
  }

  if (!session) {
    return <Auth />
  }

  const userRole = profile?.role || 'membro'

  const renderRoleTag = () => {
    if (userRole === 'dev') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
          <ShieldCheck className="w-3 h-3" />
          DEV
        </span>
      )
    }
    if (userRole === 'capitao') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <Crown className="w-3 h-3" />
          CAPITAO
        </span>
      )
    }
    if (userRole === 'co_capitao') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
          <Award className="w-3 h-3" />
          CO-CAPITAO
        </span>
      )
    }
    return null
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      <header className="sticky top-0 z-20 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {!headerImgError ? (
              <div className="w-9 h-9 rounded-xl overflow-hidden border border-amber-500/30 bg-slate-950 shrink-0 flex items-center justify-center">
                <img
                  src="/logo-ot.png"
                  alt="OITICICA TEAM"
                  onError={() => setHeaderImgError(true)}
                  className="w-full h-full object-contain p-1.5"
                />
              </div>
            ) : (
              <div className="w-9 h-9 bg-amber-500/15 border border-amber-500/30 rounded-xl flex items-center justify-center shrink-0">
                <Bike className="w-5 h-5 text-amber-400" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-bold tracking-tight text-white">
                  OITICICA TEAM
                </h1>
                {renderRoleTag()}
              </div>
              <p className="text-[11px] text-slate-400">
                Ola, {profile?.nome || 'Ciclista'}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Sair da conta"
            className="text-slate-400 hover:text-red-400 p-2 rounded-xl bg-slate-950/60 border border-slate-800 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-5">
        {activeTab === 'rides' && (
          <RidesTab session={session} userRole={userRole} />
        )}
        {activeTab === 'events' && (
          <EventsTab session={session} userRole={userRole} />
        )}
        {activeTab === 'ranking' && (
          <RankingTab session={session} userRole={userRole} />
        )}
        {activeTab === 'team' && userRole === 'dev' && (
          <TeamTab session={session} userRole={userRole} />
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-20 bg-slate-900/95 backdrop-blur-md border-t border-slate-800">
        <div className="max-w-xl mx-auto flex items-center justify-around py-2 px-2">
          <button
            onClick={() => setActiveTab('rides')}
            className={`flex flex-col items-center gap-1 py-1.5 px-4 rounded-xl transition cursor-pointer ${
              activeTab === 'rides'
                ? 'text-amber-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bike className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Pedais</span>
          </button>

          <button
            onClick={() => setActiveTab('events')}
            className={`flex flex-col items-center gap-1 py-1.5 px-4 rounded-xl transition cursor-pointer ${
              activeTab === 'events'
                ? 'text-amber-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Provas Alvo</span>
          </button>

          <button
            onClick={() => setActiveTab('ranking')}
            className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition cursor-pointer ${
              activeTab === 'ranking'
                ? 'text-amber-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mountain className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Bolao</span>
          </button>

          {userRole === 'dev' && (
            <button
              onClick={() => setActiveTab('team')}
              className={`flex flex-col items-center gap-1 py-1.5 px-4 rounded-xl transition cursor-pointer ${
                activeTab === 'team'
                  ? 'text-purple-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
              <span className="text-[11px] font-semibold">Equipe</span>
            </button>
          )}
        </div>
      </nav>
    </div>
  )
}