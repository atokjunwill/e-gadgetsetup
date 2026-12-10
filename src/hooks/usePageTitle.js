import { useEffect } from 'react'

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | E-GadgetSetup` : 'E-GadgetSetup'
  }, [title])
}