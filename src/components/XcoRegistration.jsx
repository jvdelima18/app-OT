import { useState } from 'react'
import { supabase } from '../lib/supabase'
import {
  Trophy,
  MapPin,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Loader2,
  User,
  Phone,
  Map,
  Users,
  Award,
  Bike,
  Share2,
  ArrowLeft,
  Sparkles,
  FileText
} from 'lucide-react'

const CATEGORIES = [
  {
    id: 'PRO - Open A (18 a 35 anos)',
    group: 'PRO',
    title: 'Open A (18 a 35 anos)',
    prizes: '1º Uma bike • 2º R$ 400,00 • 3º R$ 200,00 • 4º e 5º Troféu'
  },
  {
    id: 'PRO - Open B (35 acima)',
    group: 'PRO',
    title: 'Open B (35 acima)',
    prizes: '1º Uma bike • 2º R$ 400,00 • 3º R$ 200,00 • 4º e 5º Troféu'
  },
  {
    id: 'SPORT - Nelore (acima de 100kg)',
    group: 'SPORT',
    title: 'Nelore (acima de 100kg)',
    prizes: '1º R$ 150,00 • 2º R$ 100,00 • 3º R$ 50,00 • 4º e 5º Troféu'
  },
  {
    id: 'SPORT - Master C',
    group: 'SPORT',
    title: 'Master C',
    prizes: '1º R$ 150,00 • 2º R$ 100,00 • 3º R$ 50,00 • 4º e 5º Troféu'
  },
  {
    id: 'SPORT - Iniciante',
    group: 'SPORT',
    title: 'Iniciante',
    prizes: 'Troféu do 1º ao 5º colocado'
  }
]

const STAGES = [
  'Ambas as Etapas (17/01 e 21/02)',
  '1ª Etapa — Fazenda Mariana (17/01)',
  '2ª Etapa — Serrote do Jatobá (21/02)'
]

