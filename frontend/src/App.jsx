import { useState } from 'react'
import useSWR from 'swr'
import { PlasmicComponent, PlasmicRootProvider } from '@plasmicapp/loader-react'
import { PLASMIC } from './plasmic-init'
import { api, clearTokens, getRefreshToken, setTokens } from './lib/api'
import Dashboard from './components/Dashboard'

const inputValue = (value) => (typeof value === 'string' ? value : value.target.value)

function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [currentPage, setCurrentPage] = useState('login')
  const [notice, setNotice] = useState(null)
  const [sessionKey, setSessionKey] = useState(() => (getRefreshToken() ? 'me' : null))

  const { data: profile, isLoading, mutate } = useSWR(sessionKey, () => api.me(), {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
    onError: () => {
      clearTokens()
      setSessionKey(null)
    },
  })

  async function handleLogin() {
    setNotice(null)
    try {
      setTokens(await api.login(email, password))
      const me = await api.me()
      setSessionKey('me')
      mutate(me, { revalidate: false })
      setPassword('')
    } catch (error) {
      const message =
        error.status === 403
          ? 'Подтвердите email — ссылка отправлена на вашу почту'
          : error.status === 401
            ? 'Неверный email или пароль'
            : 'Не удалось подключиться к серверу'
      setNotice({ type: 'error', message })
    }
  }

  async function handleRegister() {
    setNotice(null)
    try {
      await api.register(fullName, email, password)
      setCurrentPage('login')
      setPassword('')
      setNotice({ type: 'ok', message: 'Регистрация прошла успешно! Подтвердите email и войдите.' })
    } catch (error) {
      setNotice({
        type: 'error',
        message: error.status === 409 ? 'Этот email уже зарегистрирован' : `Ошибка регистрации: ${error.message}`,
      })
    }
  }

  async function handleLogout() {
    const refreshToken = getRefreshToken()
    try {
      if (refreshToken) await api.logout(refreshToken)
    } catch {
      // Session may already be revoked server-side; clear locally regardless
    }
    clearTokens()
    setSessionKey(null)
    setEmail('')
  }

  if (sessionKey && isLoading) {
    return (
      <div className="app-dark grid min-h-screen place-items-center bg-bg text-muted font-sans">
        <div className="flex items-center gap-3 text-sm">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" />
          Загружаем ваш кабинет…
        </div>
      </div>
    )
  }

  if (sessionKey && profile) {
    return <Dashboard profile={profile} onLogout={handleLogout} />
  }

  return (
    <PlasmicRootProvider loader={PLASMIC}>
      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-xl px-4 py-3 text-sm font-medium shadow-lg font-sans ${
            notice.type === 'error' ? 'bg-danger text-white' : 'bg-ok text-bg'
          }`}
        >
          {notice.message}
        </div>
      )}
      {currentPage === 'login' ? (
        <PlasmicComponent
          component="Login"
          componentProps={{
            email: { props: { value: email, onChange: (v) => setEmail(inputValue(v)) } },
            password: { props: { value: password, onChange: (v) => setPassword(inputValue(v)) } },
            button: { props: { onClick: handleLogin } },
            createAccountButton: { props: { onClick: () => setCurrentPage('register') } },
          }}
        />
      ) : (
        <PlasmicComponent
          component="Register"
          componentProps={{
            fullName: { props: { value: fullName, onChange: (v) => setFullName(inputValue(v)) } },
            email: { props: { value: email, onChange: (v) => setEmail(inputValue(v)) } },
            password: { props: { value: password, onChange: (v) => setPassword(inputValue(v)) } },
            registerbutton: { props: { onClick: handleRegister } },
            haveaccount: { props: { onClick: () => setCurrentPage('login') } },
          }}
        />
      )}
    </PlasmicRootProvider>
  )
}

export default App
