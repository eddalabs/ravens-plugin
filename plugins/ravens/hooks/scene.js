/**
 * The pictures: plain SVG, no script, nothing fetched. Each is whole without its motion, because
 * someone who asked their system for less motion sees it still.
 */

/** The mark of Ravens, as on ravens.eddalabs.io. */
export const MARK =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="18" height="18"><rect width="100" height="100" rx="24" fill="#0B1026"/>' +
  '<path transform="rotate(-12 50 50) translate(10 10) scale(.8)" fill="#fff" fill-rule="evenodd" d="M4 50a46 46 0 1 0 92 0a46 46 0 1 0 -92 0ZM14 38a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM68 38a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM37.5 48A12.5 12.5 0 0 1 62.5 48Q62.5 72 50 88Q37.5 72 37.5 48Z"/></svg>'

/** Looks to the left, in a box of 200 by 200. */
const PERCHED =
  '<path fill="#05070f" stroke="#3a4a86" stroke-width="1.6" d="M14 66C26 56 40 50 53 49C58 35 74 27 90 31C105 35 113 48 118 62C136 72 152 92 163 116L198 176L180 172L170 178L148 150C130 158 106 156 90 143C72 129 63 107 66 84C61 78 54 73 46 71C35 70 24 69 14 66Z"/>' +
  '<path fill="#121a38" d="M98 78C122 84 144 108 158 142C132 144 108 132 100 112C96 101 95 89 98 78Z"/>' +
  '<path fill="none" stroke="#2b3a70" stroke-width="2" stroke-linecap="round" d="M108 98C120 106 134 120 144 134M108 112C118 122 128 130 138 136"/>' +
  '<path fill="none" stroke="#05070f" stroke-width="5" stroke-linecap="round" d="M102 146L100 172M118 150L118 173"/>' +
  '<circle cx="76" cy="50" r="4.4" fill="#cfd8ff"/><circle cx="75" cy="50" r="2" fill="#05070f"/>'

/** Flies to the right, in a box of 240 by 160. A coin hangs from its beak. */
const WING = 'M92 84C82 58 62 32 34 14C48 17 58 20 67 25C60 16 56 9 53 0C67 8 78 17 86 27C84 17 84 9 86 0C104 22 130 50 142 82Z'
const FLYING =
  `<g transform="translate(10 -3)"><path class="wing" fill="#0d1430" d="${WING}"/></g>` +
  '<path fill="#05070f" stroke="#3a4a86" stroke-width="1.6" d="M8 90L50 82C80 72 118 70 148 75C156 66 171 64 181 71L212 81L183 86C174 94 152 100 130 102C98 105 72 101 52 96L14 106L28 96Z"/>' +
  `<path class="wing" fill="#05070f" d="${WING}"/>` +
  '<circle cx="172" cy="75" r="2.6" fill="#cfd8ff"/>' +
  '<circle cx="211" cy="92" r="9" fill="#ffe9a8"/><circle cx="211" cy="92" r="6" fill="none" stroke="#c99a2e" stroke-width="1.6"/>'

const STARS = [
  [90, 120, 2], [210, 60, 1.4], [330, 190, 1.6], [150, 300, 1.4], [60, 430, 1.8], [270, 400, 1.2], [450, 90, 1.8], [560, 210, 1.2],
  [690, 70, 1.6], [800, 160, 1.3], [930, 60, 1.8], [1040, 210, 1.3], [1490, 90, 1.6], [1540, 260, 2], [1430, 380, 1.4], [1560, 470, 1.5],
  [120, 560, 1.4], [400, 300, 1.4], [1180, 80, 1.4], [30, 230, 1.4],
]

const MOTION =
  '@keyframes twinkle{50%{opacity:.25}}' +
  '@keyframes flap{0%,100%{transform:scaleY(1)}50%{transform:scaleY(-.62)}}' +
  '@keyframes cross{from{transform:translate(-300px,470px)}50%{transform:translate(700px,250px)}to{transform:translate(1700px,330px)}}' +
  '@keyframes ring{from{transform:scale(1);opacity:.7}to{transform:scale(2.2);opacity:0}}' +
  '.star{animation:twinkle 5s ease-in-out infinite}' +
  '.wing{transform-origin:0 83px;animation:flap .9s ease-in-out infinite}' +
  '.flight{animation:cross 14s linear infinite}' +
  '.ring{transform-origin:1290px 190px;animation:ring 2.4s ease-out 2 both}' +
  '@media (prefers-reduced-motion:reduce){.star,.wing,.flight,.ring{animation:none}.ring{opacity:.35}}'

/**
 * Behind the conversation: a night with a moon. The raven sits on its branch, flies while a payment
 * is under way (`sending`), and is back under a brighter moon once it is paid (`paid`).
 * The conversation is in the middle, so everything worth seeing is at the edges.
 */
export function night(mood) {
  const stars = STARS.map(([x, y, r], i) => `<circle class="star" style="animation-delay:-${(i * 0.7).toFixed(1)}s" cx="${x}" cy="${y}" r="${r}" fill="#dfe6ff"/>`).join('')
  const bird = mood === 'sending' ? `<g class="flight" transform="translate(1120 330)">${FLYING}</g>` : `<g transform="translate(1262 470)">${PERCHED}</g>`
  const ring = mood === 'paid' ? '<circle class="ring" cx="1290" cy="190" r="84" fill="none" stroke="#9ff0c4" stroke-width="5"/>' : ''
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMaxYMax slice">' +
    `<style>${MOTION}</style>` +
    '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a1a"/><stop offset=".55" stop-color="#101a40"/><stop offset="1" stop-color="#2a3370"/></linearGradient>' +
    `<radialGradient id="glow"><stop offset="0" stop-color="${mood === 'paid' ? '#c8ffdf' : '#c9d4ff'}" stop-opacity="${mood === 'paid' ? '.55' : '.38'}"/><stop offset=".6" stop-color="#c9d4ff" stop-opacity=".1"/><stop offset="1" stop-color="#c9d4ff" stop-opacity="0"/></radialGradient></defs>` +
    '<rect width="1600" height="1000" fill="url(#sky)"/>' +
    stars +
    '<circle cx="1290" cy="190" r="300" fill="url(#glow)"/><circle cx="1290" cy="190" r="84" fill="#eef1ff"/>' +
    '<g fill="#d3daf5"><circle cx="1262" cy="168" r="15"/><circle cx="1318" cy="214" r="21"/><circle cx="1306" cy="150" r="8"/><circle cx="1258" cy="222" r="9"/></g>' +
    ring +
    '<path fill="#141d48" d="M0 830C180 730 330 770 500 800C700 836 860 720 1060 752C1260 784 1420 700 1600 740V1000H0Z"/>' +
    '<path fill="#0b1026" d="M0 910C220 850 420 890 640 902C880 916 1080 850 1300 868C1430 878 1530 850 1600 860V1000H0Z"/>' +
    '<g fill="none" stroke="#05070f" stroke-linecap="round"><path stroke-width="20" d="M1610 700C1530 668 1440 650 1330 645"/><path stroke-width="11" d="M1340 645C1290 643 1240 650 1196 636"/><path stroke-width="7" d="M1470 660C1440 690 1400 706 1366 712M1250 645C1230 628 1216 612 1210 594"/></g>' +
    bird +
    '</svg>'
  )
}
export const NIGHT_SAYS = { calm: 'A raven on a branch under the moon', sending: 'A raven carries a coin across the night sky', paid: 'The raven is back on its branch, and the moon is bright' }
