import { useEffect } from "react"

export default function Modal({ onFechar, children, largo }) {
  useEffect(() => {
    const tecla = (e) => e.key === "Escape" && onFechar()
    window.addEventListener("keydown", tecla)
    return () => window.removeEventListener("keydown", tecla)
  }, [onFechar])

  return (
    <div className="fundo" onClick={onFechar}>
      <div className={`modal ${largo ? "largo" : ""}`} onClick={(e) => e.stopPropagation()}>
        <button className="fechar" onClick={onFechar} aria-label="Fechar">×</button>
        {children}
      </div>
    </div>
  )
}
