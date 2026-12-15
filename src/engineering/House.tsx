import { useId } from 'react';

// An illustrative axonometric view, independent of the editable floor plan.
export function House() {
  const id = useId();
  const line = '#784731';
  return (
    <svg
      className="eng-house"
      aria-hidden="true"
      viewBox="0 0 620 304"
      fill="none"
      stroke={line}
      strokeLinejoin="round"
    >
      <defs>
        <pattern id={id} width="21" height="10" patternUnits="userSpaceOnUse">
          <rect width="21" height="10" fill="#e7a57a" stroke="none" />
          <path d="M0 0H21M0 5H21M4 0V5M14 5V10" strokeWidth=".65" />
        </pattern>
        <g id={id + 'plant'} stroke="#556349" strokeWidth=".9" fill="#a4aa7d">
          <path d="M0 0q-7-21-28-25Q-21-8 0 0Q-2-22-14-46Q-18-17 0 0Q15-16 12-52Q-1-40 0 0Q15-10 26-29Q4-24 0 0" />
        </g>
      </defs>
      <g strokeWidth=".7" opacity=".55" strokeDasharray="4 4">
        <path d="M4 180 292 278 615 163M18 221 347 100 609 187M78 32v196M310 90v212M543 14v205M58 86 323 6 587 79 318 162Z" />
      </g>
      <path fill="#ddd6b1" stroke="#a09e77" d="M25 182 293 280 593 173 331 87Z" />
      <path fill="#c5b494" d="M83 177v13l228 81 219-78v-13" />
      <path fill="#eae0c7" d="M83 177l228 79 219-76-224-80Z" />
      <path fill="#ead0ae" d="m257 242 58 20 102-36 17 5-119 43-75-26Z" />
      <path fill="#dec39e" d="m240 248 75 26 119-43v6l-119 43-75-26Z" />
      <g transform="matrix(1 .35 0 1 102 91)" strokeWidth="1.1">
        <path fill={`url(#${id})`} d="M0 0h209v82H0z" />
        <rect x="33" y="12" width="41" height="53" fill="#764934" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M${36 + 6.3 * i} 15v47`} stroke="#eab287" strokeWidth="3.9" strokeDasharray="4 2" />
        ))}
        <path fill="#5b6a62" d="M91 12h97v70H91z" />
        {[93, 117, 141, 165, 187].map((x) => (
          <path key={x} strokeWidth="3" stroke="#e5b586" d={`M${x} 13v68`} />
        ))}
        <path d="m106 25-9 17m12-8-7 13m57-20-10 17" stroke="#d5decc" opacity=".68" />
      </g>
      <g transform="matrix(1 -.35 0 1 311 164)" strokeWidth="1.1">
        <rect width="180" height="82" fill={`url(#${id})`} />
        <rect width="180" height="82" fill="#5c3629" opacity=".22" />
        <rect x="17" y="11" width="132" height="71" fill="#49564c" />
        {[18, 51, 83, 115, 148].map((x) => (
          <path key={x} d={`M${x} 11v71`} stroke="#d2a575" strokeWidth="3" />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${88 + 7 * i} 12v69`} stroke="#d69a64" strokeWidth="4" />
        ))}
      </g>
      <g strokeWidth="1.25">
        <path fill="#b77d51" d="M65 75v13l245 89 227-81V83L308 157Z" />
        <path fill="#e8bc91" d="m65 75 224-61 248 69-227 81Z" />
        {Array.from({ length: 23 }, (_, i) => (
          <path
            key={i}
            d={`M${74 + 10 * i} ${78 + 3.58 * i}l${225 + 0.1 * i} ${-61 - i * 0.85}`}
            strokeWidth=".75"
          />
        ))}
        <path d="M65 75 310 164 537 83M310 164v13" />
        <path d="M309 177v77M503 108v77M76 93v84" strokeWidth="5" stroke="#915839" />
      </g>
      <g stroke="#68714f" fill="#939b71">
        <path d="M539 205q-6-89 14-166-14 87-9 166Z" fill="#bd9263" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((n) => (
          <path
            key={n}
            transform={`translate(553 44) scale(1 .6) rotate(${n})`}
            d="M0 0Q47-29 67 12L43 1l2 7-18-8 2 5Z"
          />
        ))}
      </g>
      {[
        [88, 207, 1],
        [116, 214, 0.65],
        [154, 226, 0.8],
        [497, 210, 0.63],
        [528, 200, 1],
        [563, 193, 0.8],
      ].map(([x, y, z]) => (
        <use key={x} href={'#' + id + 'plant'} transform={`translate(${x} ${y}) scale(${z})`} />
      ))}
      <path d="M11 197 297 298 606 187M6 202l12-10M291 303l12-11M600 193l12-11" strokeWidth=".85" />
    </svg>
  );
}
