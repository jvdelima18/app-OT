import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import {
  Mountain,
  Trophy,
  Plus,
  Trash2,
  ExternalLink,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Share2,
  Link as LinkIcon,
  Award,
  UserPlus,
  Flame,
  Calendar,
  Settings2
} from 'lucide-react'

function isSafeHttpUrl(url) {
  if (!url) return false
  try {
    const parsed = new URL(url.trim())
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

function formatDateBr(isoDate) {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.split('-')
  return `${d}/${m}/${y}`
}

export default function RankingTab({ session, userRole }) {
  const [season, setSeason] = useState(null)
  const [climbs, setClimbs] = useState([])
  const [participants, setParticipants] = useState([])
  const [logs, setLogs] = useState([])
  const [profilesMap, setProfilesMap] = useState({})
  const [loading, setLoading] = useState(true)

  const [joining, setJoining] = useState(false)
  const [stravaUrl, setStravaUrl] = useState('')
  const [submittingLog, setSubmittingLog] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const [showSeasonForm, setShowSeasonForm] = useState(false)
  const [seasonNome, setSeasonNome] = useState('')
  const [seasonInicio, setSeasonInicio] = useState('')
  const [seasonFim, setSeasonFim] = useState('')
  const [savingSeason, setSavingSeason] = useState(false)

  const [showAddClimb, setShowAddClimb] = useState(false)
  const [climbNome, setClimbNome] = useState('')
  const [climbKeyword, setClimbKeyword] = useState('')
  const [climbPontos, setClimbPontos] = useState('')
  const [climbLink, setClimbLink] = useState('')
  const [savingClimb, setSavingClimb] = useState(false)

  const canManage = ['dev', 'capitao', 'co_capitao'].includes(userRole)
  const currentUserId = session?.user?.id

  const fetchAllData = async () => {
    setLoading(true)
    const [seasonRes, climbsRes, partRes, logsRes, profRes] = await Promise.all([
      supabase
        .from('challenge_seasons')
        .select('*')
        .eq('ativa', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase.from('challenge_climbs').select('*').order('pontos', { ascending: false }),
      supabase.from('challenge_participants').select('*').order('joined_at', { ascending: true }),
      supabase.from('challenge_logs').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id, nome')
    ])

    const currentSeason = !seasonRes.error ? seasonRes.data : null
    setSeason(currentSeason)

    if (currentSeason) {
      setSeasonNome(currentSeason.nome)
      setSeasonInicio(currentSeason.data_inicio)
      setSeasonFim(currentSeason.data_fim)
    }

    if (!climbsRes.error && climbsRes.data) setClimbs(climbsRes.data)
    if (!partRes.error && partRes.data) setParticipants(partRes.data)

    if (!logsRes.error && logsRes.data) {
      if (currentSeason) {
        setLogs(logsRes.data.filter((l) => !l.season_id || l.season_id === currentSeason.id))
      } else {
        setLogs(logsRes.data)
      }
    }

    if (!profRes.error && profRes.data) {
      const map = {}
      profRes.data.forEach((p) => {
        map[p.id] = p.nome || 'Ciclista'
      })
      setProfilesMap(map)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchAllData()
  }, [])

  const seasonStatus = useMemo(() => {
    if (!season) return { state: 'none', label: 'Sem prazo definido', daysLeft: 0 }

    const nowBrt = new Date(Date.now() - 3 * 60 * 60 * 1000)
    const todayStr = nowBrt.toISOString().slice(0, 10)

    if (todayStr < season.data_inicio) {
      return { state: 'upcoming', label: 'Em breve', daysLeft: 0 }
    }
    if (todayStr > season.data_fim) {
      return { state: 'ended', label: 'Encerrado', daysLeft: 0 }
    }

    const diffMs = new Date(season.data_fim + 'T23:59:59') - new Date(todayStr + 'T00:00:00')
    const daysLeft = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
    return {
      state: 'active',
      label: daysLeft === 1 ? 'Ultimo dia!' : `Faltam ${daysLeft} dias`,
      daysLeft
    }
  }, [season])

  const isJoined = useMemo(
    () => participants.some((p) => p.user_id === currentUserId),
    [participants, currentUserId]
  )

  const climbsMap = useMemo(() => {
    const map = {}
    climbs.forEach((c) => {
      map[c.id] = c
    })
    return map
  }, [climbs])

  const rankingList = useMemo(() => {
    const stats = {}
    participants.forEach((p) => {
      stats[p.user_id] = {
        user_id: p.user_id,
        nome: profilesMap[p.user_id] || 'Ciclista',
        pontos: 0,
        subidas: 0,
        joined_at: p.joined_at
      }
    })

    logs.forEach((log) => {
      if (!stats[log.user_id]) {
        stats[log.user_id] = {
          user_id: log.user_id,
          nome: profilesMap[log.user_id] || 'Ciclista',
          pontos: 0,
          subidas: 0,
          joined_at: log.created_at
        }
      }
      stats[log.user_id].pontos += Number(log.pontos_ganhos || 0)
      stats[log.user_id].subidas += 1
    })

    return Object.values(stats).sort((a, b) => {
      if (b.pontos !== a.pontos) return b.pontos - a.pontos
      if (b.subidas !== a.subidas) return b.subidas - a.subidas
      return new Date(a.joined_at) - new Date(b.joined_at)
    })
  }, [participants, logs, profilesMap])

  const handleSaveSeason = async (e) => {
    e.preventDefault()
    if (!canManage) return

    if (seasonFim < seasonInicio) {
      setFeedback({ type: 'error', text: 'A data de termino nao pode ser anterior a data de inicio.' })
      return
    }

    setSavingSeason(true)
    setFeedback({ type: '', text: '' })

    let error
    if (season?.id) {
      const res = await supabase
        .from('challenge_seasons')
        .update({
          nome: seasonNome.trim(),
          data_inicio: seasonInicio,
          data_fim: seasonFim
        })
        .eq('id', season.id)
      error = res.error
    } else {
      const res = await supabase
        .from('challenge_seasons')
        .insert({
          nome: seasonNome.trim(),
          data_inicio: seasonInicio,
          data_fim: seasonFim,
          ativa: true,
          created_by: currentUserId
        })
      error = res.error
    }

    setSavingSeason(false)
    if (error) {
      setFeedback({ type: 'error', text: 'Erro ao salvar duracao: ' + error.message })
    } else {
      setShowSeasonForm(false)
      setFeedback({ type: 'success', text: 'Periodo do Bolao atualizado com sucesso!' })
      fetchAllData()
    }
  }

  const handleStartNewSeason = async () => {
    if (!canManage) return
    if (!window.confirm('Deseja encerrar o bolao atual e zerar o ranking para uma nova edicao?')) return

    setSavingSeason(true)
    if (season?.id) {
      await supabase
        .from('challenge_seasons')
        .update({ ativa: false })
        .eq('id', season.id)
    }
    setSeason(null)
    setSeasonNome('')
    setSeasonInicio('')
    setSeasonFim('')
    setShowSeasonForm(true)
    setSavingSeason(false)
    setFeedback({ type: 'success', text: 'Edicao anterior encerrada. Preencha as datas da nova edicao!' })
  }

  const handleJoinChallenge = async () => {
    if (!currentUserId) return
    setJoining(true)
    setFeedback({ type: '', text: '' })

    const { error } = await supabase
      .from('challenge_participants')
      .insert({ user_id: currentUserId })

    setJoining(false)
    if (error) {
      setFeedback({ type: 'error', text: 'Erro ao entrar no bolao: ' + error.message })
    } else {
      setFeedback({ type: 'success', text: 'Inscricao confirmada! Agora cole o link do Strava apos subir uma serra.' })
      fetchAllData()
    }
  }

  const handleSubmitStrava = async (e) => {
    e.preventDefault()
    if (!stravaUrl.trim()) return

    setSubmittingLog(true)
    setFeedback({ type: '', text: '' })

    try {
      const { data, error } = await supabase.functions.invoke('submit-strava-climb', {
        body: { strava_url: stravaUrl.trim() }
      })

      if (error) {
        let msg = error.message || 'Nao foi possivel validar o link do Strava.'
        try {
          const contextBody = await error.context?.json?.()
          if (contextBody?.error) msg = contextBody.error
        } catch {}
        setFeedback({ type: 'error', text: msg })
      } else if (data?.error) {
        setFeedback({ type: 'error', text: data.error })
      } else if (data?.success) {
        setStravaUrl('')
        setFeedback({
          type: 'success',
          text: `Subida validada! ${data.climb_name} (+${data.points} pts) — "${data.activity_title}"`
        })
        fetchAllData()
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Erro de conexao ao validar treino.' })
    } finally {
      setSubmittingLog(false)
    }
  }

  const handleCreateClimb = async (e) => {
    e.preventDefault()
    if (!canManage) return

    if (climbLink.trim() && !isSafeHttpUrl(climbLink)) {
      setFeedback({ type: 'error', text: 'O link do segmento precisa comecar com http:// ou https://' })
      return
    }

    setSavingClimb(true)
    setFeedback({ type: '', text: '' })

    const { error } = await supabase.from('challenge_climbs').insert({
      nome: climbNome.trim(),
      palavra_chave: climbKeyword.trim().toUpperCase(),
      pontos: parseInt(climbPontos, 10),
      link_segmento: climbLink.trim() || null,
      created_by: currentUserId
    })

    setSavingClimb(false)
    if (error) {
      setFeedback({ type: 'error', text: 'Erro ao cadastrar serra: ' + error.message })
    } else {
      setClimbNome('')
      setClimbKeyword('')
      setClimbPontos('')
      setClimbLink('')
      setShowAddClimb(false)
      setFeedback({ type: 'success', text: 'Serra adicionada ao desafio!' })
      fetchAllData()
    }
  }

  const handleDeleteClimb = async (id, nome) => {
    if (!canManage) return
    if (!window.confirm(`Remover a serra "${nome}" do catalogo?`)) return
    await supabase.from('challenge_climbs').delete().eq('id', id)
    fetchAllData()
  }

  const handleDeleteLog = async (id) => {
    if (!canManage) return
    if (!window.confirm('Invalidar e remover este registro de subida do ranking?')) return
    await supabase.from('challenge_logs').delete().eq('id', id)
    fetchAllData()
  }

  const handleShareWhatsApp = () => {
    if (rankingList.length === 0) return
    const linhas = rankingList.slice(0, 15).map((item, idx) => {
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}º`
      return `${medal} *${item.nome}* — *${item.pontos} pts* (${item.subidas} ${item.subidas === 1 ? 'subida' : 'subidas'})`
    })

    const periodoTexto = season
      ? `📅 Periodo: ${formatDateBr(season.data_inicio)} ate ${formatDateBr(season.data_fim)} (${seasonStatus.label})`
      : ''

    const texto = [
      `🏔️ *${season ? season.nome.toUpperCase() : 'BOLAO DAS SERRAS'} — OITICICA TEAM* 🚴‍♂️`,
      periodoTexto,
      '',
      ...linhas,
      '',
      `📲 Lance seu link do Strava no app: ${window.location.origin}`
    ]
      .filter(Boolean)
      .join('\n')

    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank', 'noopener,noreferrer')
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-2">
        <Loader2 className="w-7 h-7 text-amber-400 animate-spin" />
        <span className="text-xs">Carregando Bolao das Serras...</span>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Mountain className="w-5 h-5 text-amber-400" />
            {season ? season.nome : 'Bolao das Serras'}
          </h2>
          <p className="text-xs text-slate-400">
            Suba as serras ranqueadas, cole o link do Strava e pontue automatico
          </p>
        </div>

        {rankingList.length > 0 && (
          <button
            onClick={handleShareWhatsApp}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            Placar
          </button>
        )}
      </div>

      {/* Card de Duração do Bolão (Início e Término) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              {season ? (
                <>
                  <p className="text-xs font-bold text-white">
                    {formatDateBr(season.data_inicio)} ate {formatDateBr(season.data_fim)}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Duracao oficial da competicao
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-bold text-amber-300">Periodo ainda nao definido</p>
                  <p className="text-[11px] text-slate-400">
                    A lideranca precisa definir as datas de inicio e fim
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {season && (
              <span
                className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                  seasonStatus.state === 'active'
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : seasonStatus.state === 'upcoming'
                    ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                    : 'bg-red-500/15 text-red-300 border-red-500/30'
                }`}
              >
                {seasonStatus.label}
              </span>
            )}

            {canManage && (
              <button
                onClick={() => setShowSeasonForm(!showSeasonForm)}
                title="Configurar datas do bolao"
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
              >
                <Settings2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {canManage && showSeasonForm && (
          <form
            onSubmit={handleSaveSeason}
            className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3 pt-3"
          >
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Nome da Edicao *</label>
              <input
                type="text"
                required
                value={seasonNome}
                onChange={(e) => setSeasonNome(e.target.value)}
                placeholder="Ex: 1º Bolao das Serras - Dezembro"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Comeca em *</label>
                <input
                  type="date"
                  required
                  value={seasonInicio}
                  onChange={(e) => setSeasonInicio(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Termina em *</label>
                <input
                  type="date"
                  required
                  value={seasonFim}
                  onChange={(e) => setSeasonFim(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="submit"
                disabled={savingSeason}
                className="flex-1 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs py-2 rounded-lg transition cursor-pointer"
              >
                {savingSeason ? 'Salvando...' : 'Salvar Datas do Bolao'}
              </button>

              {season && (
                <button
                  type="button"
                  onClick={handleStartNewSeason}
                  disabled={savingSeason}
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-300 border border-slate-700 text-xs font-semibold transition cursor-pointer"
                >
                  Nova Edicao (Zerar)
                </button>
              )}
            </div>
          </form>
        )}
      </div>

      {feedback.text && (
        <div
          className={`p-3 rounded-xl text-xs border flex items-start gap-2 ${
            feedback.type === 'error'
              ? 'bg-red-500/10 border-red-500/30 text-red-300'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {!isJoined ? (
        <div className="bg-gradient-to-br from-amber-500/15 via-slate-900 to-slate-900 border border-amber-500/30 rounded-2xl p-5 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mx-auto">
            <Trophy className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Entre na disputa do pelotao!</h3>
            <p className="text-xs text-slate-400 mt-1">
              Clique abaixo para colocar seu nome no ranking e comecar a pontuar suas escaladas.
            </p>
          </div>
          <button
            onClick={handleJoinChallenge}
            disabled={joining}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs px-5 py-3 rounded-xl transition cursor-pointer"
          >
            {joining ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            Participar do Bolao
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmitStrava}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-400" />
              Registrar Subida via Strava
            </label>
            <span className="text-[10px] text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              Inscrito
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <LinkIcon className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                required
                disabled={seasonStatus.state === 'ended' || seasonStatus.state === 'upcoming'}
                value={stravaUrl}
                onChange={(e) => setStravaUrl(e.target.value)}
                placeholder={
                  seasonStatus.state === 'ended'
                    ? 'Bolao encerrado para novos lancamentos'
                    : 'Cole o link da atividade (https://www.strava.com/activities/...)'
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500 disabled:opacity-50"
              />
            </div>
            <button
              type="submit"
              disabled={submittingLog || seasonStatus.state === 'ended' || seasonStatus.state === 'upcoming'}
              className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              {submittingLog ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Validando...
                </>
              ) : (
                'Validar e Pontuar'
              )}
            </button>
          </div>
          <p className="text-[11px] text-slate-400">
            Dica: deixe o treino como <strong>"Todos"</strong> no Strava e coloque a <strong>palavra-chave da serra</strong> no titulo da atividade.
          </p>
        </form>
      )}

      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-400" />
            Ranking Atual ({rankingList.length})
          </h3>
        </div>

        {rankingList.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            Nenhum ciclista inscrito ainda. Seja o primeiro a entrar no bolao!
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {rankingList.map((item, index) => {
              const isMe = item.user_id === currentUserId
              const badgeColor =
                index === 0
                  ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                  : index === 1
                  ? 'bg-slate-300/20 text-slate-200 border-slate-300/40'
                  : index === 2
                  ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700'

              return (
                <div
                  key={item.user_id}
                  className={`px-4 py-3 flex items-center justify-between ${
                    isMe ? 'bg-amber-500/5' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 ${badgeColor}`}
                    >
                      {index + 1}º
                    </span>
                    <div className="truncate">
                      <p className="text-sm font-semibold text-white truncate">
                        {item.nome}{' '}
                        {isMe && (
                          <span className="text-[10px] text-amber-400 font-normal">(Voce)</span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {item.subidas} {item.subidas === 1 ? 'subida validada' : 'subidas validadas'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-2">
                    <span className="text-sm font-extrabold text-amber-400">
                      {item.pontos}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1">pts</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-sky-400" />
            Serras e Pontuacao ({climbs.length})
          </h3>

          {canManage && (
            <button
              onClick={() => setShowAddClimb(!showAddClimb)}
              className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {showAddClimb ? 'Fechar' : 'Nova Serra'}
            </button>
          )}
        </div>

        {canManage && showAddClimb && (
          <form
            onSubmit={handleCreateClimb}
            className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Nome da Serra *</label>
                <input
                  type="text"
                  required
                  value={climbNome}
                  onChange={(e) => setClimbNome(e.target.value)}
                  placeholder="Ex: Serra de Martins"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Palavra-chave no Strava *
                </label>
                <input
                  type="text"
                  required
                  value={climbKeyword}
                  onChange={(e) => setClimbKeyword(e.target.value)}
                  placeholder="Ex: MARTINS"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white uppercase focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Pontos por subida *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={climbPontos}
                  onChange={(e) => setClimbPontos(e.target.value)}
                  placeholder="Ex: 50"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Link do Segmento (opcional)
                </label>
                <input
                  type="url"
                  value={climbLink}
                  onChange={(e) => setClimbLink(e.target.value)}
                  placeholder="https://www.strava.com/segments/..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingClimb}
              className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs py-2 rounded-lg transition cursor-pointer"
            >
              {savingClimb ? 'Salvando...' : 'Salvar Serra no Desafio'}
            </button>
          </form>
        )}

        {climbs.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-3">
            Nenhuma serra cadastrada ainda.
          </p>
        ) : (
          <div className="space-y-2">
            {climbs.map((climb) => (
              <div
                key={climb.id}
                className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-white truncate">{climb.nome}</p>
                    {climb.link_segmento && isSafeHttpUrl(climb.link_segmento) && (
                      <a
                        href={climb.link_segmento}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Ver segmento no Strava"
                        className="text-sky-400 hover:text-sky-300"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Tag no titulo:{' '}
                    <span className="font-mono text-amber-300 bg-amber-500/10 px-1.5 py-0.5 rounded">
                      {climb.palavra_chave}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    +{climb.pontos} pts
                  </span>

                  {canManage && (
                    <button
                      onClick={() => handleDeleteClimb(climb.id, climb.nome)}
                      title="Remover serra"
                      className="p-1.5 text-slate-500 hover:text-red-400 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Ultimas Subidas Validadas ({logs.length})
        </h3>

        {logs.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-3">
            Nenhuma atividade lancada ainda.
          </p>
        ) : (
          <div className="space-y-2">
            {logs.slice(0, 20).map((log) => {
              const ciclista = profilesMap[log.user_id] || 'Ciclista'
              const serra = climbsMap[log.climb_id]?.nome || 'Serra'
              const dataFormatada = new Date(log.created_at).toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
              })

              return (
                <div
                  key={log.id}
                  className="bg-slate-950/60 border border-slate-800/70 rounded-xl p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-white font-semibold truncate">
                      {ciclista}{' '}
                      <span className="text-slate-400 font-normal">subiu</span>{' '}
                      <span className="text-amber-300">{serra}</span>
                    </p>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      "{log.activity_title}" • {dataFormatada}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold text-emerald-400">
                      +{log.pontos_ganhos}
                    </span>

                    {isSafeHttpUrl(log.strava_url) && (
                      <a
                        href={log.strava_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Conferir treino no Strava"
                        className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-orange-400 hover:text-orange-300"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {canManage && (
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        title="Invalidar subida"
                        className="p-1.5 text-slate-500 hover:text-red-400 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
