import River from "@/components/River";
import PaperCap from "@/components/PaperCap";
import { site, donateLink } from "@/content/site";

const shareKit = [
  { file: "ig-post-logo-1080.png", label: "Instagram Post · Logo", size: "1080 × 1080" },
  { file: "ig-post-values-1080x1350.png", label: "Instagram Post · Values", size: "1080 × 1350" },
  { file: "ig-post-donor-circles-1080x1350.png", label: "Instagram Post · Donor Circles", size: "1080 × 1350" },
  { file: "ig-story-donate-1080x1920.png", label: "Instagram Story · Donate", size: "1080 × 1920" },
  { file: "fb-cover-1640x624.png", label: "Facebook Cover", size: "1640 × 624" },
  { file: "x-header-1500x500.png", label: "X / LinkedIn Header", size: "1500 × 500" },
  { file: "profile-avatar-1080.png", label: "Profile Photo", size: "1080 × 1080" },
  { file: "zoom-background-1920x1080.png", label: "Video Call Background", size: "1920 × 1080" },
];

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export default function Home() {
  const valuesLine = site.values.join("  ·  ");

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      <header className="site-header">
        <div className="wrap header-inner">
          <a href="#top" className="header-logo" aria-label={`${site.name} — home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-primary-color.svg" alt={site.name} width={168} height={68} />
          </a>
          <nav aria-label="Main">
            <ul className="nav">
              <li><a href="#values">Values</a></li>
              <li><a href="#about">Meet Ross</a></li>
              <li><a href="#share">Spread the Word</a></li>
              <li>
                <a className="btn btn-sun btn-sm" href={site.donateUrl} target="_blank" rel="noopener">
                  Donate
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main id="main">
        {/* HERO */}
        <section id="top" className="hero" aria-labelledby="hero-title">
          <PaperCap />
          <div className="wrap hero-inner">
            <h1 id="hero-title" className="hero-logo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-sign-lockup-white.svg" alt={site.name} width={1065} height={430} />
            </h1>
            <p className="hero-lead">{site.hero.lead}</p>
            <div className="hero-cta">
              <a className="btn btn-sun" href={site.donateUrl} target="_blank" rel="noopener">
                Chip In Today
              </a>
              <a className="btn btn-ghost" href="#values">
                What Ross Stands For
              </a>
            </div>
          </div>
          <River />
          <div className="values-band">
            <p className="caps">{valuesLine}</p>
          </div>
        </section>

        {/* VALUES */}
        <section id="values" className="section paper" aria-labelledby="values-title">
          <div className="wrap">
            <p className="eyebrow">Our Values</p>
            <h2 id="values-title">Three promises to Munroe Falls</h2>
            <ol className="values-grid">
              {site.values.map((v, i) => (
                <li key={v} className="value-card">
                  <span className="value-num" aria-hidden="true">0{i + 1}</span>
                  <h3>{v}</h3>
                  <p>{site.valueDetails[v]}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="section white" aria-labelledby="about-title">
          <div className="wrap about">
            <div>
              <p className="eyebrow">For Mayor · {site.city}</p>
              <h2 id="about-title">{site.about.heading}</h2>
            </div>
            <div className="about-body">
              {site.about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <a className="btn btn-navy" href="#donate">Support the Campaign</a>
            </div>
          </div>
        </section>

        {/* DONATE */}
        <section id="donate" className="section navy" aria-labelledby="donate-title">
          <div className="wrap">
            <p className="eyebrow eyebrow-light">Donate</p>
            <h2 id="donate-title">Join a donor circle</h2>
            <p className="section-lead">
              Every gift goes straight to yard signs, door hangers and getting the word out across town.
              Pick a circle or give any amount.
            </p>
            <ul className="circles">
              {site.donorCircles.map((c) => (
                <li key={c.amount} className={`circle${c.note ? " circle-max" : ""}`}>
                  {c.note && <span className="badge">{c.note}</span>}
                  <span className="circle-amount">{usd(c.amount)}</span>
                  <span className="circle-name">{c.name}</span>
                  <a
                    className="btn btn-sun btn-block"
                    href={donateLink(c.amount)}
                    target="_blank"
                    rel="noopener"
                    aria-label={`Give ${usd(c.amount)} — join the ${c.name}`}
                  >
                    Give {usd(c.amount)}
                  </a>
                </li>
              ))}
            </ul>
            <div className="donate-more">
              <div className="qr-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/actblue-donate-qr.svg" alt="QR code linking to the ActBlue donation page" width={132} height={132} />
                <p>Scan to donate on your phone</p>
              </div>
              <div>
                <p className="donate-any">Want to give a different amount?</p>
                <a className="btn btn-outline-light" href={site.donateUrl} target="_blank" rel="noopener">
                  Give Any Amount on ActBlue
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SHARE KIT */}
        <section id="share" className="section paper" aria-labelledby="share-title">
          <div className="wrap">
            <p className="eyebrow">Spread the Word</p>
            <h2 id="share-title">Share the campaign</h2>
            <p className="section-lead section-lead-dark">
              Download ready-made graphics for your feed, profile or next video call. Tap any image to save it.
            </p>
            <ul className="share-grid">
              {shareKit.map((s) => (
                <li key={s.file}>
                  <a className="share-card" href={`/share/${s.file}`} download>
                    <span className="share-thumb">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/share/${s.file}`} alt="" loading="lazy" />
                    </span>
                    <span className="share-label">{s.label}</span>
                    <span className="share-size">{s.size} · Download</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <River above="#F8F6F1" />
        <div className="footer-body">
          <div className="wrap footer-inner">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="footer-logo" src="/brand/logo-primary-reverse.svg" alt={site.name} width={220} height={90} />
            <div className="footer-links">
              <a className="btn btn-sun" href={site.donateUrl} target="_blank" rel="noopener">Donate</a>
              <p className="caps footer-values">{valuesLine}</p>
            </div>
          </div>
          <div className="wrap">
            <p className="disclaimer">{site.disclaimer}</p>
          </div>
        </div>
      </footer>
    </>
  );
}
