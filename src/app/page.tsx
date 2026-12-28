export default function Home() {
  return (
    <div className="page">
      <header className="header">
        <div className="brand">Lorem Ipsum</div>
        <nav className="nav">
          <a href="#home">Lorem</a>
          <a href="#home">Ipsum</a>
          <a href="#home">Dolor</a>
        </nav>
      </header>

      <main id="home" className="main">
        <section className="hero">
          <h1>Lorem ipsum dolor sit amet</h1>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip ex ea commodo consequat.
          </p>
          <p>
            Duis aute irure dolor in reprehenderit in voluptate velit esse
            cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat
            cupidatat non proident, sunt in culpa qui officia deserunt mollit
            anim id est laborum.
          </p>
        </section>
      </main>

      <footer className="footer">
        <p>© 2026 Lorem Ipsum. Dolor sit amet, consectetur adipiscing elit.</p>
      </footer>
    </div>
  );
}
