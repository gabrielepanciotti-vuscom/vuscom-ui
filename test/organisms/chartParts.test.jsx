import { fireEvent, render, screen } from "@testing-library/react";
import Campione from "../../src/atoms/Campione.jsx";
import { SuggerimentoDato } from "../../src/molecules/SuggerimentoDato.jsx";
import TabellaGrafico from "../../src/molecules/TabellaGrafico.jsx";
import BarraInline from "../../src/organisms/BarraInline.jsx";

it("keeps the commodity marker decorative", () => {
  const {container} = render(<Campione tono="gas" />);
  expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  expect(container.firstChild).toHaveClass("bg-gas");
});

it("shows the label and formatted amount in a tooltip", () => {
  render(<SuggerimentoDato x={10} y={20} righe={["Consumo", ["Gas", "15 Smc"]]} />);
  expect(screen.getByText("Gas")).toBeVisible();
  expect(screen.getByText("15 Smc")).toBeVisible();
});

it("exposes the chart values as a table", () => {
  render(<TabellaGrafico titolo="Consumi" intestazioneRiga="Mese" colonne={["Gas"]}
    righe={[{label:"Marzo", celle:["15 Smc"]}]} />);
  fireEvent.click(screen.getByText("Mostra la tabella"));
  expect(screen.getByText("15 Smc")).toBeVisible();
});

it("caps the decorative width without clipping the value", () => {
  const {container} = render(<BarraInline value={120} max={100}>120</BarraInline>);
  expect(container.querySelector("[data-barra] > div")).toHaveStyle({width:"100%"});
  expect(screen.getByText("120")).toBeVisible();
});
