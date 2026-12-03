import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Bike, Mail, Lock, User, Loader2, ArrowLeft, KeyRound } from 'lucide-react'

const CODIGO_CONVITE_EQUIPE = 'OITICICATEAM';

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login' | 'signup' | 'forgot'
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nome, setNome] = useState('')
  const [codigoConvite, setCodigoConvite] = useState('')
  const [message, setMessage] = useState({ type: '', text: '' })
  const [imgError, setImgError] = useState(false)

  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: window.location.origin
        })
        if (error) throw error
        setMessage({
          type: 'success',
          text: 'Link de recuperacao enviado! Verifique sua caixa de entrada e a pasta de spam.'
        })
      } else if (mode === 'signup') {
        if (codigoConvite.trim().toUpperCase() !== CODIGO_CONVITE_EQUIPE) throw new Error('Codigo de convite incorreto. Peca o codigo oficial ao capitao da OITICICA TEAM.');
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { nome, equipe: 'OITICICA TEAM' }
          }
        })
        if (error) throw error
        setMessage({
          type: 'success',
          text: 'Conta criada com sucesso! Se nao entrar direto, faca login abaixo.'
        })
        setMode('login')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })
        if (error) throw error
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message === 'Invalid login credentials'
          ? 'E-mail ou senha incorretos.'
          : error.message
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center px-4 py-8 overflow-hidden">
      {/* Imagem de fundo com desfoque suave */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105 blur-[3px] opacity-45 pointer-events-none"
        style={{ backgroundImage: "url('/bg-login.jpg')" }}
      />
      <div className="absolute inset-0 bg-slate-950/55 pointer-events-none" />

      <div className="relative z-10 max-w-md w-full mx-auto bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          {!imgError ? (
            <div className="w-48 h-24 mb-3 flex items-center justify-center">
              <img
                src="/logo-oiticica.png"
                alt="OITICICA TEAM"
                onError={() => setImgError(true)}
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mb-3">
              <Bike className="w-8 h-8 text-amber-400" />
            </div>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-white">
            OITICICA TEAM
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {mode === 'signup' && 'Crie sua conta de ciclista para confirmar presenca nos pedais'}
            {mode === 'login' && 'Entre para ver a agenda de pedais e provas da equipe'}
            {mode === 'forgot' && 'Digite seu e-mail cadastrado para receber o link de redefinicao'}
          </p>
        </div>

        {message.text && (
          <div
            className={`mb-4 p-3 rounded-xl text-sm border ${
              message.type === 'error'
                ? 'bg-red-500/10 border-red-500/30 text-red-300'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {mode === 'signup' && (
            <>
<div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Nome ou Apelido no Pelotao
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: Joao Victor"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Codigo de Convite da Equipe
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={codigoConvite}
                  onChange={(e) => setCodigoConvite(e.target.value)}
                  placeholder="Digite o codigo do pelotao"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white uppercase focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              E-mail
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seuemail@exemplo.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-400">
                  Senha (minimo 6 caracteres)
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot')
                      setMessage({ type: '', text: '' })
                    }}
                    className="text-xs text-amber-400 hover:text-amber-300 font-medium cursor-pointer"
                  >
                    Esqueci minha senha
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="********"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === 'signup' && 'Criar Conta'}
            {mode === 'login' && 'Entrar no App'}
            {mode === 'forgot' && 'Enviar Link de Recuperacao'}
          </button>
        </form>

        <div className="mt-6 text-center">
          {mode === 'forgot' ? (
            <button
              type="button"
              onClick={() => {
                setMode('login')
                setMessage({ type: '', text: '' })
              }}
              className="inline-flex items-center gap-1.5 text-sm text-amber-400 hover:text-amber-300 font-medium cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar para o login
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'signup' ? 'login' : 'signup')
                setMessage({ type: '', text: '' })
              }}
              className="text-sm text-amber-400 hover:text-amber-300 font-medium cursor-pointer"
            >
              {mode === 'signup'
                ? 'Ja tem cadastro? Fazer login'
                : 'Primeiro acesso? Criar conta agora'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}