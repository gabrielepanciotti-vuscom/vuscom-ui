import { Avviso } from "../molecules/AlertStack.jsx";

/**
 * @deprecated Use `AlertStack` for page messages. Kept with the same API so
 * portals get the pastel stack look without code changes.
 */
export default function Alert(props) {
  return <Avviso {...props} />;
}
