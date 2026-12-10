import { BrowserRouter } from "react-router-dom";
import { ProvedorDados } from "./context/DadosContext";
import { ProvedorAuth } from "./context/AuthContext";
import { Rotas } from "./routes/Rotas";

export default function App() {
  return (
    <ProvedorDados>
      <ProvedorAuth>
        <BrowserRouter>
          <Rotas />
        </BrowserRouter>
      </ProvedorAuth>
    </ProvedorDados>
  );
}
