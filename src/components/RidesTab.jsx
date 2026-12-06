import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import {
  Calendar,
  MapPin,
  Route,
  Plus,
  Check,
  HelpCircle,
  X,
  ExternalLink,
  Users,
  Trash2,
  Loader2,
  Bike,
  Share2
} from 'lucide-react'

export default function RidesTab({ session, userRole }) {
  const [rides, setRides] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  // Verifica se o usuário tem permissão de liderança
  const canManage = ['dev', 'capitao', 'co_capitao'].includes(userRole)

  // Campos do formulário de novo pedal
  const [titulo, setTitulo] = useState('')
  const [dataHora, setDataHora] = useState('')
  const [pontoEncontro, setPontoEncontro] = useState('')
  const [modalidade, setModalidade] = useState('Speed')
  const [distanciaKm, setDistanciaKm] = useState('')
  const [linkRota, setLinkRota] = useState('')
  const [descricao, setDescricao] = useState('')

  const fetchRides = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('rides')
      .select(`
        *,
        criador:profiles!rides_criado_por_fkey(nome),
        confirmacoes:ride_confirmations(
          id,
          status,
          user_id,
          ciclista:profiles(nome)
        )
      `)
      .order('data_hora', { ascending: true })

    if (!error && data) {
      setRides(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchRides()
  }, [])

  const handleCreateRide = async (e) => {
    e.preventDefault()
    if (!canManage) return
    setSaving(true)

    const { error } = await supabase.from('rides').insert([
      {
        titulo,
        data_hora: new Date(dataHora).toISOString(),
        ponto_encontro: pontoEncontro,
        modalidade,
        distancia_km: distanciaKm ? Number(distanciaKm) : null,
        link_rota: linkRota.trim() || null,
        descricao: descricao.trim() || null,
        criado_por: session.user.id
      }
    ])

    setSaving(false)

    if (!error) {
      setTitulo('')
      setDataHora('')
      setPontoEncontro('')
      setModalidade('Speed')
      setDistanciaKm('')
      setLinkRota('')
      setDescricao('')
      setShowForm(false)
      fetchRides()
    } else {
      alert('Erro ao criar pedal: ' + error.message)
    }
  }

  const handleRSVP = async (rideId, status) => {
    const { error } = await supabase
      .from('ride_confirmations')
      .upsert(
        {
          ride_id: rideId,
          user_id: session.user.id,
          status,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'ride_id,user_id' }
      )

    if (!error) {
      fetchRides()
    }
  }

  const handleDeleteRide = async (rideId) => {
    if (!canManage) return
    if (!confirm('Deseja realmente apagar este pedal da agenda?')) return
    const { error } = await supabase.from('rides').delete().eq('id', rideId)
    if (!error) fetchRides()
  }

  const getRoutePlatform = (url) => {
    if (!url) return 'Abrir Rota'
    const lower = url.toLowerCase()
    if (lower.includes('strava')) return 'Ver Rota no Strava'
    if (lower.includes('garmin')) return 'Ver Rota no Garmin'
    if (lower.includes('ridewithgps')) return 'Ver Rota no RideWithGPS'
    if (lower.includes('maps') || lower.includes('goo.gl')) return 'Ver no Google Maps'
    return 'Abrir Link da Rota'
  }

  const formatDateTime = (isoString) => {
    const date = new Date(isoString)
    return date.toLocaleString('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleShareWhatsApp = (ride, confirmados) => {
    const lista = confirmados.length > 0
      ? confirmados.map((i) => '- ' + (i.ciclista?.nome || 'Ciclista')).join('\n')
      : 'Seja o primeiro a confirmar!'
    const linhas = [
      '*OITICICA TEAM - CONVOCACAO DE PEDAL*',
      '',
      '*' + ride.titulo + '*',
      'Modalidade: ' + ride.modalidade + (ride.distancia_km ? ' (' + ride.distancia_km + ' km)' : ''),
      'Data/Hora: ' + formatDateTime(ride.data_hora),
      'Saida: ' + ride.ponto_encontro,
      ride.descricao ? 'Obs: ' + ride.descricao : '',
      ride.link_rota ? 'Rota: ' + ride.link_rota : '',
      '',
      '*Confirmados (' + confirmados.length + '):*',
      lista,
      '',
      'Confirme sua presenca no app:',
      window.location.origin
    ].filter(Boolean).join('\n')

    window.open('https://wa.me/?text=' + encodeURIComponent(linhas), '_blank')
  }

  return (
    <div className="space-y-5">
      {/* Cabeçalho da seção */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Agenda de Pedais</h2>
          <p className="text-xs text-slate-400">
            {canManage
              ? 'Gerencie os treinos ou confirme sua presença'
              : 'Confirme sua presença nos próximos treinos'}
          </p>
        </div>

        {canManage && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
          >
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm ? 'Cancelar' : 'Novo Pedal'}
          </button>
        )}
      </div>

      {/* Formulário de Novo Pedal (apenas liderança) */}
      {canManage && showForm && (
        <form
          onSubmit={handleCreateRide}
          className="bg-[#0B1739] border border-slate-800/80 rounded-2xl p-4 space-y-3.5 shadow-lg"
        >
          <h3 className="text-sm font-semibold text-amber-400">
            Agendar Novo Pedal
          </h3>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Título do Pedal *
            </label>
            <input
              type="text"
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex: Treinão Z2 Pau dos Ferros / Longão Domingo"
              className="w-full bg-[#081028] border border-slate-800/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Data e Horário *
              </label>
              <input
                type="datetime-local"
                required
                value={dataHora}
                onChange={(e) => setDataHora(e.target.value)}
                className="w-full bg-[#081028] border border-slate-800/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Ponto de Encontro *
              </label>
              <input
                type="text"
                required
                value={pontoEncontro}
                onChange={(e) => setPontoEncontro(e.target.value)}
                placeholder="Ex: Posto Central / Praça Matriz"
                className="w-full bg-[#081028] border border-slate-800/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Modalidade
              </label>
              <select
                value={modalidade}
                onChange={(e) => setModalidade(e.target.value)}
                className="w-full bg-[#081028] border border-slate-800/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                <option value="Speed">Speed</option>
                <option value="MTB">MTB</option>
                <option value="Misto">Misto</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Distância (km)
              </label>
              <input
                type="number"
                step="0.1"
                value={distanciaKm}
                onChange={(e) => setDistanciaKm(e.target.value)}
                placeholder="Ex: 85"
                className="w-full bg-[#081028] border border-slate-800/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Link da Rota (Strava, Garmin, Google Maps)
            </label>
            <input
              type="url"
              value={linkRota}
              onChange={(e) => setLinkRota(e.target.value)}
              placeholder="https://www.strava.com/routes/..."
              className="w-full bg-[#081028] border border-slate-800/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Detalhes / Ritmo / Observações
            </label>
            <textarea
              rows={2}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex: Saída pontual, ritmo controlado Z2, levar 2 caramanholas..."
              className="w-full bg-[#081028] border border-slate-800/80 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Publicar Pedal na Agenda
          </button>
        </form>
      )}

      {/* Lista de Pedais */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-7 h-7 text-amber-400 animate-spin" />
        </div>
      ) : rides.length === 0 ? (
        <div className="bg-[#0B1739]/60 border border-slate-800/80 rounded-2xl p-8 text-center">
          <Bike className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="text-sm text-slate-300 font-medium">
            Nenhum pedal agendado ainda
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {canManage
              ? 'Clique em "Novo Pedal" acima para lançar o próximo treino da OITICICA TEAM.'
              : 'Aguarde o Capitão ou Co-capitão publicar o próximo treino da equipe.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {rides.map((ride) => {
            const myConfirmation = ride.confirmacoes?.find(
              (c) => c.user_id === session.user.id
            )?.status

            const confirmados =
              ride.confirmacoes?.filter((c) => c.status === 'vou') || []
            const talvez =
              ride.confirmacoes?.filter((c) => c.status === 'talvez') || []
            const naoVou =
              ride.confirmacoes?.filter((c) => c.status === 'nao_vou') || []

            return (
              <div
                key={ride.id}
                className="bg-[#0B1739] border border-slate-800/80 rounded-2xl p-4 space-y-3.5 shadow-md"
              >
                {/* Topo do Card */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                        {ride.modalidade}
                      </span>
                      {ride.distancia_km && (
                        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                          {ride.distancia_km} km
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-white mt-1.5">
                      {ride.titulo}
                    </h3>
                  </div>

                  {canManage && (
                    <button
                      onClick={() => handleDeleteRide(ride.id)}
                      title="Apagar pedal"
                      className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Informações de Data e Local */}
                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="capitalize">
                      {formatDateTime(ride.data_hora)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{ride.ponto_encontro}</span>
                  </div>
                </div>

                {ride.descricao && (
                  <p className="text-xs text-slate-400 bg-[#081028]/70 p-3 rounded-xl border border-slate-800/80/80">
                    {ride.descricao}
                  </p>
                )}

                {/* Botão da Rota Strava / Garmin */}
                {ride.link_rota && (
                  <a
                    href={ride.link_rota}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between w-full bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-300 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition"
                  >
                    <span className="flex items-center gap-2">
                      <Route className="w-4 h-4 text-orange-400" />
                      {getRoutePlatform(ride.link_rota)}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                {/* Botões de Confirmação de Presença */}
                <div className="pt-1">
                  <p className="text-[11px] font-medium text-slate-400 mb-2">
                    Sua presença:
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleRSVP(ride.id, 'vou')}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 border transition cursor-pointer ${
                        myConfirmation === 'vou'
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                          : 'bg-[#081028] text-slate-300 border-slate-800/80 hover:border-emerald-500/50'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Vou
                    </button>

                    <button
                      onClick={() => handleRSVP(ride.id, 'talvez')}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 border transition cursor-pointer ${
                        myConfirmation === 'talvez'
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-[#081028] text-slate-300 border-slate-800/80 hover:border-amber-500/50'
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      Talvez
                    </button>

                    <button
                      onClick={() => handleRSVP(ride.id, 'nao_vou')}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 border transition cursor-pointer ${
                        myConfirmation === 'nao_vou'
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
                  onClick={() => handleShareWhatsApp(ride, confirmados)}
                  className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold py-2.5 px-3.5 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-emerald-400" />
                  Compartilhar Aviso no WhatsApp
                </button>

                {/* Lista de Respostas */}
                <div className="border-t border-slate-800/80/80 pt-3">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2 flex-wrap">
                    <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>
                      Confirmados ({confirmados.length})
                      {talvez.length > 0 && ` • Talvez (${talvez.length})`}
                      {naoVou.length > 0 && ` • Não vão (${naoVou.length})`}
                    </span>
                  </div>

                  {confirmados.length > 0 || talvez.length > 0 || naoVou.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {confirmados.map((item) => (
                        <span
                          key={item.id}
                          className="text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2.5 py-0.5 rounded-full"
                        >
                          {item.ciclista?.nome || 'Ciclista'}
                        </span>
                      ))}
                      {talvez.map((item) => (
                        <span
                          key={item.id}
                          className="text-xs bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2.5 py-0.5 rounded-full"
                        >
                          {item.ciclista?.nome || 'Ciclista'} (?)
                        </span>
                      ))}
                      {naoVou.map((item) => (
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
                      Ninguém respondeu ainda. Seja o primeiro!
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
