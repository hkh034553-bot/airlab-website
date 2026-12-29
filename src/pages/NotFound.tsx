import { Link } from 'react-router-dom'
import { Page } from '../components/Page'

export default function NotFound() {
  return (
    <Page title="Page not found" glyph="missing" intro="The address may have changed.">
      <Link className="btn" to="/">Go to the home page</Link>
    </Page>
  )
}
