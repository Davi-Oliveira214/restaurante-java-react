import {
   IconCalendarClock,
   IconEdit,
   IconMail,
   IconShieldCheck,
   IconUser,
   IconUserCircle,
} from '@tabler/icons-react'
import { NavLink } from 'react-router'

export default function UserHeader({ user, isAdmin, onEditar }) {
   const dataCadastro = user?.criado_em
      ? new Date(user.criado_em).toLocaleDateString('pt-BR', {
           day: '2-digit',
           month: 'short',
           year: 'numeric',
        })
      : null

   return (
      <header className='w-full bg-vermelho-600 px-5 md:px-7 pt-6 pb-7 border-b border-vermelho-500/50'>
         <div className='max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5'>
            <div className='flex items-start sm:items-center gap-4 min-w-0'>
               <div className='shrink-0 w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-red-950 border border-laranja-500/30 flex items-center justify-center text-laranja-400 shadow-lg'>
                  <IconUserCircle size={44} stroke={1.6} />
               </div>

               <div className='min-w-0'>
                  <div className='flex flex-wrap items-center gap-2.5'>
                     <p className='text-laranja-500 uppercase text-xs font-bold tracking-[0.15em]'>
                        Minha conta
                     </p>
                     <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
                           isAdmin
                              ? 'bg-laranja-500/15 text-laranja-400 border-laranja-500/35'
                              : 'bg-white/10 text-branco/80 border-white/15'
                        }`}
                     >
                        {isAdmin ? (
                           <IconShieldCheck size={12} />
                        ) : (
                           <IconUser size={12} />
                        )}
                        {isAdmin ? 'ADMIN' : user?.role || 'USER'}
                     </span>
                  </div>

                  <h1 className='text-branco/95 text-2xl sm:text-3xl font-serif italic font-bold truncate mt-0.5'>
                     {user?.nome || 'Usuário'}
                  </h1>

                  <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-branco/65 text-xs sm:text-sm mt-1.5'>
                     <span className='inline-flex items-center gap-1.5 truncate'>
                        <IconMail
                           size={15}
                           className='text-laranja-400/80 shrink-0'
                        />
                        {user?.email}
                     </span>
                     {dataCadastro && (
                        <span className='text-branco/50'>
                           Membro desde {dataCadastro}
                        </span>
                     )}
                  </div>
               </div>
            </div>

            <div className='flex flex-wrap items-center gap-3'>
               <button
                  type='button'
                  onClick={onEditar}
                  className='flex items-center justify-center gap-2 border border-branco/20 rounded-xl px-4 py-2.5 text-sm text-branco font-semibold transition duration-300 hover:border-laranja-500 hover:text-laranja-400 cursor-pointer'
               >
                  <IconEdit size={18} />
                  Editar perfil
               </button>

               <NavLink
                  to='/agendamento'
                  className='flex items-center justify-center gap-2 rounded-xl bg-laranja-500/75 px-4 py-2.5 text-sm text-preto-azulado/80 font-bold transition duration-300 hover:bg-laranja-400'
               >
                  <IconCalendarClock size={18} />
                  Meus agendamentos
               </NavLink>
            </div>
         </div>
      </header>
   )
}
