import { getStatus, type TrackerItem } from '../domain/tracker'
import PwaControls from '../pwa/PwaControls'

interface DashboardHeaderProps {
  items: TrackerItem[]
  onCreate: () => void
}

function DashboardHeader({ items, onCreate }: DashboardHeaderProps) {
  const completed = items.filter((item) => getStatus(item) === 'completed').length
  const inProgress = items.filter(
    (item) => getStatus(item) === 'in-progress',
  ).length

  return (
    <header className="hero-section">
      <div className="container hero-content">
        <div className="brand-toolbar">
          <div className="brand-row">
            <span className="brand-mark" aria-hidden="true">&#10003;</span>
            <span className="brand-name">Do &amp; Enjoy</span>
          </div>
          <PwaControls />
        </div>

        <div className="row align-items-end g-4">
          <div className="col-lg-8">
            <p className="eyebrow mb-2">YOUR DAY, YOUR WAY</p>
            <h1 className="display-5 fw-bold mb-3">
              Make progress. Save room for fun.
            </h1>
            <p className="hero-copy mb-0">
              Turn plans into small steps, celebrate every check, and keep the
              enjoyable things visible too.
            </p>
          </div>
          <div className="col-lg-4 d-lg-flex justify-content-lg-end">
            <button className="btn btn-light btn-lg create-button" onClick={onCreate}>
              <span aria-hidden="true">+</span> Add something
            </button>
          </div>
        </div>

        <div className="summary-row" aria-label="Item summary">
          <div><strong>{items.length}</strong><span>Total</span></div>
          <div><strong>{inProgress}</strong><span>In progress</span></div>
          <div><strong>{completed}</strong><span>Completed</span></div>
        </div>
      </div>
    </header>
  )
}

export default DashboardHeader
