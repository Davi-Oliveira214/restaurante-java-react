import { useEffect, useState } from 'react'
import {
   IconCheck,
   IconClockHour4,
   IconRefresh,
   IconSearch,
   IconShieldCheck,
   IconX,
} from '@tabler/icons-react'
import { api } from '../../../services/API'

const FILTROS = [
   { id: 'todos', label: 'Todos' },
   { id: 'pendentes', label: 'Pendentes' },
   { id: 'confirmados', label: 'Confirmados' },
   { id: 'cancelados', label: 'Cancelados' },
]

export default function AdminPanel({ token }) {
   const [agendamentos, setAgendamentos] = useState([])
   const [carregando, setCarregando] = useState(true)
   const [erro, setErro] = useState('')
   const [filtro, setFiltro] = useState('todos')
   const [busca, setBusca] = useState('')
   const [acaoEmAndamento, setAcaoEmAndamento] = useState(null)

   const carregarAgendamentos = async () => {
      try {
         setCarregando(true)
         setErro('')
         const resp = await api.get('/adm/agendamento', {
            headers: { Authorization: `Bearer ${token}` },
         })
         setAgendamentos(Array.isArray(resp.data) ? resp.data : [])
      } catch (err) {
         setErro(
            err.response?.data?.message ||
               'Não foi possível carregar os agendamentos administrativos.',
         )
      } finally {
         setCarregando(false)
      }
   }

   useEffect(() => {
      if (token) {
         carregarAgendamentos()
      }
   }, [token])

   const atualizarStatus = async (agendamentoId, acao) => {
      try {
         setAcaoEmAndamento(`${acao}-${agendamentoId}`)
         setErro('')
         const endpoint =
            acao === 'confirmar'
               ? `/adm/agendamento/confirmar/${agendamentoId}`
               : `/adm/agendamento/cancelar/${agendamentoId}`

         const resp = await api.patch(
            endpoint,
            {},
            { headers: { Authorization: `Bearer ${token}` } },
         )

         setAgendamentos((prev) =>
            prev.map((item) =>
               item.agendamentoId === agendamentoId ? resp.data : item,
            ),
         )
      } catch (err) {
         setErro(
            err.response?.data?.message ||
               `Erro ao ${acao === 'confirmar' ? 'confirmar' : 'cancelar'} o agendamento #${agendamentoId}.`,
         )
      } finally {
         setAcaoEmAndamento(null)
      }
   }

   const filtrados = agendamentos.filter((item) => {
      const s = item.status?.toLowerCase()
      const passaFiltro =
         filtro === 'todos' ||
         (filtro === 'pendentes' && (s === 'aguardando' || s === 'pendente')) ||
         (filtro === 'confirmados' && s === 'confirmado') ||
         (filtro === 'cancelados' && s === 'cancelado')

      if (!passaFiltro) return false
      if (!busca.trim()) return true

      const termo = busca.trim().toLowerCase()
      return (
         String(item.agendamentoId).includes(termo) ||
         String(item.userId).includes(termo) ||
         item.mesa?.codigo_mesa?.toLowerCase().includes(termo)
      )
   })

   const totalGeral = agendamentos.length
   const pendentesGeral = agendamentos.filter((a) => {
      const s = a.status?.toLowerCase()
      return s === 'aguardando' || s === 'pendente'
   }).length
   const confirmadosGeral = agendamentos.filter(
      (a) => a.status?.toLowerCase() === 'confirmado',
   ).length
   const canceladosGeral = agendamentos.filter(
      (a) => a.status?.toLowerCase() === 'cancelado',
   ).length

   return (
      <section className='rounded-[22px] border border-laranja-500/35 bg-vermelho-600 p-5 sm:p-6 shadow-md flex flex-col gap-5'>
         <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4'>
            <div className='flex items-start gap-3.5'>
               <div className='shrink-0 w-12 h-12 rounded-xl bg-laranja-500/15 border border-laranja-500/35 flex items-center justify-center text-laranja-400'>
                  <IconShieldCheck size={26} />
               </div>
               <div>
                  <div className='flex flex-wrap items-center gap-2'>
                     <p className='text-laranja-500 uppercase text-xs font-bold tracking-[0.15em]'>
                        Área Administrativa
                     </p>
                     <span className='rounded-full bg-laranja-500/15 border border-laranja-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-laranja-400'>
                        Exclusivo ADMIN
                     </span>
                  </div>
                  <h2 className='text-branco text-2xl font-serif italic font-bold'>
                     Gestão Global de Reservas
                  </h2>
                  <p className='text-branco/60 text-xs sm:text-sm mt-0.5'>
                     Acompanhe, confirme ou cancele reservas de todos os clientes.
                  </p>
               </div>
            </div>

            <button
               type='button'
               onClick={carregarAgendamentos}
               disabled={carregando}
               className='inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-xs sm:text-sm font-semibold text-branco hover:border-laranja-500 hover:text-laranja-400 transition-colors disabled:opacity-60 cursor-pointer self-start sm:self-auto'
            >
               <IconRefresh
                  size={16}
                  className={carregando ? 'animate-spin' : ''}
               />
               Atualizar
            </button>
         </div>

         <div className='grid grid-cols-2 sm:grid-cols-4 gap-3'>
            <MiniStat label='Total Geral' valor={totalGeral} cor='text-branco' />
            <MiniStat
               label='Pendentes'
               valor={pendentesGeral}
               cor='text-laranja-400'
            />
            <MiniStat
               label='Confirmados'
               valor={confirmadosGeral}
               cor='text-emerald-400'
            />
            <MiniStat
               label='Cancelados'
               valor={canceladosGeral}
               cor='text-red-400'
            />
         </div>

         <div className='flex flex-col md:flex-row md:items-center justify-between gap-3'>
            <div className='flex flex-wrap gap-2'>
               {FILTROS.map((f) => (
                  <button
                     key={f.id}
                     type='button'
                     onClick={() => setFiltro(f.id)}
                     className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        filtro === f.id
                           ? 'bg-laranja-500 text-preto-azulado'
                           : 'bg-black/20 text-branco/75 border border-white/10 hover:border-laranja-500/40'
                     }`}
                  >
                     {f.label}
                  </button>
               ))}
            </div>

            <div className='relative w-full md:w-64'>
               <IconSearch
                  size={16}
                  className='absolute left-3 top-1/2 -translate-y-1/2 text-branco/45'
               />
               <input
                  type='text'
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder='Buscar por ID, usuário ou mesa...'
                  className='w-full rounded-xl border border-white/15 bg-black/25 pl-9 pr-3 py-2 text-xs text-branco placeholder:text-branco/40 focus:outline-none focus:border-laranja-500'
               />
            </div>
         </div>

         {erro && (
            <div className='rounded-xl bg-red-950/80 border border-red-400/30 px-4 py-3 text-xs text-red-200'>
               {erro}
            </div>
         )}

         {carregando ? (
            <div className='py-8 text-center text-sm text-branco/60'>
               Carregando painel administrativo...
            </div>
         ) : filtrados.length === 0 ? (
            <div className='rounded-2xl border border-white/10 bg-black/20 p-6 text-center'>
               <p className='text-sm font-semibold text-branco'>
                  Nenhuma reserva encontrada para o filtro selecionado.
               </p>
            </div>
         ) : (
            <div className='flex flex-col gap-2.5 max-h-96 overflow-y-auto scrollbar-none pr-1'>
               {filtrados.map((item) => {
                  const s = item.status?.toLowerCase()
                  const badgeClasse =
                     s === 'confirmado'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : s === 'cancelado'
                          ? 'bg-red-500/20 text-red-300 border-red-500/30'
                          : 'bg-laranja-500/20 text-laranja-300 border-laranja-500/30'

                  const dataObj = item.data ? new Date(item.data) : null
                  const dataFormatada = dataObj
                     ? dataObj.toLocaleString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                       })
                     : 'Data não informada'

                  const podeConfirmar = s !== 'confirmado' && s !== 'cancelado'
                  const podeCancelar = s !== 'cancelado'

                  return (
                     <div
                        key={item.agendamentoId}
                        className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3'
                     >
                        <div className='flex flex-col gap-1 min-w-0'>
                           <div className='flex flex-wrap items-center gap-2'>
                              <span className='text-xs font-bold text-laranja-400'>
                                 #{item.agendamentoId}
                              </span>
                              <span className='text-sm font-semibold text-branco'>
                                 {dataFormatada}
                              </span>
                              <span
                                 className={`rounded-md border px-2 py-0.5 text-[11px] font-bold uppercase ${badgeClasse}`}
                              >
                                 {item.status}
                              </span>
                           </div>

                           <div className='flex flex-wrap items-center gap-2 text-xs text-branco/65'>
                              <span className='inline-flex items-center gap-1'>
                                 <IconClockHour4 size={13} />
                                 {Number(item.duracao || 0) / 60}h
                              </span>
                              <span>•</span>
                              <span>
                                 Mesa:{' '}
                                 <strong className='text-branco/90'>
                                    {item.mesa?.codigo_mesa || 'N/A'}
                                 </strong>
                              </span>
                              <span>•</span>
                              <span>Cliente ID: {item.userId}</span>
                           </div>
                        </div>

                        <div className='flex items-center gap-2 shrink-0'>
                           {podeConfirmar && (
                              <button
                                 type='button'
                                 disabled={
                                    acaoEmAndamento ===
                                    `confirmar-${item.agendamentoId}`
                                 }
                                 onClick={() =>
                                    atualizarStatus(
                                       item.agendamentoId,
                                       'confirmar',
                                    )
                                 }
                                 className='inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30 transition-colors disabled:opacity-50 cursor-pointer'
                              >
                                 <IconCheck size={14} />
                                 Confirmar
                              </button>
                           )}

                           {podeCancelar && (
                              <button
                                 type='button'
                                 disabled={
                                    acaoEmAndamento ===
                                    `cancelar-${item.agendamentoId}`
                                 }
                                 onClick={() =>
                                    atualizarStatus(
                                       item.agendamentoId,
                                       'cancelar',
                                    )
                                 }
                                 className='inline-flex items-center gap-1 rounded-xl bg-red-500/15 border border-red-400/35 px-3 py-1.5 text-xs font-bold text-red-300 hover:bg-red-500/25 transition-colors disabled:opacity-50 cursor-pointer'
                              >
                                 <IconX size={14} />
                                 Cancelar
                              </button>
                           )}
                        </div>
                     </div>
                  )
               })}
            </div>
         )}
      </section>
   )
}

function MiniStat({ label, valor, cor }) {
   return (
      <div className='rounded-xl border border-white/10 bg-black/20 px-3.5 py-2.5 flex flex-col'>
         <span className='text-[11px] font-semibold uppercase tracking-wider text-branco/55'>
            {label}
         </span>
         <span className={`text-xl font-bold mt-0.5 ${cor}`}>{valor}</span>
      </div>
   )
}
