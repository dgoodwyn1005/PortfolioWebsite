import styles from "@/styles/worlds.module.css"

// Inline, server-rendered paths keep the decorative image out of the request waterfall.
export function HomeOrbit() {
  return (
    <svg className={styles.homeOrbit} aria-hidden="true" focusable="false" viewBox="-300 -300 600 600" fill="none">
      <defs>
        <radialGradient id="dg-depth" cx=".28" cy=".18" r=".88">
          <stop stopColor="#b1f2ff"/>
          <stop offset=".21" stopColor="#78aeff"/>
          <stop offset=".48" stopColor="#534bc3"/>
          <stop offset=".76" stopColor="#201747"/>
          <stop offset=".94" stopColor="#0f1229"/>
          <stop offset="1" stopColor="#8b7cfc"/>
        </radialGradient>
        <linearGradient id="dg-thread" x1="0" x2="1" y2=".85">
          <stop stopColor="#fff"/>
          <stop offset=".35" stopColor="#7cdfff"/>
          <stop offset=".61" stopColor="#a2a2ff" stopOpacity=".15"/>
          <stop offset="1" stopColor="#ffbef4"/>
        </linearGradient>
        <linearGradient id="dg-rim">
          <stop stopColor="#77ddff"/>
          <stop offset=".6" stopColor="#c4baff" stopOpacity=".2"/>
          <stop offset="1" stopColor="#ffb6f4"/>
        </linearGradient>
        <path id="dg-loop" d="M-170 0C-170 -92 -34 -152 63 -92S170 57 102 114C19 183 -170 92 -170 0Z" stroke="url(#dg-thread)"/>
        <g id="dg-bundle">
          <use href="#dg-loop"/>
          <use className="hidden md:inline" href="#dg-loop" transform="rotate(6)"/>
          <use href="#dg-loop" transform="rotate(12)"/>
          <use className="hidden md:inline" href="#dg-loop" transform="rotate(18)"/>
          <use href="#dg-loop" transform="rotate(24)"/>
        </g>
        <g id="dg-arc">
          <use href="#dg-bundle"/>
          <use href="#dg-bundle" transform="rotate(30)"/>
        </g>
        <g id="dg-meridian">
          <use href="#dg-arc"/>
          <use href="#dg-arc" transform="rotate(60)"/>
          <use href="#dg-arc" transform="rotate(120)"/>
        </g>
      </defs>
      <g stroke="url(#dg-rim)" strokeWidth=".8">
        <circle r="213" opacity=".45"/>
        <circle r="241" opacity=".6" strokeDasharray="1 7"/>
        <ellipse rx="290" ry="88" transform="rotate(-26)" opacity=".55"/>
        <ellipse rx="267" ry="120" transform="rotate(36)" opacity=".32"/>
      </g>
      <circle r="170" fill="url(#dg-depth)" stroke="url(#dg-rim)" strokeWidth="2"/>
      <g strokeWidth="1.25" opacity=".84">
        <use href="#dg-meridian"/>
        <use href="#dg-meridian" transform="rotate(180)"/>
      </g>
      <path d="M-290 0A290 88 0 0 0 290 0" stroke="url(#dg-rim)" transform="rotate(-26)" strokeWidth="1.4"/>
      <g fill="#91dbff">
        <circle cx="-213" r="4"/><circle cx="-174" cy="-167" r="2.5"/><circle cx="90" cy="-193" r="3"/>
      </g>
      <g fill="#d7b7ff">
        <circle cx="183" cy="109" r="5"/><circle cx="-60" cy="233" r="2.5"/><circle cx="235" cy="-53" r="3"/>
      </g>
    </svg>
  )
}
