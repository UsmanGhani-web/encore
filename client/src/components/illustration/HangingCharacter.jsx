import './hanging-character.css'

/**
 * HangingCharacter — custom animated SVG illustration for the 404 page.
 *
 * A bearded character in a patterned tunic hangs mid-air from a sagging wire,
 * shocked expression, kicking legs. Every body part is an independent editable
 * group so arms, legs, head, face and wire animate separately (see the CSS).
 *
 * All colors resolve to ENCORE design tokens — no hard-coded accents.
 */
export default function HangingCharacter({ className = '' }) {
  return (
    <svg
      viewBox="0 0 640 480"
      role="img"
      aria-labelledby="nf404-title nf404-desc"
      className={`nf404-svg ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="nf404-title">404 — page not found</title>
      <desc id="nf404-desc">
        A surprised bearded character in a patterned tunic hangs from a sagging
        wire between two grey rocks, kicking his legs in the air.
      </desc>

      {/* ── 404 heading ── */}
      <text className="nf404-num" x="320" y="104" textAnchor="middle" fontSize="72">
        404
      </text>

      <g className="nf404-scene">
        {/* ── Ground ── */}
        <ellipse className="nf404-shadow" cx="320" cy="427" rx="54" ry="6" />
        <rect className="nf404-ground" x="40" y="431" width="560" height="3" rx="1.5" />

        {/* ── Left rock cairn ── */}
        <g aria-hidden="true">
          <ellipse className="nf404-rock" cx="110" cy="410" rx="44" ry="21" />
          <ellipse className="nf404-rock-shade" cx="138" cy="414" rx="13" ry="12" />
          <ellipse className="nf404-rock" cx="106" cy="379" rx="33" ry="18" />
          <ellipse className="nf404-rock-shade" cx="126" cy="382" rx="9" ry="9" />
          <ellipse className="nf404-rock" cx="110" cy="351" rx="23" ry="14" />
          <ellipse className="nf404-rock-shade" cx="124" cy="354" rx="6" ry="7" />
          <ellipse className="nf404-rock" cx="108" cy="328" rx="13" ry="10" />
        </g>

        {/* ── Right standing stone ── */}
        <g aria-hidden="true">
          <ellipse className="nf404-rock" cx="524" cy="354" rx="50" ry="78" />
          <ellipse className="nf404-rock-shade" cx="552" cy="368" rx="17" ry="54" />
          <ellipse className="nf404-rock" cx="524" cy="420" rx="56" ry="14" />
        </g>

        {/* ── Bushes (on-palette stone + taupe) ── */}
        <g aria-hidden="true">
          <circle className="nf404-bush-shade" cx="174" cy="426" r="10" />
          <circle className="nf404-bush" cx="162" cy="420" r="11" />
          <circle className="nf404-bush" cx="175" cy="414" r="13" />
          <circle className="nf404-bush" cx="188" cy="421" r="10" />
          <circle className="nf404-bush-shade" cx="458" cy="428" r="9" />
          <circle className="nf404-bush" cx="447" cy="422" r="10" />
          <circle className="nf404-bush" cx="459" cy="416" r="12" />
          <circle className="nf404-bush" cx="471" cy="423" r="9" />
          <circle className="nf404-bush" cx="68" cy="424" r="8" />
          <circle className="nf404-bush" cx="590" cy="423" r="8" />
        </g>

        {/* ── Wire — sway wraps vibration ── */}
        <g className="nf404-wire-sway">
          <g className="nf404-wire-vib">
            <path
              className="nf404-wire"
              d="M20 146 C 150 150, 240 156, 320 157 C 400 156, 490 150, 620 143"
            />
          </g>
        </g>
        {/* ── Character ── */}
        <g className="nf404-swing">
          <g className="nf404-tremor">
            {/* Legs — independent kick groups */}
            <g className="nf404-leg-l">
              <path
                className="nf404-limb"
                d="M304 322 C 296 344, 290 360, 292 380 C 293 390, 292 396, 291 401"
              />
              <ellipse
                className="nf404-skin"
                cx="287"
                cy="404"
                rx="11"
                ry="7"
                transform="rotate(-8 287 404)"
              />
            </g>
            <g className="nf404-leg-r">
              <path
                className="nf404-limb"
                d="M336 322 C 344 342, 352 358, 350 378 C 349 388, 350 394, 351 399"
              />
              <ellipse
                className="nf404-skin"
                cx="355"
                cy="402"
                rx="11"
                ry="7"
                transform="rotate(10 355 402)"
              />
            </g>

            {/* Tunic — warm taupe with animal-print spots */}
            <path
              className="nf404-tunic"
              d="M297 240 C 289 270, 286 300, 288 326 C 306 333, 334 333, 352 326 C 354 300, 351 270, 343 240 C 329 234, 311 234, 297 240 Z"
            />
            <path
              className="nf404-tunic-shade"
              d="M343 244 C 350 272, 353 302, 351 324 C 347 327, 342 329, 337 330 C 345 304, 347 272, 340 247 Z"
            />
            <ellipse className="nf404-tunic-shade" cx="320" cy="239" rx="13" ry="5" />
            <ellipse
              className="nf404-spot-dark"
              cx="304"
              cy="284"
              rx="7"
              ry="5"
              transform="rotate(-18 304 284)"
            />
            <ellipse
              className="nf404-spot-dark"
              cx="331"
              cy="302"
              rx="8"
              ry="5.5"
              transform="rotate(12 331 302)"
            />
            <ellipse className="nf404-spot-dark" cx="311" cy="313" rx="6" ry="4" />
            <ellipse
              className="nf404-spot-light"
              cx="333"
              cy="271"
              rx="6"
              ry="4"
              transform="rotate(20 333 271)"
            />
            <ellipse className="nf404-spot-light" cx="300" cy="301" rx="5" ry="3.5" />

            {/* Arms — raised V-grip, drawn behind the head */}
            <g className="nf404-arm-l">
              <path className="nf404-limb" d="M300 152 C 276 168, 266 200, 296 240" />
              <circle className="nf404-skin" cx="300" cy="148" r="10" />
              <circle className="nf404-skin" cx="306" cy="141" r="5.5" />
            </g>
            <g className="nf404-arm-r">
              <path className="nf404-limb" d="M340 152 C 364 168, 374 200, 344 240" />
              <circle className="nf404-skin" cx="340" cy="148" r="10" />
              <circle className="nf404-skin" cx="334" cy="141" r="5.5" />
            </g>

            {/* Head — quills, face, beard, shocked features */}
            <g className="nf404-head">
              <path className="nf404-hair" d="M302 190 L295 163 L313 181 Z" />
              <path className="nf404-hair" d="M316 184 L318 157 L331 180 Z" />
              <path className="nf404-hair" d="M332 188 L345 165 L343 191 Z" />
              <circle className="nf404-skin" cx="285" cy="220" r="6" />
              <circle className="nf404-skin" cx="355" cy="220" r="6" />
              <circle className="nf404-skin" cx="320" cy="216" r="34" />
              <g className="nf404-brows">
                <rect
                  className="nf404-brow"
                  x="295"
                  y="185"
                  width="18"
                  height="4.5"
                  rx="2.25"
                  transform="rotate(-14 304 187)"
                />
                <rect
                  className="nf404-brow"
                  x="327"
                  y="185"
                  width="18"
                  height="4.5"
                  rx="2.25"
                  transform="rotate(14 336 187)"
                />
              </g>
              <g className="nf404-eye-l">
                <circle className="nf404-eye" cx="306" cy="206" r="9" />
              </g>
              <g className="nf404-eye-r">
                <circle className="nf404-eye" cx="334" cy="206" r="9" />
              </g>
              <g className="nf404-pupils">
                <circle className="nf404-pupil" cx="307" cy="207" r="4.4" />
                <circle className="nf404-pupil" cx="333" cy="207" r="4.4" />
              </g>
              <ellipse
                className="nf404-beard"
                cx="320"
                cy="250"
                rx="33"
                ry="27"
              />
              <circle className="nf404-beard" cx="299" cy="267" r="10" />
              <circle className="nf404-beard" cx="320" cy="274" r="11" />
              <circle className="nf404-beard" cx="341" cy="267" r="10" />
              <ellipse
                className="nf404-beard"
                cx="308"
                cy="229"
                rx="9"
                ry="4"
                transform="rotate(-12 308 229)"
              />
              <ellipse
                className="nf404-beard"
                cx="332"
                cy="229"
                rx="9"
                ry="4"
                transform="rotate(12 332 229)"
              />
              <g className="nf404-gasp">
                <ellipse className="nf404-mouth" cx="320" cy="240" rx="8" ry="10" />
                <ellipse className="nf404-tongue" cx="320" cy="246" rx="5" ry="3" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  )
}
