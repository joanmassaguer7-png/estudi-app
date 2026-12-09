import { CourseBar } from '../components/CourseBar'
import { Guide } from '../components/Guide'
import { GearIcon } from '../components/icons'
import type { CourseData } from '../data/hooks'
import type { Navigate } from '../nav'
import { SKIN } from '../skins'

/** Inici d'un curs (assignatura) que encara no té preguntes: només es pot canviar de curs o importar-ne. */
export function EmptyCourse({ data, name, go }: { data: CourseData; name?: string; go: Navigate }) {
  return (
    <div className="screen home">
      <CourseBar courseId={data.course.id} />
      <header className="home-header">
        <div>
          {name && <p className="greeting">Hola, {name}!</p>}
          <h1 className="course-title">{data.course.title}</h1>
        </div>
        <div className="home-actions">
          <button className="icon-btn" onClick={() => go({ name: 'manage' })} aria-label="Gestionar" title="Gestionar">
            <GearIcon />
          </button>
        </div>
      </header>
      <section className="card empty-course">
        <Guide mood="pensa" size={88} />
        <div>
          <h2>Encara no hi ha preguntes</h2>
          <p className="muted">
            Quan tinguis el paquet de preguntes {SKIN.course.one === 'assignatura' ? 'd’aquesta assignatura' : 'd’aquest curs'}, importa’l a Gestionar i
            tria «{data.course.title}». Tindrà el seu propi Repàs diari, tests i estadístiques.
          </p>
          <button className="primary-btn" onClick={() => go({ name: 'manage' })}>
            Importar preguntes
          </button>
        </div>
      </section>
    </div>
  )
}
