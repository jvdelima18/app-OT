import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import {
  ShieldCheck,
  Search,
  Users,
  Crown,
  Award,
  UserCheck,
  Loader2
} from 'lucide-react'

export default function TeamTab({ session, userRole }) {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const fetchMembers = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('profiles')
      .select('id, nome, equipe, role, created_at')
      .order('nome', { ascending: true })

    if (!error && data) {
      setMembers(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (['dev', 'capitao', 'co_capitao'].includes(userRole)) {
      fetchMembers()
    }
  }, [userRole])

  const handleRoleChange = async (memberId, newRole) => {
    if (!['dev', 'capitao', 'co_capitao'].includes(userRole) || memberId === session.user.id) return
    setUpdatingId(memberId)

    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', memberId)

    setUpdatingId(null)

    if (!error) {
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m))
      )
    } else {
      alert('Erro ao atualizar cargo: ' + error.message)
    }
  }

  const getRoleBadge = (role) => {
    switch (role) {
      case 'dev':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            Desenvolvedor
          </span>
        )
      case 'capitao':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <Crown className="w-3.5 h-3.5" />
            Capitão
          </span>
        )
      case 'co_capitao':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
            <Award className="w-3.5 h-3.5" />
            Co-capitão
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
            <UserCheck className="w-3.5 h-3.5" />
            Membro
          </span>
        )
    }
  }

  if (!['dev', 'capitao', 'co_capitao'].includes(userRole)) {
    return null
  }

  const filteredMembers = members.filter((m) =>
    m.nome?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-purple-400" />
          <h2 className="text-lg font-bold text-white">Gestão da Equipe</h2>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          Painel da Liderança: defina os cargos dos ciclistas da OITICICA TEAM
        </p>
      </div>

      {/* Resumo de permissões */}
      <div className="bg-[#0B1739]/80 border border-slate-800/80 rounded-2xl p-3.5 text-xs text-slate-300 space-y-1.5">
        <p className="font-semibold text-amber-400">Níveis de acesso da OITICICA TEAM:</p>
        <p>• <strong className="text-white">Capitão / Co-capitão:</strong> Podem publicar e apagar Pedais e Provas Alvo.</p>
        <p>• <strong className="text-white">Membro:</strong> Visualiza a agenda e confirma presença nos eventos.</p>
      </div>

      {/* Busca por nome */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar ciclista pelo nome..."
          className="w-full bg-[#0B1739] border border-slate-800/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
        />
      </div>

      {/* Lista de Membros */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-7 h-7 text-amber-400 animate-spin" />
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="bg-[#0B1739]/60 border border-slate-800/80 rounded-2xl p-8 text-center">
          <Users className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="text-sm text-slate-300 font-medium">
            Nenhum ciclista encontrado
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMembers.map((member) => {
            const isSelf = member.id === session.user.id

            return (
              <div
                key={member.id}
                className="bg-[#0B1739] border border-slate-800/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white">
                      {member.nome}
                    </span>
                    {getRoleBadge(member.role)}
                  </div>
                  <p className="text-xs text-slate-400">
                    {member.equipe || 'OITICICA TEAM'}
                  </p>
                </div>

                {!isSelf && member.role !== 'dev' && (
                  <div className="flex items-center gap-2">
                    {updatingId === member.id && (
                      <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                    )}
                    <select
                      value={member.role || 'membro'}
                      disabled={updatingId === member.id}
                      onChange={(e) => handleRoleChange(member.id, e.target.value)}
                      className="bg-[#081028] border border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      <option value="membro">Membro (Padrão)</option>
                      <option value="co_capitao">Co-capitão (Liderança)</option>
                      <option value="capitao">Capitão (Liderança)</option>
                    </select>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
