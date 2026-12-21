import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ButtonLink } from '../components/ui.jsx'
import { Icon } from '../components/Icon.jsx'

export default function NotFound() {
  useDocumentTitle('Page not found')

  return (
    <div className="page container page-pad">
      <div className="not-found">
        <p className="eyebrow">404</p>
        <h1>That page is not here.</h1>
        <p className="page-sub">
          The link may be old, or the box may have been packed already. Everything else is one click away.
        </p>
        <div className="not-found-actions">
          <ButtonLink to="/">Back home</ButtonLink>
          <ButtonLink to="/products" variant="ghost">
            Browse the catalogue <Icon name="right" size={15} />
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}
