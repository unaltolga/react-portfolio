import { useList } from '../hooks/useList.js';
import LoadStatus from '../components/LoadStatus.jsx';
import { formatMonthYear } from '../utils/dates.js';
import { webpSrcSet } from '../utils/images.js';

// Width of one card image on the page, so the browser picks the right WebP size.
const imageSizes = '(max-width: 600px) 100vw, (max-width: 900px) 50vw, 380px';

// Grey placeholder cards with about the size of the real ones. They hold the space
// while the projects load, so the page does not jump when the cards arrive.
function PlaceholderCards() {
  return (
    <>
      <p className="visually-hidden" role="status">
        Loading projects...
      </p>
      <div className="grid" aria-hidden="true">
        {[0, 1, 2].map((n) => (
          <div key={n} className="card media-card">
            <div className="skeleton skeleton-image" />
            <div className="card-body">
              <div className="skeleton skeleton-line short" />
              <div className="skeleton skeleton-line title" />
              <div className="skeleton-text">
                <div className="skeleton skeleton-line" />
                <div className="skeleton skeleton-line" />
                <div className="skeleton skeleton-line short" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function Projects() {
  // The projects come from the database through the backend API.
  const { status, items: projects, error, reload } = useList('projects');

  return (
    <div className="page">
      <section className="section">
        <p className="eyebrow">Projects</p>
        <h1>Selected work</h1>
        <p className="lead">
          Projects from the last two years, with a short description and the completion date.
        </p>

        {status === 'loading' && <PlaceholderCards />}
        {status === 'error' && (
          <LoadStatus status={status} error={error} onRetry={reload} what="projects" />
        )}

        {status === 'ready' && projects.length === 0 && (
          <p className="status-note">No projects have been added yet.</p>
        )}

        {status === 'ready' && projects.length > 0 && (
          <div className="grid">
            {projects.map((project, index) => (
              <article key={project.id} className="card media-card">
                {project.image && (
                  // WebP copies when they exist, the stored image otherwise. The first
                  // image is the largest thing on screen, so it loads first; the others
                  // wait until they are close to the screen.
                  <picture>
                    {webpSrcSet(project.image) && (
                      <source
                        type="image/webp"
                        srcSet={webpSrcSet(project.image)}
                        sizes={imageSizes}
                      />
                    )}
                    <img
                      src={project.image}
                      alt={project.title}
                      width="1200"
                      height="800"
                      loading={index === 0 ? 'eager' : 'lazy'}
                      fetchpriority={index === 0 ? 'high' : undefined}
                      decoding="async"
                    />
                  </picture>
                )}

                <div className="card-body">
                  {project.completion && (
                    <p className="meta">Completed: {formatMonthYear(project.completion)}</p>
                  )}
                  <h2>{project.title}</h2>
                  <p>{project.description}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Projects;
