import {
   IconCalendarStats,
   IconCircleCheck,
   IconCircleX,
   IconClockHour4,
   IconArrowRight,
} from '@tabler/icons-react'
import { NavLink } from 'react-router'

export default function ResumoAgendamentos({ agendamentos, carregando, erro }) {
   const total = agendamentos.length
   const confirmados = agendamentos.filter(
      (a) => a.status?.toLowerCase() === 'confirmado',
   ).length
   const pendentes = agendamentos.filter((a) => {
      const s = a.status?.toLowerCase()
      return s === 'aguardando' || s === 'pendente'
   }).length
   const cancelados = agendamentos.filter(
      (a) => a.status?.toLowerCase() === 'cancelado',
   ).length

   const cards = [
      {
         titulo: 'Totais',
         valor: total,
         descricao: 'Agendamentos realizados',
         Icone: IconCalendarStats,
         accentBar: 'before:bg-laranja-500/90',
         iconBox: 'bg-red-950 border-red-900 text-laranja-400',
         valorCor: 'text-laranja-400',
      },
      {
         titulo: 'Confirmados',
         valor: confirmados,
         Icone: IconCircleCheck,
         accentBar: 'before:bg-emerald-400/90',
         iconBox: 'bg-emerald-950/60 border-emerald-500/30 text-emerald-400',
         valorCor: 'text-emerald-400',
      },
      {
         titulo: 'Pendentes',
         valor: pendentes,
         Icone: IconClockHour4,
         accentBar: 'before:bg-laranja-400/90',
         iconBox: 'bg-orange-950/70 border-laranja-500/30 text-laranja-400',
         valorCor: 'text-laranja-400',
      },
      {
         titulo: 'Cancelados',
         valor: cancelados,
         Icone: IconCircleX,
         accentBar: 'before:bg-vermelho-300/90',
         iconBox: 'bg-red-950 border-vermelho-300/35 text-red-400',
         valorCor: 'text-red-400',
      },
   ]

   return (
      <section className='flex flex-col gap-4'>
         <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2'>
            <div>
               <p className='text-vermelho-500 uppercase text-xs font-bold tracking-[0.15em]'>
                  Visão geral
               </p>
               <h2 className='text-vermelho-600 text-2xl font-serif italic font-bold'>
                  Resumo de Agendamentos
               </h2>
            </div>

            <NavLink
               to='/agendamento'
               className='inline-flex items-center gap-1.5 text-sm font-semibold text-vermelho-500 hover:text-vermelho-600 transition-colors w-max'
            >
               Ver detalhes na agenda
               <IconArrowRight size={16} />
            </NavLink>
         </div>

         {erro ? (
            <div className='rounded-2xl border border-vermelho-400/30 bg-vermelho-600 px-5 py-4 text-sm text-red-300'>
               {erro}
            </div>
         ) : (
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
               {cards.map(
                  ({
                     titulo,
                     valor,
                     descricao,
                     Icone,
                     accentBar,
                     iconBox,
                     valorCor,
                  }) => (
                     <article
                        key={titulo}
                        className={`relative overflow-hidden rounded-[22px] border border-white/10 bg-vermelho-600 p-5 pl-6 flex flex-col gap-3 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 ${accentBar}`}
                     >
                        <div className='flex items-center justify-between gap-3'>
                           <span className='text-xs font-bold uppercase tracking-wider text-branco/70'>
                              {titulo}
                           </span>
                           <div
                              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconBox}`}
                           >
                              <Icone size={22} />
                           </div>
                        </div>

                        <div className='flex items-baseline gap-2'>
                           {carregando ? (
                              <div className='h-9 w-16 rounded-lg bg-white/10 animate-pulse' />
                           ) : (
                              <span
                                 className={`text-3xl sm:text-4xl font-bold ${valorCor}`}
                              >
                                 {valor}
                              </span>
                           )}
                        </div>

                        <p className='text-xs text-branco/55'>{descricao}</p>
                     </article>
                  ),
               )}
            </div>
         )}
      </section>
   )
}
