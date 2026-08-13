import { useRegisterSW } from 'virtual:pwa-register/react'

function PwaUpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!offlineReady && !needRefresh) return null

  const dismiss = () => {
    setOfflineReady(false)
    setNeedRefresh(false)
  }

  return (
    <aside className="pwa-toast" role="status" aria-live="polite">
      <div>
        <strong>{needRefresh ? 'New version available' : 'Ready to work offline'}</strong>
        <p>
          {needRefresh
            ? 'Reload when you are ready to use the latest version.'
            : 'The app shell is saved on this device.'}
        </p>
      </div>
      <div className="pwa-toast-actions">
        {needRefresh && (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => updateServiceWorker(true)}
          >
            Reload
          </button>
        )}
        <button className="btn btn-light btn-sm" onClick={dismiss}>
          {needRefresh ? 'Later' : 'Got it'}
        </button>
      </div>
    </aside>
  )
}

export default PwaUpdatePrompt
