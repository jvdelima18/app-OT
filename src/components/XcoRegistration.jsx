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
  Bike,
  Share2,
  ArrowLeft,
  FileText
} from 'lucide-react'

const CATEGORIES = [
  { id: 'PRO - Open A (18 a 35 anos)', label: 'Open A (18 a 35 anos)', group: 'PRO' },
  { id: 'PRO - Open B (35 acima)', label: 'Open B (35 acima)', group: 'PRO' },
  { id: 'SPORT - Nelore (acima de 100kg)', label: 'Nelore (acima de 100kg)', group: 'SPORT' },
  { id: 'SPORT - Master C', label: 'Master C', group: 'SPORT' },
  { id: 'SPORT - Iniciante', label: 'Iniciante', group: 'SPORT' }
]

const STAGES = [
  'Ambas as Etapas (17/01 e 21/02)',
  '1ª Etapa — Fazenda Mariana (17/01)',
  '2ª Etapa — Serrote do Jatobá (21/02)'
]

const GENERAL_PRIZES = [
  {
    category: 'Open A',
    places: [
      '1º - Uma bike',
      '2º - R$ 400,00',
      '3º - R$ 200,00',
      '4º - Troféu',
      '5º - Troféu'
    ]
  },
  {
    category: 'Open B',
    places: [
      '1º - Uma bike',
      '2º - R$ 400,00',
      '3º - R$ 200,00',
      '4º - Troféu',
      '5º - Troféu'
    ]
  },
  {
    category: 'Nelore',
    places: [
      '1º - R$ 150,00',
      '2º - R$ 100,00',
      '3º - R$ 50,00',
      '4º - Troféu',
      '5º - Troféu'
    ]
  },
  {
    category: 'Master C',
    places: [
      '1º - R$ 150,00',
      '2º - R$ 100,00',
      '3º - R$ 50,00',
      '4º - Troféu',
      '5º - Troféu'
    ]
  },
  {
    category: 'Iniciante',
    special: 'Troféu do 1º ao 5º'
  }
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
    <div
      className={
        isStandalonePublic
          ? 'min-h-screen bg-[#0c1a0a] text-stone-100 py-5 px-3 sm:px-5 relative overflow-hidden'
          : 'space-y-6'
      }
    >
      {/* Textura de fundo inspirada na mata/trilha do cartaz */}
      {isStandalonePublic && (
        <>
          <div
            className="fixed inset-0 bg-cover bg-center opacity-20 blur-[2px] pointer-events-none"
            style={{ backgroundImage: "url('/bg-login.png')" }}
          />
          <div className="fixed inset-0 bg-gradient-to-b from-[#0b1909]/85 via-[#11260e]/90 to-[#091207]/95 pointer-events-none" />
        </>
      )}

      <div className={isStandalonePublic ? 'relative z-10 max-w-3xl mx-auto space-y-5' : 'space-y-5'}>
        {/* Barra Superior de Acoes */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#10240d]/90 border border-[#65D01E]/35 rounded-2xl px-4 py-2.5 shadow-lg">
          <div className="flex items-center gap-2">
            <span className="bg-white text-stone-950 font-black text-xs px-2.5 py-1 rounded-md tracking-tight">
              @oiticicateam
            </span>
            <span className="text-xs font-bold text-[#95E842] hidden sm:inline">
              Inscrições Oficiais Abertas
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-[#65D01E] hover:bg-[#76e22b] text-stone-950 transition cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              Copiar Link Público
            </button>

            {isStandalonePublic && onBackToApp && (
              <button
                type="button"
                onClick={onBackToApp}
                className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#183314] hover:bg-[#21441b] text-stone-200 border border-[#65D01E]/30 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Área do Atleta
              </button>
            )}
          </div>
        </div>

        {/* CARTAZ DIGITAL OFICIAL — CIRCUITO OITICICA DE XCO */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-[#65D01E]/50 bg-gradient-to-b from-[#173612] via-[#10240d] to-[#0b1809] shadow-2xl">
          {/* Topo com Logo Verde + Titulo Estilo Cartaz */}
          <div className="p-5 sm:p-7 pb-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                {!logoError ? (
                  <img
                    src="/logo-ot.png"
                    alt="OITICICA"
                    onError={() => setLogoError(true)}
                    className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0 drop-shadow-[0_4px_12px_rgba(101,208,30,0.45)]"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-[#65D01E] flex items-center justify-center shrink-0">
                    <Bike className="w-9 h-9 text-stone-950" />
                  </div>
                )}

                <div className="text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <span className="h-[2px] w-6 bg-[#65D01E]" />
                    <span className="text-xs sm:text-sm font-black tracking-[0.22em] text-white uppercase">
                      CIRCUITO
                    </span>
                    <span className="h-[2px] w-6 bg-[#65D01E]" />
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-none mt-0.5">
                    OITICICA
                  </h1>
                  <p className="text-2xl sm:text-4xl font-black italic text-[#8CE635] tracking-wide leading-none mt-1 drop-shadow">
                    DE XCO
                  </p>
                </div>
              </div>

              {/* Bloco Etapas igual ao cartaz */}
              <div className="w-full sm:w-auto bg-[#e9f5df] text-stone-950 rounded-2xl p-3.5 border-2 border-[#65D01E] shadow-lg">
                <div className="inline-flex items-center gap-1.5 bg-[#12280f] text-[#8CE635] text-xs font-black uppercase px-2.5 py-1 rounded-lg">
                  <MapPin className="w-3.5 h-3.5 text-[#65D01E]" />
                  ETAPAS:
                </div>
                <p className="text-sm sm:text-base font-extrabold text-stone-900 mt-1.5 leading-snug">
                  Fazenda Mariana e<br />
                  Serrote do Jatobá
                </p>
              </div>
            </div>

            {/* Categorias PRO e SPORT no estilo caixa clara com cabeçalho escuro do cartaz */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-5">
              <div className="bg-[#edf7e6] text-stone-950 rounded-2xl p-3.5 border-2 border-[#65D01E]/80 shadow">
                <span className="inline-block bg-[#12280f] text-white text-xs font-black uppercase tracking-wider px-3 py-1 rounded-lg">
                  CATEGORIAS PRO
                </span>
                <ul className="mt-2 space-y-1 text-sm font-extrabold text-stone-900">
                  <li>• Open A (18 a 35 anos)</li>
                  <li>• Open B (35 acima)</li>
                </ul>
              </div>

              <div className="bg-[#edf7e6] text-stone-950 rounded-2xl p-3.5 border-2 border-[#65D01E]/80 shadow">
                <span className="inline-block bg-[#12280f] text-white text-xs font-black uppercase tracking-wider px-3 py-1 rounded-lg">
                  CATEGORIAS SPORT
                </span>
                <ul className="mt-2 space-y-1 text-sm font-extrabold text-stone-900">
                  <li>• Nelore (acima de 100kg)</li>
                  <li>• Master C</li>
                  <li>• Iniciante</li>
                </ul>
              </div>
            </div>

            {/* Faixa Premiacao por Etapa */}
            <div className="mt-4 bg-[#12280f] border-2 border-[#65D01E] rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-center gap-2 text-center shadow">
              <Trophy className="w-5 h-5 text-[#8CE635] shrink-0" />
              <span className="text-xs sm:text-sm font-black uppercase tracking-wide text-[#8CE635]">
                PREMIAÇÃO POR ETAPA:
              </span>
              <span className="text-sm sm:text-base font-black text-white">
                Troféu do 1º ao 5º
              </span>
            </div>

            {/* Premiacao Geral em 5 colunas (identica ao cartaz) */}
            <div className="mt-5">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Trophy className="w-6 h-6 text-[#8CE635]" />
                <h2 className="text-lg sm:text-2xl font-black italic uppercase tracking-wide text-white">
                  PREMIAÇÃO GERAL:
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {GENERAL_PRIZES.map((col) => (
                  <div
                    key={col.category}
                    className="bg-[#edf7e6] text-stone-950 rounded-xl overflow-hidden border-2 border-[#65D01E] flex flex-col shadow"
                  >
                    <div className="bg-[#12280f] text-white text-center font-black text-xs py-1.5 px-1">
                      {col.category}
                    </div>
                    {col.special ? (
                      <div className="flex-1 flex items-center justify-center p-2.5 text-center text-xs font-black text-stone-900">
                        {col.special}
                      </div>
                    ) : (
                      <ul className="p-2 space-y-1 text-[11px] font-extrabold text-stone-900 leading-tight">
                        {col.places.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Rodape do Cartaz: Datas 17/01, 21/02 e Valor R$ 70,00 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
              <div className="bg-[#edf7e6] text-stone-950 rounded-2xl overflow-hidden border-2 border-[#65D01E] text-center shadow">
                <div className="bg-[#12280f] text-[#8CE635] text-[11px] font-black uppercase py-1 px-2 flex items-center justify-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  PRIMEIRA ETAPA:
                </div>
                <p className="text-2xl sm:text-3xl font-black italic text-stone-950 py-1.5">
                  17/01
                </p>
              </div>

              <div className="bg-[#edf7e6] text-stone-950 rounded-2xl overflow-hidden border-2 border-[#65D01E] text-center shadow">
                <div className="bg-[#12280f] text-[#8CE635] text-[11px] font-black uppercase py-1 px-2 flex items-center justify-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  SEGUNDA ETAPA:
                </div>
                <p className="text-2xl sm:text-3xl font-black italic text-stone-950 py-1.5">
                  21/02
                </p>
              </div>

              <div className="bg-[#edf7e6] text-stone-950 rounded-2xl overflow-hidden border-2 border-[#65D01E] text-center shadow">
                <div className="bg-[#12280f] text-white text-[11px] font-black uppercase py-1 px-2">
                  VALOR DA INSCRIÇÃO:
                </div>
                <p className="text-2xl sm:text-3xl font-black italic text-stone-950 py-1.5">
                  R$ 70,00
                </p>
              </div>
            </div>

            {/* Faixa Final Slogan + Apoio */}
            <div className="mt-4 pt-3 border-t border-[#65D01E]/30 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
              <p className="text-base sm:text-lg font-black italic text-[#8CE635]">
                Oiticica XCO — Superando limites!
              </p>
              <div className="inline-flex items-center gap-2 bg-[#12280f] border border-[#65D01E]/40 rounded-xl px-3 py-1.5">
                <span className="text-[10px] font-bold uppercase text-stone-300">Apoio:</span>
                <span className="text-xs font-black tracking-wide text-[#8CE635]">
                  EVALDO CENTER BIKE
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* FORMULARIO DE INSCRICAO (SEM LOGIN) */}
        {submittedData ? (
          <div className="bg-[#10240d] border-2 border-[#65D01E] rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-[#65D01E]/20 border-2 border-[#65D01E] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9 text-[#8CE635]" />
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Inscrição Confirmada no Sistema!
              </h2>
              <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-md mx-auto">
                Os dados de <strong className="text-white">{submittedData.nome_completo}</strong> na categoria <strong className="text-[#8CE635]">{submittedData.categoria}</strong> foram salvos.
              </p>
            </div>

            <div className="bg-[#0b1809] border border-[#65D01E]/40 rounded-2xl p-4 max-w-md mx-auto text-left text-xs space-y-1.5">
              <p><strong className="text-[#8CE635]">Etapa:</strong> {submittedData.etapa}</p>
              <p><strong className="text-[#8CE635]">Cidade / Equipe:</strong> {submittedData.cidade} • {submittedData.equipe}</p>
              <p><strong className="text-[#8CE635]">Valor da Inscrição:</strong> <span className="text-white font-black">R$ 70,00</span></p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleSendWhatsAppProof}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#65D01E] hover:bg-[#77e42d] text-stone-950 font-black text-xs sm:text-sm px-6 py-3.5 rounded-xl transition cursor-pointer shadow-lg shadow-[#65D01E]/25"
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
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#163112] hover:bg-[#1f4219] text-stone-200 border border-[#65D01E]/40 font-bold text-xs px-5 py-3.5 rounded-xl transition cursor-pointer"
              >
                Fazer outra inscrição
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-[#10240d]/95 border-2 border-[#65D01E]/50 rounded-3xl p-5 sm:p-7 space-y-5 shadow-2xl"
          >
            <div className="border-b border-[#65D01E]/30 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white uppercase tracking-tight">
                  Ficha de Inscrição Oficial
                </h2>
                <p className="text-xs text-stone-300 mt-0.5">
                  Acesso livre sem login • Preencha os dados do atleta abaixo
                </p>
              </div>
              <span className="inline-block self-start sm:self-auto bg-[#65D01E] text-stone-950 font-black text-xs px-3 py-1 rounded-lg">
                Taxa: R$ 70,00
              </span>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl text-xs border bg-red-500/15 border-red-500/40 text-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-stone-200 mb-1">
                  Nome Completo do Ciclista *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8CE635] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={nomeCompleto}
                    onChange={(e) => setNomeCompleto(e.target.value)}
                    placeholder="Digite seu nome completo"
                    className="w-full bg-[#0b1809] border border-[#65D01E]/40 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#8CE635]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-200 mb-1">
                  WhatsApp / Telefone *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#8CE635] absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="(84) 99999-9999"
                    className="w-full bg-[#0b1809] border border-[#65D01E]/40 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#8CE635]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-200 mb-1">
                  CPF (Opcional)
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-[#8CE635] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={cpf}
                    onChange={(e) => setCpf(e.target.value)}
                    placeholder="000.000.000-00"
                    className="w-full bg-[#0b1809] border border-[#65D01E]/40 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#8CE635]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-200 mb-1">
                  Data de Nascimento
                </label>
                <input
                  type="date"
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                  className="w-full bg-[#0b1809] border border-[#65D01E]/40 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#8CE635]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-200 mb-1">
                  Cidade / UF *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={cidade}
                    onChange={(e) => setCidade(e.target.value)}
                    placeholder="Ex: José da Penha - RN"
                    className="w-full bg-[#0b1809] border border-[#65D01E]/40 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#8CE635]"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-stone-200 mb-1">
                  Equipe / Assessoria (Opcional)
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-[#8CE635] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={equipe}
                    onChange={(e) => setEquipe(e.target.value)}
                    placeholder="Ex: OITICICA TEAM (deixe em branco se for avulso)"
                    className="w-full bg-[#0b1809] border border-[#65D01E]/40 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#8CE635]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-200 mb-1">
                  Categoria Oficial *
                </label>
                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full bg-[#0b1809] border border-[#65D01E]/40 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border