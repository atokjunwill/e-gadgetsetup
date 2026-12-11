import { Link, useParams } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle'

const topics = {
  shipping: {
    title: 'Shipping info',
    body: [
      'We deliver nationwide. Metro Manila orders usually arrive in 2–3 days, and provincial orders in 4–7 days.',
      'Shipping is free on all orders in this demo store.',
    ],
  },
  returns: {
    title: 'Returns',
    body: [
      'Items can be returned within 7 days of delivery if they are unused and in their original packaging.',
      'Items with a manufacturer defect are covered by the official warranty.',
    ],
  },
  contact: {
    title: 'Contact us',
    body: [
      'Email: support@egadgetsetup.example',
      'Hours: Monday to Saturday, 9:00 AM to 6:00 PM.',
      'This is a demo store, so these details are placeholders.',
    ],
  },
}

export default function Help() {
  const { topic } = useParams()
  const page = topics[topic]
  usePageTitle(page?.title)

  if (!page) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center">
        <p className="text-muted">Help topic not found.</p>
        <Link to="/" className="mt-4 inline-block font-semibold underline">
          Go home
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-sm">
      <h1 className="font-heading text-3xl font-bold">
        {page.title}
      </h1>
      <div className="mt-4 space-y-3 text-muted">
        {page.body.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  )
}