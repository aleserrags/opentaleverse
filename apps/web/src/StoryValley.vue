<template>
  <!-- A clareira entre as duas colinas deixa o título livre, inclusive em telas estreitas. -->
  <svg class="valley" viewBox="0 0 1440 224" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <path id="spark" d="M0-9Q1-1 7 0 1 1 0 9-1 1-7 0-1-1 0-9" />
      <g id="poplar">
        <path fill="var(--pine)" d="M0 0q-13 2-7-35C-3-59 2-67 7-35Q13 1 0 0" />
        <path fill="var(--leaf)" d="M0-56Q-13-4-1-2Z" />
        <path stroke="var(--wood)" stroke-width="2" d="M0-20V7" />
      </g>
      <g id="oak">
        <path fill="var(--pine)" d="M-2-19c-13 5-25-4-23-17-10-3-10-24 2-29-3-17 13-24 21-19 11-12 26-4 25 9 16 1 18 27 6 31 8 17-12 29-23 20Z" />
        <path fill="var(--leaf)" d="M-25-36c-10-3-10-24 2-29-3-17 13-24 21-19 11-12 26-4 25 9 9 0 14 11 11 19-5-9-15-7-17 0-4-4-16-1-16 7-9-7-24 2-26 13" />
        <path fill="var(--tip)" d="M-20-64q-2-19 18-19 13-12 21 4-13-2-17 9-12-5-22 6" />
        <path fill="var(--wood)" d="m-5 1 3-34-14-16 15 11 3-29 1 22 15-16L3-39 6 0Z" />
      </g>
      <g id="hedge">
        <path d="M0 0q-2-13 9-11 4-18 20-10 15-15 23 4 15-2 15 11 12-4 14 6Z" />
      </g>
      <g id="grass" stroke="currentColor" stroke-linecap="round" stroke-width="2">
        <path d="m0 0-3-6m8 5 1-9m3 8 4-4" />
      </g>
      <g id="flowers">
        <circle cx="0" cy="0" r="2.5" /><circle cx="7" cy="-6" r="2" /><circle cx="13" cy="2" r="2" />
      </g>
      <g id="sail">
        <path d="M-1 0v-51h3V0Z" />
        <path fill="var(--wall)" stroke="var(--wood)" stroke-width="2" d="M1-51h10L9-15H1Z" />
        <path stroke="var(--wood)" stroke-width="1.5" d="M1-44h10m-10 7h9m-9 7h9m-9 7h8" />
      </g>
      <g id="tower">
        <path fill="var(--wall)" d="M-11 0v-49h22V0Z" />
        <path fill="var(--stone)" d="M2 0v-49h9V0ZM-12-44h24v4h-24Z" />
        <path fill="var(--roof)" d="M-16-46Q-6-56 0-82q7 28 16 36Z" />
        <path fill="var(--window)" d="M-5-27v-7a2.5 2.5 0 0 1 5 0v7ZM-5-11v-7a2.5 2.5 0 0 1 5 0v7Z" />
      </g>
      <pattern id="grain" width="160" height="160" patternUnits="userSpaceOnUse">
        <rect width="160" height="160" filter="url(#paper-grain)" />
      </pattern>
      <filter id="paper-grain"><feTurbulence type="fractalNoise" baseFrequency=".52" numOctaves="3" stitchTiles="stitch" /></filter>
      <linearGradient id="fade" x2="0" y2="1">
        <stop stop-color="white" stop-opacity="0" />
        <stop offset=".6" stop-color="white" />
      </linearGradient>
      <mask id="horizon"><rect width="1440" height="224" fill="url(#fade)" /></mask>
    </defs>

    <g class="day">
      <g class="sky-light">
        <circle cx="1133" cy="100" r="43" fill="#ffdd83" opacity=".4" />
        <circle cx="1133" cy="100" r="34" fill="#f9bf59" />
      </g>
      <path fill="#fffdf4" d="M249 93q15-10 39-9c2-20 24-25 38-15 9-33 66-31 68 8q15-4 26 7l38 9ZM980 129q21-9 41-8c4-13 22-17 34-11 1-24 36-30 48-9 16-9 34 6 35 14l36 9Z" />
      <path fill="none" stroke="#546466" stroke-linecap="round" stroke-width="2.5" d="M300 101q7-2 12 4 3-9 13-11m17 21q5-3 10 1 2-6 9-8" />
    </g>
    <g class="night" fill="#ffe1a0">
      <path class="sky-light" d="M1146 54a34 34 0 1 0 24 53 37 37 0 0 1-24-53Z" />
      <use href="#spark" x="298" y="80" /><use href="#spark" x="92" y="58" />
      <use href="#spark" x="1060" y="85" /><use href="#spark" x="1340" y="72" />
      <path stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M30 81h0m139-36h0m110 70h0m51-69h0m30 70h0m69-43h0m578-33h0m58 47h0m25 36h0m111-74h0m13 40h0m158-44h0m25 27h0" />
    </g>

    <!-- As colinas distantes -->
    <path fill="var(--distance)" d="M0 140Q65 86 150 122C238 169 311 92 420 151S575 193 720 211Q830 202 934 164T1102 137Q1182 160 1278 110T1440 90V224H0Z" />
    <path fill="var(--ridge)" d="M0 113Q68 96 208 144C310 174 350 121 505 178Q596 209 720 214C842 212 882 182 959 180S1113 115 1214 127Q1358 146 1440 90V224H0Z" />
    <g class="west">
      <g fill="var(--leaf)">
        <use href="#hedge" transform="translate(292 150) scale(.65)" />
        <use href="#hedge" transform="translate(326 152) scale(.54)" />
      </g>
      <use href="#poplar" transform="translate(131 136) scale(.83)" />
      <use href="#poplar" transform="translate(149 135) scale(.61)" />
      <use href="#poplar" transform="translate(233 144) scale(.68)" />
      <g fill="var(--wood)" class="mill">
        <path fill="var(--wall)" d="M-15-1h30l8 55h-46Z" />
        <path fill="var(--stone)" d="M-15-1h10l-6 55h-12Z" />
        <path fill="var(--roof)" d="M-22 0q4-11 22-20Q18-11 22 0Z" />
        <path fill="var(--window)" d="M-5 55V40a5 5 0 1 1 10 0v15ZM-3 23v-7a3 3 0 1 1 6 0v7Z" />
        <g transform="rotate(34)">
          <use href="#sail" /><use href="#sail" transform="rotate(90)" />
          <use href="#sail" transform="rotate(180)" /><use href="#sail" transform="rotate(270)" />
        </g>
        <circle r="5" /><circle r="2" fill="var(--wall)" />
      </g>
      <path fill="var(--meadow)" d="M0 156C104 142 144 117 284 150S468 195 654 218L0 224Z" />
      <path fill="var(--pasture)" d="M0 140q116-29 239 22c126 52 213 19 360 57L0 224Z" />
      <path fill="var(--path)" d="M196 139c70 11 71 19 33 26-43 9 21 11 73 14s83 16 93 43h-67c32-26-13-32-67-35-100-5-101-17-45-25 46-7 18-13-20-23" />
      <use href="#oak" transform="translate(28 169) scale(1.16)" />
      <use href="#oak" transform="translate(87 179) scale(.78)" />
      <path stroke="var(--wood)" stroke-width="4" stroke-linecap="round" fill="none" d="M95 158q51-2 110 32m-91-36-1 22m26-17-3 22m26-14-4 20m26-11-4 20" />
      <path fill="var(--leaf)" d="M0 156c101-1 170 28 278 61H0Z" />
      <g fill="var(--pine)">
        <use href="#hedge" transform="translate(-15 194) scale(1.3)" /><use href="#hedge" x="67" y="201" />
        <path d="M0 188q118 4 233 32H0Z" />
      </g>
      <use href="#grass" x="163" y="198" color="var(--meadow)" />
      <use href="#grass" x="284" y="174" color="var(--leaf)" />
      <g fill="var(--blossom)">
        <use href="#flowers" x="48" y="190" /><use href="#flowers" x="126" y="204" />
        <use href="#flowers" x="204" y="205" /><use href="#flowers" x="368" y="184" />
      </g>
    </g>
    <g class="east">
      <use href="#poplar" transform="translate(1189 147) scale(.83)" />
      <use href="#poplar" transform="translate(1204 142) scale(.59)" />
      <g class="castle">
        <use href="#tower" transform="translate(25 -20) scale(.82)" />
        <use href="#tower" transform="translate(-18 -17)" />
        <path stroke="var(--wood)" stroke-width="2" d="M-18-97v-20" />
        <path fill="#d66442" d="M-17-117c11-7 17 6 30 0-9 17-22 4-30 11Z" />
        <path fill="var(--stone)" d="M-41 0v-41h20v-9l23-21 26 21v14h21V0Z" />
        <path fill="var(--roof)" d="M-28-46 3-74l31 28Z" />
        <path fill="var(--wall)" d="M-19-46h43V0h-43Z" />
        <use href="#tower" transform="translate(-38 2) scale(.76)" />
        <use href="#tower" transform="translate(37 0) scale(.9)" />
        <path fill="var(--window)" d="M-6 0v-16a9 9 0 0 1 18 0V0ZM-8-31v-6a3 3 0 1 1 6 0v6ZM7-31v-6a3 3 0 1 1 6 0v6Z" />
      </g>
      <use href="#oak" transform="translate(1340 136) scale(.55)" />
      <path fill="var(--meadow)" d="M813 219C1050 193 1112 179 1194 142Q1305 94 1440 144V224Z" />
      <path fill="var(--pasture)" d="M922 224q182-74 341-69c80 2 118-22 177-35v104Z" />
      <use href="#poplar" transform="translate(1081 177) scale(.55)" />
      <use href="#poplar" transform="translate(1096 175) scale(.75)" />
      <g transform="translate(1130 175)">
        <path fill="var(--stone)" d="M-22 2v-19l12-12h30v31Z" />
        <path fill="var(--wall)" d="M-22 2v-19l12-12L2-17V2Z" />
        <path fill="var(--roof)" d="m-28-16 16-16h24v-6h5v7l13 15H0l-11-12-12 12Z" />
        <path fill="var(--window)" d="M-13 0v-10h6V0Zm19-6v-6h5v6Zm9 0v-6h5v6Z" />
      </g>
      <path fill="var(--leaf)" d="M951 224c76-52 183-33 283-63 85-26 124-26 206-28v91Z" />
      <use href="#poplar" transform="translate(1321 177) scale(.85)" />
      <use href="#poplar" transform="translate(1342 172) scale(1.2)" />
      <use href="#oak" transform="translate(1402 162)" />
      <g fill="var(--pine)">
        <use href="#hedge" x="1233" y="196" /><use href="#hedge" transform="translate(1286 195) scale(1.4)" />
        <path d="M1066 224c86-43 225-1 374-87v87Z" />
      </g>
      <use href="#grass" x="1213" y="187" color="var(--meadow)" />
      <use href="#grass" x="1392" y="184" color="var(--leaf)" />
      <g fill="var(--blossom)">
        <use href="#flowers" x="1062" y="199" /><use href="#flowers" x="1190" y="208" />
        <use href="#flowers" x="1264" y="181" /><use href="#flowers" x="1354" y="196" />
      </g>
    </g>
    <path fill="url(#grain)" mask="url(#horizon)" opacity=".18" d="M0 0h1440v224H0z" />
    <path fill="var(--canvas)" d="M0 206C211 190 410 225 720 215S1191 226 1440 204V225H0Z" />
  </svg>
