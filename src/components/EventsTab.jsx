import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import {
  Trophy,
  Calendar,
  MapPin,
  Plus,
  CheckCircle2,
  Star,
  X,
  ExternalLink,
  Users,
  Trash2,
  Loader2,
  Share2
} from 'lucide-react'

export default function EventsTab({ session, userRole }) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  // Verifica se o usuário tem permissão de liderança
  const canManage = ['dev', 'capitao', 'co_capitao'].includes(userRole)

  // Campos do formulário de novo evento
  const [nomeEvento, setNomeEvento] = useState('')
  const [dataEvento, setDataEvento] = useState('')
  const [cidade, setCidade] = useState('')
  const [linkInscricao, setLinkInscricao] = useState('')
  const [descricao, setDescricao] = useState('')

  const fetchEvents = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('target_events')
      .select(`
        *,
        interesses:event_interests(
          id,
          status,
          user_id,
          ciclista:profiles(nome)
        )
      `)
      .order('data_evento', { ascending: true })

    if (!error && data) {
      setEvents(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const handleCreateEvent = async (e) => {
    e.preventDefault()
    if (!canManage) return
    setSaving(true)

    const { error } = await supabase.from('target_events').insert([
      {
        nome_evento: nomeEvento,
        data_evento: dataEvento,
        cidade,
        link_inscricao: linkInscricao.trim() || null,
        descricao: descricao.trim() || null,
        criado_por: session.user.id
      }
    ])

    setSaving(false)

    if (!error) {
      setNomeEvento('')
      setDataEvento('')
      setCidade('')
      setLinkInscricao('')
      setDescricao('')
      setShowForm(false)
      fetchEvents()
    } else {
      alert('Erro ao cadastrar prova: ' + error.message)
    }
  }

  const handleInterest = async (eventId, status) => {
    const { error } = await supabase
      .from('event_interests')
      .upsert(
        {
          event_id: eventId,
          user_id: session.user.id,
          status,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'event_id,user_id' }
      )

    if (!error) {
      fetchEvents()
    }
  }

  const handleDeleteEvent = async (eventId) => {
    if (!canManage) return
    if (!confirm('Deseja realmente apagar esta prova alvo?')) return
    const { error } = await supabase.from('target_events').delete().eq('id', eventId)
    if (!error) fetchEvents()
  }

  const formatDate = (dateStr) => {
    const [year, month, day] = dateStr.split('-')
    return `${day}/${month}/${year}`
  }

  const getDaysRemaining = (dateStr) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const target = new Date(`${dateStr}T00:00:00`)
    const diffTime = target - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays < 0) return 'Encerrado'
    if (diffDays === 0) return 'É hoje!'
    if (diffDays === 1) return 'Amanhã'
    return `Faltam ${diffDays} dias`
  }

  const handleShareWhatsApp = (ev, inscritos, interessados) => {
    const listaInscritos = inscritos.length > 0
      ? inscritos.map((i) => '- ' + (i.ciclista?.nome || 'Ciclista')).join('\n')
      : 'Nenhum inscrito marcado ainda'
    const linhas = [
      '*OITICICA TEAM - PROVA ALVO*',
      '',
      '*' + ev.nome_evento + '* (' + getDaysRemaining(ev.data_evento) + ')',
      'Data: ' + formatDate(ev.data_evento),
      'Local: ' + ev.cidade,
      ev.descricao ? 'Info: ' + ev.descricao : '',
      ev.link_inscricao ? 'Inscricao: ' + ev.link_inscricao : '',
      '',
      '*Inscritos da Equipe (' + inscritos.length + '):*',
      listaInscritos,
      interessados.length > 0 ? 'Interessados: ' + interessados.length : '',
      '',
      'Marque sua situacao no app:',
      window.location.origin
    ].filter(Boolean).join('\n')

    window.open('https://wa.me/?text=' + encodeURIComponent(linhas), '_blank')
  }

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Provas & Eventos Alvo</h2>
          <p className="text-xs text-slate-400">
            {canManage
              ? 'Gerencie o calendário de competições da OITICICA TEAM'
              : 'Competições e desafios no radar da OITICICA TEAM'}
          </p>
        </div>

        {canManage && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
          >
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm ? 'Cancelar' : 'Nova Prova'}
          </button>
        )}
      </div>

      {/* Formulário de Nova Prova (apenas liderança) */}
      {canManage && showForm && (
        <form
          onSubmit={handleCreateEvent}
          className="bg-[#0B1739] border border-slate-800/80 rounded-2xl p-4 space-y-3.5 shadow-lg"
        >
          <h3 className="text-sm font-semibold text-amber-400">
            Cadastrar Evento / Prova Alvo
          </h3>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Nome da Prova ou Desafio *
            </label>
            <input
              type="text"
              required
              value={nomeEvento}
              onChange={(e) => setNomeEvento(e.target.value)}
              placeholder="Ex: Desafio MTB Serra de Martins / Copa Alto Oeste"
              className="w-full bg-[#081028] border border-slate-800/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Data do Evento *
              </label>
              <input
                type="date"
                required
                value={dataEvento}
                onChange={(e) => setDataEvento(e.target.value)}
                className="w-full bg-[#081028] border border-slate-800/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Cidade / Local *
              </label>
              <input
                type="text"
                required
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                placeholder="Ex: Pau dos Ferros - RN"
                className="w-full bg-[#081028] border border-slate-800/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Link de Inscrição / Regulamento
            </label>
            <input
              type="url"
              value={linkInscricao}
              onChange={(e) => setLinkInscricao(e.target.value)}
              placeholder="https://..."
              className="w-full bg-[#081028] border border-slate-800/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Observações (Percursos, lotes, logística)
            </label>
            <textarea
              rows={2}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex: Percurso Pró 75km e Sport 45km. 1º lote até dia 15..."
              className="w-full bg-[#081028] border border-slate-800/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Salvar Prova Alvo
          </button>
        </form>
      )}

      {/* Lista de Provas */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-7 h-7 text-amber-400 animate-spin" />
        </div>
      ) : events.length === 0 ? (
        <div className="bg-[#0B1739]/60 border border-slate-800/80 rounded-2xl p-8 text-center">
          <Trophy className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="text-sm text-slate-300 font-medium">
            Nenhuma prova alvo cadastrada
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {canManage
              ? 'Clique em "Nova Prova" acima para adicionar as competições da equipe.'
              : 'Aguarde o Capitão ou Co-capitão cadastrar as próximas competições.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((ev) => {
            const myStatus = ev.interesses?.find(
              (i) => i.user_id === session.user.id
            )?.status

            const inscritos =
              ev.interesses?.filter((i) => i.status === 'inscrito') || []
            const interessados =
              ev.interesses?.filter((i) => i.status === 'tenho_interesse') || []
            const naoVao =
              ev.interesses?.filter((i) => i.status === 'nao_vou') || []

            return (
              <div
                key={ev.id}
                className="bg-[#0B1739] border border-slate-800/80 rounded-2xl p-4 space-y-3.5 shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      {getDaysRemaining(ev.data_evento)}
                    </span>
                    <h3 className="text-base font-bold text-white mt-1.5">
                      {ev.nome_evento}
                    </h3>
                  </div>

                  {canManage && (
                    <button
                      onClick={() => handleDeleteEvent(ev.id)}
                      title="Apagar prova"
                      className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{formatDate(ev.data_evento)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{ev.cidade}</span>
                  </div>
                </div>

                {ev.descricao && (
                  <p className="text-xs text-slate-400 bg-[#081028]/70 p-3 rounded-xl border border-slate-800/80/80">
                    {ev.descricao}
                  </p>
                )}

                {ev.link_inscricao && (
                  <a
                    href={ev.link_inscricao}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between w-full bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-300 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition"
                  >
                    <span>Acessar Site / Inscrição da Prova</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                {/* Botões de Status */}
                <div className="pt-1">
                  <p className="text-[11px] font-medium text-slate-400 mb-2">
                    Sua situação nesta prova:
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleInterest(ev.id, 'inscrito')}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 border transition cursor-pointer ${
                        myStatus === 'inscrito'
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                          : 'bg-[#081028] text-slate-300 border-slate-800/80 hover:border-emerald-500/50'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Inscrito
                    </button>

                    <button
                      onClick={() => handleInterest(ev.id, 'tenho_interesse')}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 border transition cursor-pointer ${
                        myStatus === 'tenho_interesse'
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-[#081028] text-slate-300 border-slate-800/80 hover:border-amber-500/50'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                      Interesse
                    </button>

                    <button
                      onClick={() => handleInterest(ev.id, 'nao_vou')}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 border transition cursor-pointer ${
                        myStatus === 'nao_vou'
                          ? 'bg-red-500 text-white border-red-400'
                          : 'bg-[#081028] text-slate-300 border-slate-800/80 hover:border-red-500/50'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                      Não vou
                    </button>
                  </div>
                </div>

                {/* Compartilhar no WhatsApp */}
                <button
                  type="button"
                  onClick={() => handleShareWhatsApp(ev, inscritos, interessados)}
                  className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold py-2.5 px-3.5 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-emerald-400" />
                  Compartilhar Prova no WhatsApp
                </button>

                {/* Lista da Equipe */}
                <div className="border-t border-slate-800/80/80 pt-3">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2 flex-wrap">
                    <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>
                      Inscritos ({inscritos.length})
                      {interessados.length > 0 && ` • Interessados (${interessados.length})`}
                      {naoVao.length > 0 && ` • Não vão (${naoVao.length})`}
                    </span>
                  </div>

                  {inscritos.length > 0 || interessados.length > 0 || naoVao.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {inscritos.map((item) => (
                        <span
                          key={item.id}
                          className="text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2.5 py-0.5 rounded-full"
                        >
                          {item.ciclista?.nome || 'Ciclista'} (Inscrito)
                        </span>
                      ))}
                      {interessados.map((item) => (
                        <span
                          key={item.id}
                          className="text-xs bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2.5 py-0.5 rounded-full"
                        >
                          {item.ciclista?.nome || 'Ciclista'} (Interesse)
                        </span>
                      ))}
                      {naoVao.map((item) => (
                        <span
                          key={item.id}
                          className="text-xs bg-red-500/10 text-red-300 border border-red-500/20 px-2.5 py-0.5 rounded-full"
                        >
                          {item.ciclista?.nome || 'Ciclista'} (✕)
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Ninguém respondeu nesta prova ainda.
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
