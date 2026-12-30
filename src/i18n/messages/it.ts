// One file per namespace: a page, or a part of the site every page shares. Keep the keys of it/ and en/ identical.

import associazioni from "./it/associazioni.json" with { type: "json" }
import blog from "./it/blog.json" with { type: "json" }
import calendario from "./it/calendario.json" with { type: "json" }
import chiSiamo from "./it/chiSiamo.json" with { type: "json" }
import collabora from "./it/collabora.json" with { type: "json" }
import common from "./it/common.json" with { type: "json" }
import contatti from "./it/contatti.json" with { type: "json" }
import documenti from "./it/documenti.json" with { type: "json" }
import easterEgg from "./it/easterEgg.json" with { type: "json" }
import eventi from "./it/eventi.json" with { type: "json" }
import faq from "./it/faq.json" with { type: "json" }
import footer from "./it/footer.json" with { type: "json" }
import gruppi from "./it/gruppi.json" with { type: "json" }
import guide from "./it/guide.json" with { type: "json" }
import header from "./it/header.json" with { type: "json" }
import home from "./it/home.json" with { type: "json" }
import language from "./it/language.json" with { type: "json" }
import materiali from "./it/materiali.json" with { type: "json" }
import matricole from "./it/matricole.json" with { type: "json" }
import notFound from "./it/notFound.json" with { type: "json" }
import people from "./it/people.json" with { type: "json" }
import privacy from "./it/privacy.json" with { type: "json" }
import progetti from "./it/progetti.json" with { type: "json" }
import rappresentanti from "./it/rappresentanti.json" with { type: "json" }
import ringraziamenti from "./it/ringraziamenti.json" with { type: "json" }
import segnalaProblema from "./it/segnalaProblema.json" with { type: "json" }
import storia from "./it/storia.json" with { type: "json" }
import struttura from "./it/struttura.json" with { type: "json" }
import team from "./it/team.json" with { type: "json" }
import unisciti from "./it/unisciti.json" with { type: "json" }

const messages = {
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
