// Shared style constants — import in any component that needs them

export const FONT = "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap";

export const BASE_CSS = `
  @import url('${FONT}');
  *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: Poppins, sans-serif; }

  /* ── Header ─────────────────────────────────────── */
  .qs-header {
    position: fixed; top: 0; left: 0; width: 100%; z-index: 1000;
    display: flex; justify-content: space-between; align-items: center;
    padding: 14px 40px;
    background: rgba(0,0,0,0.55); backdrop-filter: blur(12px);
  }
  .qs-logo a {
    color: #fff; font-size: 24px; font-weight: 700; text-decoration: none;
    letter-spacing: -0.5px;
  }
  .qs-logo a:hover { color: rgba(255,255,255,0.75); }

  /* hamburger */
  .qs-hamburger {
    display: none; flex-direction: column; gap: 5px;
    background: none; border: none; cursor: pointer; padding: 4px;
  }
  .qs-hamburger span {
    display: block; width: 24px; height: 2px;
    background: #fff; border-radius: 2px;
    transition: transform 0.3s, opacity 0.3s;
  }

  .qs-nav { display: flex; }
  .qs-nav-links {
    display: flex; gap: 28px; list-style: none; align-items: center;
  }
  .qs-nav-links a {
    color: #fff; text-decoration: none; font-weight: 500; font-size: 15px;
    transition: color 0.2s;
  }
  .qs-nav-links a:hover { color: rgba(255,255,255,0.7); }

  .qs-pill {
    padding: 7px 18px; border-radius: 30px;
    background: linear-gradient(90deg, #7c3aed, #ff006e);
    color: #fff !important; transition: transform 0.25s, box-shadow 0.25s;
    display: inline-block;
  }
  .qs-pill:hover { transform: scale(1.07); box-shadow: 0 5px 15px rgba(0,0,0,0.25); }

  /* ── Footer ─────────────────────────────────────── */
  .qs-footer {
    padding: 32px 24px; background: #000; color: #fff; text-align: center;
    font-family: Poppins, sans-serif;
  }
  .qs-footer h3 { font-size: 1.1rem; margin-bottom: 4px; }
  .qs-footer p  { font-size: 13px; color: rgba(255,255,255,0.7); margin-bottom: 8px; }
  .qs-footer-links { display: flex; justify-content: center; gap: 20px; margin-bottom: 10px; }
  .qs-footer-links a { color: #fff; text-decoration: none; font-size: 14px; font-family: Poppins, sans-serif; }
  .qs-footer-links a:hover { color: rgba(255,255,255,0.65); }
  .qs-copyright { font-size: 12px; color: rgba(255,255,255,0.45); margin: 0 !important; }

  /* ── Gradient page background ───────────────────── */
  .qs-bg {
    min-height: 100vh; display: flex; flex-direction: column;
    background: linear-gradient(135deg, #7c3aed, #ff006e);
  }
  .qs-center {
    flex: 1; display: flex; justify-content: center; align-items: center;
    padding: 100px 20px 40px;
  }

  /* ── Dark card ──────────────────────────────────── */
  .qs-card {
    background: linear-gradient(135deg, #0f2027, #203a43, #2c5364);
    border-radius: 20px; padding: 40px;
    width: 100%; max-width: 440px;
    box-shadow: 0 15px 40px rgba(0,0,0,0.25);
    color: #fff;
  }
  .qs-card-wide { max-width: 860px; }
  .qs-card-md   { max-width: 520px; }

  /* ── Form elements ──────────────────────────────── */
  .qs-title {
    text-align: center; font-size: 1.85rem; font-weight: 700;
    margin-bottom: 24px; color: #fff;
  }
  .qs-form  { display: flex; flex-direction: column; gap: 14px; }
  .qs-field { display: flex; flex-direction: column; }
  .qs-field label {
    font-size: 13px; font-weight: 600; color: #fff; margin-bottom: 5px;
    text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
  }
  .qs-field input {
    padding: 12px 14px; border-radius: 12px; border: none;
    font-size: 14px; outline: none;
    background: rgba(255,255,255,0.22); color: #fff; font-weight: 500;
    box-shadow: inset 0 2px 5px rgba(0,0,0,0.2);
    font-family: Poppins, sans-serif;
  }
  .qs-field input::placeholder { color: rgba(255,255,255,0.6); }
  .qs-field input:focus { background: rgba(255,255,255,0.3); }

  .qs-btn {
    margin-top: 10px; padding: 13px; border: none; border-radius: 12px;
    font-size: 15px; font-weight: 700; cursor: pointer; font-family: Poppins, sans-serif;
    background: linear-gradient(135deg, #0f2027, #203a43, #2c5364);
    color: #fff; transition: all 0.3s;
  }
  .qs-btn:hover:not(:disabled) { transform: scale(1.04); background: linear-gradient(135deg,#7c3aed,#ff006e); }
  .qs-btn:disabled { opacity: 0.6; cursor: not-allowed; }

  .qs-err  { color: #ff6b6b; font-size: 13px; margin-top: 4px; }
  .qs-sub-text {
    text-align: center; margin-top: 18px; font-size: 14px; color: #fff;
  }
  .qs-sub-text a { color: #b79eff; font-weight: 700; text-decoration: none; }
  .qs-sub-text a:hover { color: #ff006e; }

  /* ── Demo banner ────────────────────────────────── */
  .qs-demo-box {
    margin-top: 16px; padding: 12px 16px;
    background: rgba(255,255,255,0.12); border-radius: 12px;
    border: 1px dashed rgba(255,255,255,0.3);
    font-size: 13px; color: #fff; word-break: break-all; text-align: center;
  }
  .qs-demo-box strong { display: block; margin-bottom: 4px; color: #ffd97d; }

  /* ── Responsive ─────────────────────────────────── */
  @media (max-width: 640px) {
    .qs-header { padding: 12px 20px; }
    .qs-hamburger { display: flex; }
    .qs-nav {
      position: fixed; top: 0; right: 0; height: 100vh; width: 240px;
      background: rgba(10,10,20,0.97); flex-direction: column;
      justify-content: center; align-items: flex-start;
      padding: 40px 28px; gap: 0;
      transform: translateX(110%); transition: transform 0.3s ease;
      z-index: 999;
    }
    .qs-nav.open { transform: translateX(0); }
    .qs-nav-links { flex-direction: column; align-items: flex-start; gap: 22px; }
    .qs-nav-links a { font-size: 17px; }
    .qs-card { padding: 28px 22px; border-radius: 16px; }
    .qs-title { font-size: 1.5rem; }
  }
  @media (max-width: 400px) {
    .qs-card { padding: 22px 16px; }
  }
`;
