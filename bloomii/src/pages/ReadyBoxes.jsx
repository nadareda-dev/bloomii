import { api } from '../api'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { BoxCard } from '../components/cards.jsx'
import { CardSkeletonGrid, EmptyState, ErrorState, PageHeader } from '../components/ui.jsx'

export default function ReadyBoxes() {
  useDocumentTitle('Ready boxes')
  const { data, loading, error, retry } = useApi((options) => api.boxes.list(options), [])

  return (
    <div className="page container page-pad">
      <PageHeader
        eyebrow="Ready boxes"
        title="Boxes, already filled"
        sub="Every box is built from products in the live catalogue, so the contents and the price always match."
      />

      {loading && <CardSkeletonGrid count={6} kind="boxes" />}
      {error && <ErrorState error={error} onRetry={retry} />}

      {data && data.items.length === 0 && (
        <EmptyState
          icon="box"
          title="No ready boxes right now"
          text="The catalogue did not return enough products to fill a box. Try the catalogue instead."
        />
      )}

      {data && data.items.length > 0 && (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3 stagger">
          {data.items.map((box) => (
            <div className="col" key={box.id}>
              <BoxCard box={box} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
