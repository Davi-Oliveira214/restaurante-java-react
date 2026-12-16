import { useState } from 'react'
import { IconX, IconCheck, IconAlertCircle } from '@tabler/icons-react'
import { api } from '../../../services/API'

export default function EditarPerfilModal({ user, token, onFechar, onSalvo }) {
   const [nome, setNome] = useState(user?.nome || '')
   const [email, setEmail] = useState(user?.email || '')
   const [salvando, setSalvando] = useState(false)
   const [erro, setErro] = useState('')

   const handleSubmit = async (e) => {
      e.preventDefault()
      if (!nome.trim() || !email.trim()) {
         setErro('Preencha nome e email.')
         return
      }

      const emailNormalizado = email.trim()
      const emailAlterado =
         emailNormalizado.toLowerCase() !==
         (user?.email || '').trim().toLowerCase()

      try {
         setSalvando(true)
         setErro('')
         const resp = await api.put(
            '/usuario',
            { nome: nome.trim(), email: emailNormalizado },
            { headers: { Authorization: `Bearer ${token}` } },
         )
         onSalvo(resp.data, emailAlterado)
         onFechar()
      } catch (err) {
         setErro(
            err.response?.data?.message ||
               'Não foi possível atualizar os dados do perfil.',
         )
      } finally {
         setSalvando(false)
      }
   }

   return (
      <div
         className='fixed inset-0 z-100 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4'
         onClick={onFechar}
      >
         <div
            className='w-full max-w-md rounded-[22px] border border-white/10 bg-vermelho-600 p-6 shadow-2xl'
            onClick={(e) => e.stopPropagation()}
         >
            <div className='flex items-center justify-between gap-3 mb-5'>
               <div>
                  <p className='text-laranja-500 uppercase text-[11px] font-bold tracking-[0.15em]'>
                     Configurações
                  </p>
                  <h3 className='text-branco font-serif italic text-2xl font-bold'>
                     Editar Perfil
                  </h3>
               </div>

               <button
                  type='button'
                  onClick={onFechar}
                  className='w-9 h-9 rounded-xl border border-white/15 flex items-center justify-center text-branco/70 hover:text-branco hover:border-laranja-500 transition-colors cursor-pointer'
               >
                  <IconX size={18} />
               </button>
            </div>

            {erro && (
               <div className='mb-4 flex items-center gap-2 rounded-xl bg-red-950/80 border border-red-400/30 px-3.5 py-2.5 text-xs text-red-200'>
                  <IconAlertCircle size={16} className='shrink-0' />
                  <span>{erro}</span>
               </div>
            )}

            <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
               <label className='flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-branco/75'>
                  Nome
                  <input
                     type='text'
                     value={nome}
                     onChange={(e) => setNome(e.target.value)}
                     className='rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm font-normal normal-case tracking-normal text-branco placeholder:text-branco/40 focus:outline-none focus:border-laranja-500'
                     placeholder='Seu nome'
                     required
                  />
               </label>

               <label className='flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-branco/75'>
                  Email
                  <input
                     type='email'
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     className='rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm font-normal normal-case tracking-normal text-branco placeholder:text-branco/40 focus:outline-none focus:border-laranja-500'
                     placeholder='seu@email.com'
                     required
                  />
               </label>

               <div className='flex items-center justify-end gap-2.5 mt-2'>
                  <button
                     type='button'
                     onClick={onFechar}
                     className='rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-branco/80 hover:border-white/35 hover:text-branco transition-colors cursor-pointer'
                  >
                     Cancelar
                  </button>
                  <button
                     type='submit'
                     disabled={salvando}
                     className='inline-flex items-center gap-1.5 rounded-xl bg-laranja-500 px-4 py-2 text-sm font-bold text-preto-azulado hover:bg-laranja-400 transition-colors disabled:opacity-60 cursor-pointer'
                  >
                     <IconCheck size={16} />
                     {salvando ? 'Salvando...' : 'Salvar alterações'}
                  </button>
               </div>
            </form>
         </div>
      </div>
   )
}
