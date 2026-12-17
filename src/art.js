'use strict'
const icons={
 arrow:'M4 12h16m-7-7 7 7-7 7',
 upload:'M12 16V3m-6 6 6-6 6 6M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
 plus:'M5 12h14M12 5v14',close:'M5 5l14 14M19 5 5 19',
 lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2M8 10V7a4 4 0 0 1 8 0v3M12 15v2',
 edit:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
 globe:'M2 12h20M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M12 2q-9 10 0 20 9-10 0-20',
 tick:'M4 12l5 5L20 6',clock:'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20M12 6v6l4 2'
}
const icon=(name,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`

function portrait(label,active){
 const card=(actual)=>`<g class="${actual?'fact':'plan'}">
 <rect x="331" y="106" width="157" height="256" rx="15" fill="#fffcf1"/>
 <path fill="#0085a4" d="M346 106h127q15 0 15 15v35H331v-35q0-15 15-15z"/>
 <text x="344" y="143" font-size="16" fill="white" font-weight="700">${actual?'Worked Time':'Shifts'}</text>
 <path d="M461 132h15m-15 5h15m-15 5h15" stroke="white" stroke-width="2.7"/>
 <g fill="#282622"><text x="409" y="179" text-anchor="middle" font-weight="700" font-size="14">GIR Staff</text>
 ${Array.from({length:21},(_,i)=>`<circle cx="${349+i%7*20}" cy="${193+Math.floor(i/7)*15}" r="${[2,5,10,12,15,16].includes(i)?4:2.7}" fill="${[2,5,10,12,15,16].includes(i)?'#0085a4':'#c6c4bd'}"/>`).join('')}
 ${[0,1].map(i=>`<g transform="translate(0 ${i*55})"><rect x="339" y="235" width="141" height="48" rx="7" fill="#e1f2f4"/><path stroke="#0085a4" stroke-width="4" d="M341 243v32"/>
 <text x="351" y="255" font-size="13" font-weight="700">${actual?['08:00 – 14:00','14:00 – 20:30'][i]:['09:00 – 16:00','15:00 – 22:00'][i]}</text>
 <text x="351" y="272" font-size="12" font-weight="700" fill="#00738c">${actual?['5 h 50 min','6 h 20 min'][i]:'KFC'}</text></g>`).join('')}</g></g>`
 return `<div class="art ${active?'animate':''}"><svg viewBox="0 0 540 480" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <pattern width="10" height="10" patternUnits="userSpaceOnUse" id="dots"><circle cx="2" cy="2" r="1.3" fill="#231f1c" opacity=".17"/></pattern>
 <pattern width="32" height="32" patternUnits="userSpaceOnUse" id="check"><path fill="#cb231e" d="M0 0h16v16H0zM16 16h16v16H16z"/></pattern>
 <clipPath id="crop"><path d="M18 10H526V419H18z"/></clipPath>
 </defs>
 <path fill="#f3c94f" d="M39 418V244C39-18 454-40 472 235l8 183z"/>
 <path fill="url(#dots)" d="M39 418V264Q43 102 192 60L392 418z"/>
 <g stroke="#22201d" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <g transform="translate(85 119) rotate(-13)"><circle cy="3" r="45" fill="#22201d"/><circle cy="-2" r="44" fill="#fffdf3"/>
 <path d="M0-38v6M0 28v6M-36-2h6m60 0h6M-13-19 0-2 17-11"/><path class="hand" stroke="#c52321" stroke-width="2.6" d="M0-2V-28"/><circle cy="-2" r="3" fill="#22201d"/></g>
 <path d="M125 54l12-16m-25 11 2-14M44 180l-17 10m22 3-7 11"/>
 <g clip-path="url(#crop)">
 <path d="M91 438q-7-102 44-158l43-22 8-53 53 15-5 46 37 34 31 137" fill="#f19a65"/>
 <path d="M184 220l54 13-3 28q-39-5-51-41z" fill="#22201d"/>
 <path d="M36 431Q46 320 117 285l47-21 49 24 28-21q71 27 81 93l-11 84" fill="#cf2624"/>
 <path d="M112 299q27 39 15 131M260 296l18 42" stroke="#851415"/>
 <path d="M161 275l9 54h57l7-57 23 7-3 48 19 36 7 65H125l17-95-7-47z" fill="#262322"/>
 <path d="M154 348h81m-83 8-6 50h92l-4-48" stroke="#fff9e6" stroke-width="2"/>
 <path d="M164 287l-19 13-12-24 36-19 42 31-21 24zM211 288l27-29 19 17-13 30-10-12-8 17z" fill="#f94032"/>
 <g class="head">
 <path d="M150 185Q133 108 208 106t62 78l13 22q3 10-14 10-1 35-36 37-41 0-57-35" fill="#ffb57d"/>
 <path d="M157 220q-27-4-24-26-14-19 0-29-12-26 13-28l83-9q-7 23-26 33-5 20-20 23l-1 17-11-3" fill="#24201c"/>
 <path d="M180 194q-16-26-31-7-10 22 21 29" fill="#ffb57d"/>
 <path d="M161 195q6-3 10 6" stroke-width="3"/>
 <path d="M215 168q9-6 16-2m20-6 10 1" stroke-width="5"/>
 <g fill="#211e1c" stroke="none" class="blink"><ellipse cx="227" cy="184" rx="4" ry="7"/><ellipse cx="259" cy="179" rx="4" ry="7"/></g>
 <path d="M215 212q14 11 33 2-1 16-14 15-11-1-19-17z" fill="#fffdf3" stroke-width="3.1"/>
 <ellipse cx="205" cy="201" rx="11" ry="6" fill="#ee764d" stroke="none"/>
 <path d="M125 155Q117 91 184 79q63-10 75 45l-36 13-78 28z" fill="#cd211f"/>
 <path d="M192 80q-28 25-16 71M182 78q-7-9 6-11 10-2 8 9" fill="#da2924"/>
 <path d="M131 155q91-20 131-39 40-17 47-3 6 15-53 27l-77 10z" fill="#ed3730"/>
 <path d="M201 101l5 20m6-24 5 20m6-23 5 20" stroke="#fff9ec" stroke-width="6" stroke-linecap="butt"/>
 </g>
 <path d="M98 343q-31-1-46 15-22 67 34 72 46 4 138-58l5-30-35-9-67 31-10-17" fill="#ffb57d"/>
 <path d="M36 351q30-62 73-64l27 58q-49-6-88 30z" fill="#e73328"/>
 <path d="M45 339q32-20 83-15" stroke="#fffcf0" stroke-width="7"/>
 <g class="device">
 <path d="M260 321q16-49 38-42 14 4 4 29 25-3 22 13 12 1 5 20 9 12-11 27l-15 10-39-7" fill="#ffb57d"/>
 <path d="M204 272q-3-12 9-13l53-7q11-1 13 11l15 91-70 11z" fill="#fff7eb"/>
 <path d="M209 273q-2-8 8-9l43-6q10-2 12 10l13 83-61 7z" fill="#282727"/>
 <circle cx="225" cy="279" r="6" fill="#d2edeb" stroke-width="2"/>
 <path d="M183 339q12-19 31-23l25-9q9-2 10 7t-16 16l22-4q14-2 10 12 11 6 1 18 2 7-11 11l-39 13" fill="#ffb57d"/>
 <path d="M238 344l24-6m-20 20 22-4m39-46-10 20m26-7-10 20" stroke-width="3"/>
 <path d="M279 422l8-51 26-10 31 59" fill="#ffb57d"/>
 </g></g>
 <path d="M24 419h492" stroke-width="5"/>
 <path d="M33 431h470v16H33z" fill="url(#check)" stroke="none"/>
 <g class="bigphone" transform="rotate(8 409 240)">
 <rect x="317" y="93" width="181" height="284" rx="25" fill="#20201f" transform="translate(4 5)"/>
 <rect x="317" y="93" width="181" height="284" rx="25" fill="#fff9e7"/>
 <rect x="324" y="99" width="168" height="270" rx="20" fill="#22201d"/>
 <g stroke="none">${card(true)}${card(false)}</g>
 <path d="M387 110h43" stroke-width="9"/>
 <path d="M391 354h38"/>
 <rect class="flash" x="331" y="106" width="157" height="256" rx="15" fill="white" stroke="none"/>
 <g class="snap" stroke="#22201d" stroke-width="5"><path d="M344 80l-7-24m24 24 9-25m1 28 16-10M500 337l18 6m-22 9 13 14"/></g>
 </g>
 <path fill="#fffdf5" d="M296 36l5 14 14 5-14 5-5 14-5-14-14-5 14-5zM88 215l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" stroke-width="3"/>
 </g></svg></div>`
}
