import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Auth from './components/Auth'
import RidesTab from './components/RidesTab'
import EventsTab from './components/EventsTab'
import TeamTab from './components/TeamTab'
import {
  Bike,
  Trophy,
  ShieldCheck,
  LogOut,
  Loader2,
  Crown,
  Award
} from 'lucide-react'

export default function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('rides')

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
    } = supabase.auth.onAuthStateChange((_event, session) => {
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
          CAPITÃO
        </span>
      )
    }
    if (userRole === 'co_capitao') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
          <Award className="w-3 h-3" />
          CO-CAPITÃO
        </span>
      )
    }
    return null
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      {/* Cabeçalho fixo no topo */}
      <header className="sticky top-0 z-20 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-amber-500/15 border border-amber-500/30 rounded-xl flex items-center justify-center">
              <Bike className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-bold tracking-tight text-white">
                  OITICICA TEAM
                </h1>
                {renderRoleTag()}
              </div>
              <p className="text-[11px] text-slate-400">
                Olá, {profile?.nome || 'Ciclista'}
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

      {/* Conteúdo principal */}
      <main className="max-w-xl mx-auto px-4 pt-5">
        {activeTab === 'rides' && (
          <RidesTab session={session} userRole={userRole} />
        )}
        {activeTab === 'events' && (
          <EventsTab session={session} userRole={userRole} />
        )}
        {activeTab === 'team' && userRole === 'dev' && (
          <TeamTab session={session} userRole={userRole} />
        )}
      </main>

      {/* Barra de navegação inferior (estilo app mobile) */}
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
