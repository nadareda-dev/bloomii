import { Link } from 'react-router-dom'
import { asset } from '../utils/assets.js'

export function AuthShell({ children }) {
  return (
    <div className="auth">
      <aside className="auth-art">
        <img src={asset('hero.jpg')} alt="" />
        <div className="auth-art-text">
          <Link to="/" className="brand brand-light">
            <span className="brand-word">Bloomii</span>
          </Link>
          <h2>Gift boxes, made personal.</h2>
          <p>Pick a ready box or build one from the catalogue. Add a message, choose the wrap, and send it.</p>
        </div>
      </aside>
      <section className="auth-panel">{children}</section>
    </div>
  )
}
