import { useEffect } from "react"

// janela que abre por cima da tela usada no formulário e nos detalhes do jogo
export default function Modal({ onFechar, children, largo }) {
  // fecha a janela quando aperta Esc
  useEffect(() => {
    const tecla = (e) => e.key === "Escape" && onFechar()
    window.addEventListener("keydown", tecla)
    return () => window.removeEventListener("keydown", tecla)
  }, [onFechar])

  return (
    // fundo escuro: clicar nele fecha a janela
    <div className="fundo" onClick={onFechar}>
      <div className={`modal ${largo ? "largo" : ""}`} onClick={(e) => e.stopPropagation()}>
        <button className="fechar" onClick={onFechar} aria-label="Fechar">×</button>
        {children}
      </div>
    </div>
  )
}
