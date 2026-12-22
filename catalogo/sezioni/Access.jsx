import { LoginPage, RegistrazionePage, ReimpostaPassword, Section } from "../../src/index.js";
import { GestioneUtenti } from "../../src/utenti/index.js";

const actor = {
  id: 1, nome: "Ada", cognome: "Rossi", username: "ada.rossi",
  email: "ada@example.org", ruolo: "admin", is_active: true, altri_portali: [],
};
const readOnly = async () => { throw new Error("Demo in sola lettura"); };
const client = {
  async get(path) {
    if (path.endsWith("/gestore")) return { gestore: actor };
    if (path.startsWith("/api/utenti?")) return [actor, {
      ...actor, id: 2, nome: "Luca", cognome: "Verdi", username: "luca.verdi",
      email: "luca@example.org", ruolo: "manager",
    }];
    return [];
  },
  post: readOnly, put: readOnly, del: readOnly,
};

// Keep credentials in the browser, including on the reset and invitation forms.
function preview(event) {
  event.preventDefault();
  event.stopPropagation();
}

const description = "Anteprima in sola lettura. Usa solo dati di prova.";

export default function Access() {
  return (
    <>
      <div className="space-y-12" onSubmitCapture={preview}>
        <Section id="login" title="LoginPage" description={description}>
          <LoginPage title="Catalogo" onSubmit={readOnly} ricordami altriPortali={false} />
        </Section>
        <Section id="registration" title="RegistrazionePage" description={description}>
          <RegistrazionePage title="Catalogo" base="/demo" token="demo" />
        </Section>
        <Section id="reset" title="ReimpostaPassword" description={description}>
          <ReimpostaPassword title="Catalogo" base="/demo" token="demo" />
        </Section>
      </div>
      <Section id="users" title="GestioneUtenti" description={description}>
        <GestioneUtenti portale="demo" nomePortale="Catalogo" attore={actor} client={client} />
      </Section>
    </>
  );
}
