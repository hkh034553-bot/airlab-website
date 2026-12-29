import ApplyForm from '../components/ApplyForm'
import { Page } from '../components/Page'

/** The form as a page of its own, for shared links. Buttons on the site open it as a dialog instead. */
export default function Apply() {
  return (
    <Page title="Application form" glyph="apply">
      <ApplyForm />
    </Page>
  )
}