</template>

<style scoped>
.valley {
  --distance: #d4dec3; --ridge: #b1c9a6;
  --meadow: #bfcd76; --pasture: #91b16c; --path: #ffdf96;
  --leaf: #558961; --pine: #285c50; --tip: #97b547;
  --wall: #fff1ca; --stone: #deb379; --roof: #be5536;
  --wood: #724431; --window: #65462e; --blossom: #ffdc73;
  position: absolute;
  inset: auto 0 -1px;
  width: 100%;
  height: min(15.55vw, 11.5rem);
  pointer-events: none;
}
.night { display: none; }
.mill { transform: translate(193px, 91px) scaleX(var(--aspect, 1)); }
.castle { transform: translate(1266px, 136px) scale(.89) scaleX(var(--aspect, 1)); }
[data-theme="dark"] .valley {
  --distance: #485778; --ridge: #364d6c;
  --meadow: #416875; --pasture: #325867; --path: #b99a66;
  --leaf: #244453; --pine: #152f40; --tip: #47717c;
  --wall: #8393ab; --stone: #546781; --roof: #ab6060;
  --wood: #172739; --window: #ffd77e; --blossom: #efa74f;
}
[data-theme="dark"] .day { display: none; }
[data-theme="dark"] .night { display: initial; }
@media (min-width: 74rem) {
  /* O horizonte cresce em largura, mas o sol, o moinho e as torres mantêm a proporção. */
  .valley { --aspect: tan(atan2(74rem, 100vw)); }
  .sky-light {
    transform-box: fill-box;
    transform-origin: center;
    transform: scaleX(var(--aspect));
  }
}
@media (max-width: 46rem) {
  .valley { height: min(19vw, 6.5rem); }
  .west, .east { transform: scale(1.3, 1.08); transform-origin: 0 100%; }
  .east { transform-origin: 100% 100%; }
  .day > :not(.sky-light), .night > :not(.sky-light) { display: none; }
  .sky-light { transform: translate(218px, -26px); }
}
</style>
