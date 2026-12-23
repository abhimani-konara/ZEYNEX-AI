import Home from "./home";
import Vertical from "./vertical";
import type { Section } from "./routes";
export default function Screen({ section }: { section: Section }) {
  const portraits = ["/team/abhimani.webp","/team/anuhas.webp"];
  if(section==="services") return <Vertical portraits={portraits}/>;
  return <Home section={section} portraits={portraits} />;
}
