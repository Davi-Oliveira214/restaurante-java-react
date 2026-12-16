import { useContext, useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { IconAlertCircle } from '@tabler/icons-react'
import { api } from '../../services/API'
import { AuthContext } from '../../context/AuthContext'
import UserHeader from './components/UserHeader'
import ResumoAgendamentos from './components/ResumoAgendamentos'
import AdminPanel from './components/AdminPanel'
import EditarPerfilModal from './components/EditarPerfilModal'

export default function UserIndex() {
   const { auth, setAuth } = useContext(AuthContext)
   const navigate = useNavigate()
   const token = typeof auth === 'string' ? auth : auth?.token

   const [user, setUser] = useState(null)
   const [carregandoUser, setCarregandoUser] = useState(true)
   const [erroUser, setErroUser] = useState('')

   const [agendamentos, setAgendamentos] = useState([])
   const [carregandoAgend, setCarregandoAgend] = useState(true)
   const [erroAgend, setErroAgend] = useState('')

   const [editarAberto, setEditarAberto] = useState(false)

   useEffect(() => {
      if (!token) {
         setCarregandoUser(false)
         setCarregandoAgend(false)
         setErroUser('Você precisa estar autenticado para acessar seu perfil.')
         return
      }

      let ativo = true

      const carregarDados = async () => {
         setCarregandoUser(true)
         setCarregandoAgend(true)
         setErroUser('')
         setErroAgend('')

         try {
            const respUser = await api.get('/usuario', {
               headers: { Authorization: `Bearer ${token}` },
            })
            if (ativo) {
               setUser(respUser.data)
            }
         } catch (err) {
            if (ativo) {
               setErroUser('Não foi possível carregar os dados do usuário.')
            }
         } finally {
            if (ativo) {
               setCarregandoUser(false)
            }
         }

         try {
            const respAgend = await api.get('/agendamento/meus_agendamentos', {
               headers: { Authorization: `Bearer ${token}` },
            })
            if (ativo) {
               setAgendamentos(
                  Array.isArray(respAgend.data) ? respAgend.data : [],
               )
            }
         } catch (err) {
            if (ativo) {
               setErroAgend(
                  'Não foi possível carregar o resumo de agendamentos.',
               )
            }
         } finally {
            if (ativo) {
               setCarregandoAgend(false)
            }
         }
      }

      carregarDados()

      return () => {
         ativo = false
      }
   }, [token])

   useEffect(() => {
      if (!carregandoUser && (erroUser || !user)) {
         if (localStorage.getItem('@App:user_token')) {
            localStorage.removeItem('@App:user_token')
         }
         if (auth) {
            setAuth(null)
         }
      }
   }, [carregandoUser, erroUser, user, auth, setAuth])

   const isAdmin = ['ADM', 'ADMIN'].includes(
      String(user?.role || '').toUpperCase(),
   )

   if (carregandoUser) {
      return (
         <main className='w-full min-h-screen flex items-center justify-center p-6'>
            <div className='rounded-2xl border border-white/10 bg-vermelho-600 px-8 py-6 text-center shadow-lg'>
               <div className='w-8 h-8 mx-auto mb-3 rounded-full border-2 border-laranja-500 border-t-transparent animate-spin' />
               <p className='text-sm text-branco/80 font-medium'>
                  Carregando informações do perfil...
               </p>
            </div>
         </main>
      )
   }

   if (erroUser || !user) {
      return (
         <main className='w-full min-h-screen flex items-center justify-center p-6'>
            <div className='max-w-md w-full rounded-[22px] border border-white/10 bg-vermelho-600 p-7 text-center shadow-lg flex flex-col items-center gap-3'>
               <div className='w-12 h-12 rounded-xl bg-red-950 border border-red-400/30 flex items-center justify-center text-red-400'>
                  <IconAlertCircle size={26} />
               </div>
               <h2 className='font-serif italic text-2xl font-bold text-branco'>
                  Acesso indisponível
               </h2>
               <p className='text-sm text-branco/70'>
                  {erroUser || 'Não foi possível carregar seu perfil.'}
               </p>
               <NavLink
                  to='/auth/login'
                  className='mt-2 rounded-xl bg-laranja-500 px-5 py-2.5 text-sm font-bold text-preto-azulado hover:bg-laranja-400 transition-colors'
               >
                  Fazer login
               </NavLink>
            </div>
         </main>
      )
   }

   return (
      <>
         <main className='w-full min-h-screen flex flex-col overflow-y-auto scrollbar-none'>
            <UserHeader
               user={user}
               isAdmin={isAdmin}
               onEditar={() => setEditarAberto(true)}
            />

            <div className='w-full max-w-6xl mx-auto px-5 md:px-7 py-6 flex flex-col gap-8'>
               <ResumoAgendamentos
                  agendamentos={agendamentos}
                  carregando={carregandoAgend}
                  erro={erroAgend}
               />

               {isAdmin && <AdminPanel token={token} />}
            </div>
         </main>

         {editarAberto && (
            <EditarPerfilModal
               user={user}
               token={token}
               onFechar={() => setEditarAberto(false)}
               onSalvo={(atualizado, emailAlterado) => {
                  if (emailAlterado) {
                     localStorage.removeItem('@App:user_token')
                     setAuth(null)
                     navigate('/auth/login', {
                        state: {
                           mensagem: {
                              msg: 'E-mail alterado com sucesso! Faça login novamente com o novo e-mail.',
                              tipo: 'ok',
                           },
                        },
                     })
                     return
                  }
                  setUser(atualizado)
               }}
            />
         )}
      </>
   )
}
