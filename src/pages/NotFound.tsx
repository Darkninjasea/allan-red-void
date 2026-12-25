import { MLink } from '@/app/morph'
import { Decode } from '@/console/Pane'
import { colours, useStage } from '@/console/stage'

export default function NotFound() {
  useStage('dust', colours.red)
  return <main id="main" className="wrap page"><section className="page-top"><Decode text="Page not found" /><p className="lead">The address may be mistyped, or the page may have moved.</p><div className="row"><MLink className="button" to="/">Go to the home page</MLink><MLink className="link" to="/work">See my work</MLink></div></section></main>
}
