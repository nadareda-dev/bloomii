import { useEffect } from 'react'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} - Bloomii` : 'Bloomii - gift boxes'
  }, [title])
}
