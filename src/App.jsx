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
  KeyRound,
  Menu,
  X,
  Search,
  ChevronRight,
  Sparkles,
  Flame
} from 'lucide-react'

export default function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('rides')
  const [headerImgError, setHeaderImgError] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sidebarSearch, setSidebarSearch] = useState('')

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
    setMobileMenuOpen(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#081028] flex flex-col items-center justify-center text-slate-300 gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#CB3CFF] to-[#00C2FF] p-[1px]">
          <div className="w-full h-full bg-[#081028] rounded-2xl flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-[#CB3CFF] animate-spin" />
          </div>
        </div>
        <p className="text-xs font-medium tracking-wide text-slate-400">Carregando OITICICA TEAM...</p>
      </div>
    )
  }

  if (isRecoveringPassword) {
    return (
      <div className="min-h-screen bg-[#081028] text-slate-100 flex flex-col justify-center px-4 py-8">
        <div className="max-w-md w-full mx-auto bg-[#0B1739] border border-slate-800/80 rounded-2xl p-6 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 bg-[#CB3CFF]/15 border border-[#CB3CFF]/30 rounded-2xl flex items-center justify-center mb-3">
              <KeyRound className="w-7 h-7 text-[#CB3CFF]" />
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
                className="w-full bg-[#081028] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#CB3CFF]"
              />
            </div>

            <button
              type="submit"
              disabled={updatingPassword}
              className="w-full bg-gradient-to-r from-[#CB3CFF] to-[#7F25FB] hover:opacity-95 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#CB3CFF]/20"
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
  const firstName = (profile?.nome || 'Ciclista').split(' ')[0]

  const navItems = [
    {
      id: 'rides',
      label: 'Pedais & Treinos',
      subtitle: 'Agenda, rotas e confirmacoes do pelotao',
      icon: Bike,
      badge: 'Ativo'
    },
    {
      id: 'ranking',
      label: 'Bolao Altimetria',
      subtitle: 'Ranking oficial de escalada (0,2 pt/m)',
      icon: Mountain,
      badge: '0,2 pt/m'
    },
    {
      id: 'events',
      label: 'Provas Alvo',
      subtitle: 'Calendario de competicoes e desafios',
      icon: Trophy,
      badge: null
    },
    ...(userRole === 'dev'
      ? [
          {
            id: 'team',
            label: 'Gestao da Equipe',
            subtitle: 'Controle de membros e permissoes',
            icon: ShieldCheck,
            badge: 'DEV'
          }
        ]
      : [])
  ]

  const filteredNavItems = navItems.filter(
    (item) =>
      item.label.toLowerCase().includes(sidebarSearch.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(sidebarSearch.toLowerCase())
  )

  const currentTabInfo = navItems.find((item) => item.id === activeTab) || navItems[0]

  const renderRoleBadge = () => {
    if (userRole === 'dev') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#CB3CFF]/15 text-[#E28BFF] border border-[#CB3CFF]/30">
          <ShieldCheck className="w-3 h-3" />
          DEV
        </span>
      )
    }
    if (userRole === 'capitao') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <Crown className="w-3 h-3" />
          CAPITAO
        </span>
      )
    }
    if (userRole === 'co_capitao') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#00C2FF]/15 text-[#5CE1FF] border border-[#00C2FF]/30">
          <Award className="w-3 h-3" />
          CO-CAPITAO
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
        ATLETA
      </span>
    )
  }

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId)
    setMobileMenuOpen(false)
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#081028] text-slate-200 select-none">
      {/* Logo / Marca */}
      <div className="px-5 pt-6 pb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {!headerImgError ? (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#CB3CFF] to-[#00C2FF] p-[1.5px] shrink-0 shadow-lg shadow-[#CB3CFF]/20">
              <div className="w-full h-full bg-[#0B1739] rounded-[10px] flex items-center justify-center overflow-hidden">
                <img
                  src="/logo-ot.png"
                  alt="OITICICA TEAM"
                  onError={() => setHeaderImgError(true)}
                  className="w-full h-full object-contain p-1.5"
                />
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#CB3CFF] to-[#00C2FF] flex items-center justify-center shrink-0 shadow-lg shadow-[#CB3CFF]/25">
              <Bike className="w-5 h-5 text-white" />
            </div>
          )}
          <div>
            <h1 className="text-sm font-extrabold tracking-wide text-white leading-tight">
              OITICICA TEAM
            </h1>
            <p className="text-[11px] text-slate-400">Pelotao & Performance</p>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#0B1739] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Campo de Busca estilo Dashdark X */}
      <div className="px-4 mb-5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="Buscar guia..."
            className="w-full bg-[#0B1739] border border-slate-800/90 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-[#CB3CFF]/60 transition"
          />
        </div>
      </div>

      {/* Navegacao Lateral */}
      <div className="px-3 flex-1 space-y-1 overflow-y-auto">
        <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Menu Principal
        </p>

        {filteredNavItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => handleSelectTab(item.id)}
              className={`w-full group relative flex items-center justify-between px-3.5 py-3 rounded-xl text-left transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#0B1739] text-white shadow-md shadow-black/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#0B1739]/50'
              }`}
            >
              {/* Barra vertical roxo-neon na guia ativa */}
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-[#CB3CFF] to-[#00C2FF]" />
              )}

              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-[#CB3CFF]' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span className="text-xs font-semibold truncate">{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {item.badge && (
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                      isActive
                        ? 'bg-[#CB3CFF]/20 text-[#E28BFF]'
                        : 'bg-slate-800/80 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                <ChevronRight
                  className={`w-3.5 h-3.5 transition-transform ${
                    isActive ? 'text-[#CB3CFF] translate-x-0.5' : 'text-slate-600'
                  }`}
                />
              </div>
            </button>
          )
        })}
      </div>

      {/* Divisoria + Perfil do Usuario no rodape da sidebar */}
      <div className="p-4 mt-auto border-t border-slate-800/80 space-y-3">
        <div className="bg-[#0B1739] border border-slate-800/80 rounded-xl p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#CB3CFF] to-[#00C2FF] flex items-center justify-center text-xs font-extrabold text-white shrink-0">
              {firstName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {profile?.nome || 'Ciclista'}
              </p>
              <div className="mt-0.5">{renderRoleBadge()}</div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Sair da conta"
            className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#081028] text-slate-100 flex">
      {/* Guia Lateral Fixa no Desktop */}
      <aside className="hidden lg:block w-68 shrink-0 border-r border-slate-800/80 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Drawer Lateral no Celular */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />
          <div className="relative w-72 max-w-[82vw] h-full border-r border-slate-800 z-10 shadow-2xl">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Area Principal */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar Mobile */}
        <header className="lg:hidden sticky top-0 z-30 bg-[#081028]/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl bg-[#0B1739] border border-slate-800 text-slate-200 hover:border-[#CB3CFF]/50 transition cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold tracking-wide text-white">
              OITICICA TEAM
            </span>
            {renderRoleBadge()}
          </div>

          <button
            onClick={handleLogout}
            title="Sair"
            className="p-2 rounded-xl bg-[#0B1739] border border-slate-800 text-slate-400 hover:text-red-400 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        {/* Conteudo Central */}
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-7 pt-6 pb-12 space-y-6">
          {/* Cabecalho de Boas-Vindas estilo Dashdark X */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  Bem-vindo de volta, {firstName}
                </h2>
                <Sparkles className="w-5 h-5 text-[#CB3CFF] shrink-0" />
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {currentTabInfo.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {activeTab !== 'ranking' ? (
                <button
                  onClick={() => setActiveTab('ranking')}
                  className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#CB3CFF] to-[#7F25FB] hover:opacity-95 text-white shadow-lg shadow-[#CB3CFF]/25 transition cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  Abrir Bolao Altimetria
                </button>
              ) : (
                <button
                  onClick={() => setActiveTab('rides')}
                  className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl bg-[#0B1739] hover:bg-slate-800 text-slate-200 border border-slate-800 transition cursor-pointer"
                >
                  <Bike className="w-4 h-4 text-[#00C2FF]" />
                  Ver Pedais do Pelotao
                </button>
              )}
            </div>
          </div>

          {/* Cards de Acesso Rapido no Topo (estilo KPI cards) */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => setActiveTab('rides')}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                activeTab === 'rides'
                  ? 'bg-[#0B1739] border-[#CB3CFF]/60 shadow-lg shadow-[#CB3CFF]/10'
                  : 'bg-[#0B1739]/70 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-400">Pelotao</span>
                <Bike className="w-4 h-4 text-[#00C2FF]" />
              </div>
              <p className="text-sm sm:text-base font-extrabold text-white mt-1.5">Pedais</p>
              <span className="inline-block mt-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                Agenda ativa
              </span>
            </button>

            <button
              onClick={() => setActiveTab('ranking')}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                activeTab === 'ranking'
                  ? 'bg-[#0B1739] border-[#CB3CFF]/60 shadow-lg shadow-[#CB3CFF]/10'
                  : 'bg-[#0B1739]/70 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-400">Desafio</span>
                <Mountain className="w-4 h-4 text-[#CB3CFF]" />
              </div>
              <p className="text-sm sm:text-base font-extrabold text-white mt-1.5">Bolao</p>
              <span className="inline-block mt-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#CB3CFF]/15 text-[#E28BFF]">
                0,2 pt / metro
              </span>
            </button>

            <button
              onClick={() => setActiveTab('events')}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                activeTab === 'events'
                  ? 'bg-[#0B1739] border-[#CB3CFF]/60 shadow-lg shadow-[#CB3CFF]/10'
                  : 'bg-[#0B1739]/70 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-400">Metas</span>
                <Trophy className="w-4 h-4 text-amber-400" />
              </div>
              <p className="text-sm sm:text-base font-extrabold text-white mt-1.5">Provas</p>
              <span className="inline-block mt-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#00C2FF]/15 text-[#5CE1FF]">
                Calendario
              </span>
            </button>
          </div>

          {/* Conteudo da Guia Selecionada */}
          <div>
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
          </div>
        </main>
      </div>
    </div>
  )
}