export default function XcoRegistration({ onBackToApp, isStandalonePublic = false }) {
  const [nomeCompleto, setNomeCompleto] = useState('')
  const [cpf, setCpf] = useState('')
  const [dataNascimento, setDataNascimento] = useState('')
  const [telefone, setTelefone] = useState('')
  const [cidade, setCidade] = useState('')
  const [equipe, setEquipe] = useState('')
  const [categoria, setCategoria] = useState(CATEGORIES[0].id)
  const [etapa, setEtapa] = useState(STAGES[0])

  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [submittedData, setSubmittedData] = useState(null)
  const [logoError, setLogoError] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    if (!nomeCompleto.trim() || !telefone.trim() || !cidade.trim()) {
      setErrorMsg('Preencha nome completo, WhatsApp e cidade para concluir.')
      return
    }

    setSubmitting(true)

    const payload = {
      nome_completo: nomeCompleto.trim(),
      cpf: cpf.trim() || null,
      data_nascimento: dataNascimento || null,
      telefone: telefone.trim(),
      cidade: cidade.trim(),
      equipe: equipe.trim() || 'Avulso / Sem equipe',
      categoria,
      etapa,
      status_pagamento: 'pendente'
    }

    const { error } = await supabase
      .from('xco_registrations')
      .insert(payload)

    setSubmitting(false)

    if (error) {
      setErrorMsg('Erro ao registrar inscrição: ' + error.message)
      return
    }

    setSubmittedData(payload)
  }

  const handleCopyLink = () => {
    const publicUrl = `${window.location.origin}/?inscricao=xco`
    navigator.clipboard?.writeText(publicUrl)
    alert('Link público de inscrição copiado:\n' + publicUrl)
  }

  const handleSendWhatsAppProof = () => {
    if (!submittedData) return
    const text = [
      '🚵‍♂️ *INSCRIÇÃO — CIRCUITO OITICICA DE XCO*',
      '',
      `👤 *Atleta:* ${submittedData.nome_completo}`,
      `🏷️ *Categoria:* ${submittedData.categoria}`,
      `📍 *Etapa:* ${submittedData.etapa}`,
      `🏙️ *Cidade:* ${submittedData.cidade}`,
      `🛡️ *Equipe:* ${submittedData.equipe}`,
      `💰 *Valor:* R$ 70,00`,
      '',
      'Segue em anexo o comprovante de pagamento da minha inscrição!'
    ].join('\n')

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className={isStandalonePublic ? 'min-h-screen bg-[#081028] text-slate-100 py-6 px-4' : 'space-y-6'}>
      <div className={isStandalonePublic ? 'max-w-3xl mx-auto space-y-6' : 'space-y-6'}>
        {/* Barra Superior quando acessado pelo link publico */}
        {isStandalonePublic && (
          <div className="flex items-center justify-between bg-[#0B1739]/90 border border-slate-800/80 rounded-2xl px-4 py-3">
            <div className="flex items-center gap-2.5">
              {!logoError ? (
                <img
                  src="/logo-ot.png"
                  alt="OITICICA TEAM"
                  onError={() => setLogoError(true)}
                  className="w-10 h-10 object-contain"
                />
              ) : (
                <Bike className="w-6 h-6 text-emerald-400" />
              )}
              <div>
                <p className="text-xs font-extrabold text-white tracking-wide">OITICICA TEAM</p>
                <p className="text-[11px] text-emerald-400 font-medium">Inscrições Oficiais Abertas</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-[#081028] hover:bg-slate-800 text-slate-200 border border-slate-700 transition cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                Compartilhar Link
              </button>
              {onBackToApp && (
                <button
                  type="button"
                  onClick={onBackToApp}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Área do Atleta
                </button>
              )}
            </div>
          </div>
        )}

        {/* Banner Hero do Evento */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1739] via-[#0d2238] to-[#081028] border border-emerald-500/30 p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                @oiticicateam • Inscrições Abertas
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                CIRCUITO <span className="text-emerald-400">OITICICA</span> DE XCO
              </h1>

              <p className="text-xs sm:text-sm text-slate-300">
                Oiticica XCO — Superando limites! Garanta sua vaga nas etapas oficiais de Cross Country Olímpico.
              </p>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <div className="inline-flex items-center gap-1.5 bg-[#081028]/90 border border-slate-800 rounded-xl px-3 py-2 text-xs">
                  <Calendar className="w-4 h-4 text-emerald-400" />
                  <span><strong className="text-white">1ª Etapa:</strong> 17/01</span>
                </div>
                <div className="inline-flex items-center gap-1.5 bg-[#081028]/90 border border-slate-800 rounded-xl px-3 py-2 text-xs">
                  <Calendar className="w-4 h-4 text-amber-400" />
                  <span><strong className="text-white">2ª Etapa:</strong> 21/02</span>
                </div>
                <div className="inline-flex items-center gap-1.5 bg-[#081028]/90 border border-slate-800 rounded-xl px-3 py-2 text-xs">
                  <MapPin className="w-4 h-4 text-sky-400" />
                  <span>Fazenda Mariana & Serrote do Jatobá</span>
                </div>
              </div>
            </div>

            {/* Card Destaque Valor */}
            <div className="bg-[#081028]/95 border border-amber-500/40 rounded-2xl p-5 text-center shrink-0 min-w-[190px]">
              <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
                Valor da Inscrição
              </p>
              <p className="text-3xl font-black text-amber-400 mt-1">
                R$ 70,00
              </p>
              <p className="text-[11px] text-emerald-300 font-medium mt-1">
                Troféu 1º ao 5º por etapa
              </p>
              <p className="text-[10px] text-slate-400 mt-2 border-t border-slate-800 pt-2">
                Apoio: <strong className="text-white">Evaldo Center Bike</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Quadro de Categorias e Premiacao Geral */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#0B1739] border border-slate-800/80 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              Categorias PRO & Premiação Geral
            </h2>
            <div className="space-y-2.5 text-xs">
              <div className="bg-[#081028] border border-slate-800 rounded-xl p-3">
                <p className="font-bold text-emerald-300">Open A (18 a 35 anos) & Open B (35 acima)</p>
                <p className="text-slate-300 mt-1">
                  🥇 <strong className="text-white">1º Lugar:</strong> Uma Bike • 🥈 <strong className="text-white">2º:</strong> R$ 400,00 • 🥉 <strong className="text-white">3º:</strong> R$ 200,00 • 4º e 5º: Troféu
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#0B1739] border border-slate-800/80 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              Categorias SPORT & Premiação Geral
            </h2>
            <div className="space-y-2 text-xs">
              <div className="bg-[#081028] border border-slate-800 rounded-xl p-3">
                <p className="font-bold text-amber-300">Nelore (acima de 100kg) & Master C</p>
                <p className="text-slate-300 mt-1">
                  🥇 <strong className="text-white">1º:</strong> R$ 150,00 • 🥈 <strong className="text-white">2º:</strong> R$ 100,00 • 🥉 <strong className="text-white">3º:</strong> R$ 50,00 • 4º e 5º: Troféu
                </p>
              </div>
              <div className="bg-[#081028] border border-slate-800 rounded-xl p-2.5 flex items-center justify-between">
                <span className="font-bold text-sky-300">Iniciante</span>
                <span className="text-slate-300">Troféu do 1º ao 5º colocado</span>
              </div>
            </div>
          </div>
        </div>

        {/* Formulario ou Tela de Confirmacao */}
        {submittedData ? (
          <div className="bg-[#0B1739] border border-emerald-500/40 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-xl">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9 text-emerald-400" />
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-white">
                Pré-inscrição Registrada com Sucesso!
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-md mx-auto">
                Os dados de <strong className="text-white">{submittedData.nome_completo}</strong> na categoria <strong className="text-emerald-300">{submittedData.categoria}</strong> já estão no sistema da OITICICA TEAM.
              </p>
            </div>

            <div className="bg-[#081028] border border-slate-800 rounded-2xl p-4 max-w-md mx-auto text-left text-xs space-y-1.5">
              <p className="text-slate-400">Resumo da inscrição:</p>
              <p><strong className="text-white">Etapa:</strong> {submittedData.etapa}</p>
              <p><strong className="text-white">Cidade / Equipe:</strong> {submittedData.cidade} • {submittedData.equipe}</p>
              <p><strong className="text-white">Taxa de Inscrição:</strong> <span className="text-amber-400 font-bold">R$ 70,00</span></p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleSendWhatsAppProof}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs px-6 py-3.5 rounded-xl transition cursor-pointer shadow-lg shadow-emerald-500/20"
              >
                <Share2 className="w-4 h-4" />
                Enviar Comprovante no WhatsApp
              </button>

              <button
                type="button"
                onClick={() => {
                  setSubmittedData(null)
                  setNomeCompleto('')
                  setCpf('')
                  setDataNascimento('')
                  setTelefone('')
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#081028] hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs px-5 py-3.5 rounded-xl transition cursor-pointer"
              >
                Fazer outra inscrição
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-[#0B1739] border border-slate-800/80 rounded-3xl p-6 sm:p-7 space-y-5 shadow-xl"
          >
            <div className="border-b border-slate-800 pb-3">
              <h2 className="text-base sm:text-lg font-extrabold text-white">
                Ficha de Inscrição do Atleta
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Não precisa criar conta nem fazer login. Preencha seus dados abaixo para garantir sua vaga.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl text-xs border bg-red-500/10 border-red-500/30 text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Nome Completo do Ciclista *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={nomeCompleto}
                    onChange={(e) => setNomeCompleto(e.target.value)}
                    placeholder="Digite seu nome completo"
                    className="w-full bg-[#081028] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  WhatsApp / Telefone *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="(84) 99999-9999"
                    className="w-full bg-[#081028] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  CPF (Opcional / Seguro Atleta)
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={cpf}
                    onChange={(e) => setCpf(e.target.value)}
                    placeholder="000.000.000-00"
                    className="w-full bg-[#081028] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Data de Nascimento
                </label>
                <input
                  type="date"
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                  className="w-full bg-[#081028] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Cidade / UF *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={cidade}
                    onChange={(e) => setCidade(e.target.value)}
                    placeholder="Ex: José da Penha - RN"
                    className="w-full bg-[#081028] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Equipe / Assessoria (Opcional)
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={equipe}
                    onChange={(e) => setEquipe(e.target.value)}
                    placeholder="Ex: OITICICA TEAM (deixe em branco se for avulso)"
                    className="w-full bg-[#081028] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Categoria Oficial *
                </label>
                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full bg-[#081028] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.id}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Etapa *
                </label>
                <select
                  value={etapa}
                  onChange={(e) => setEtapa(e.target.value)}
                  className="w-full bg-[#081028] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 disabled:opacity-50 text-slate-950 font-extrabold text-sm py-3.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Registrando Inscrição...
                </>
              ) : (
                'Confirmar Inscrição (R$ 70,00)'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}