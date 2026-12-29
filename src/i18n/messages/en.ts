// One file per namespace: a page, or a part of the site every page shares. Keep the keys of it/ and en/ identical.

import associazioni from "./en/associazioni.json" with { type: "json" }
import blog from "./en/blog.json" with { type: "json" }
import calendario from "./en/calendario.json" with { type: "json" }
import chiSiamo from "./en/chiSiamo.json" with { type: "json" }
import collabora from "./en/collabora.json" with { type: "json" }
import common from "./en/common.json" with { type: "json" }
import contatti from "./en/contatti.json" with { type: "json" }
import documenti from "./en/documenti.json" with { type: "json" }
import easterEgg from "./en/easterEgg.json" with { type: "json" }
import eventi from "./en/eventi.json" with { type: "json" }
import faq from "./en/faq.json" with { type: "json" }
import footer from "./en/footer.json" with { type: "json" }
import gruppi from "./en/gruppi.json" with { type: "json" }
import guide from "./en/guide.json" with { type: "json" }
import header from "./en/header.json" with { type: "json" }
import home from "./en/home.json" with { type: "json" }
import language from "./en/language.json" with { type: "json" }
import materiali from "./en/materiali.json" with { type: "json" }
import matricole from "./en/matricole.json" with { type: "json" }
import notFound from "./en/notFound.json" with { type: "json" }
import people from "./en/people.json" with { type: "json" }
import privacy from "./en/privacy.json" with { type: "json" }
import progetti from "./en/progetti.json" with { type: "json" }
import rappresentanti from "./en/rappresentanti.json" with { type: "json" }
import ringraziamenti from "./en/ringraziamenti.json" with { type: "json" }
import segnalaProblema from "./en/segnalaProblema.json" with { type: "json" }
import storia from "./en/storia.json" with { type: "json" }
import struttura from "./en/struttura.json" with { type: "json" }
import team from "./en/team.json" with { type: "json" }
import unisciti from "./en/unisciti.json" with { type: "json" }

import type { Messages } from "./types"

const messages: Messages = {
  common,
  header,
  footer,
  notFound,
  people,
  language,
  home,
  chiSiamo,
  storia,
  ringraziamenti,
  struttura,
  team,
  unisciti,
  collabora,
  contatti,
  gruppi,
  easterEgg,
  guide,
  matricole,
  materiali,
  associazioni,
  rappresentanti,
  calendario,
  eventi,
  faq,
  progetti,
  documenti,
  blog,
  privacy,
  segnalaProblema,
}

export default messages
