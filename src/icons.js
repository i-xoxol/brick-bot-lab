const lines={
 ios:'<path d="M8 9H5v12h14V9h-3M12 15V2m-4 4 4-4 4 4"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="2.7"/><path d="M11 18.7h2M10 5h4"/>',
 sound:'<path d="M11 4 5.5 9H2.4v6h3.1l5.5 5zM15 9a4.5 4.5 0 0 1 0 6m3-9a8.5 8.5 0 0 1 0 12"/>',
 mute:'<path d="M11 4 5.5 9H2.4v6h3.1l5.5 5zM16 10l5 5m-5 0 5-5"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 close:'<path d="m6 6 12 12m-12 0L18 6"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 reset:'<path d="M3 5v6h6M3 11a9 9 0 1 1 2.5 7"/>',
 home:'<path d="m2 11 10-8 10 8M5 9v11h5v-6h4v6h5V9"/>',
 orbit:'<path d="M7 8C3.5 9 1 10.4 1 12s4.9 4 11 4 11-2 11-4c0-1.6-2.5-3-6-4M8 13l4 3-4 3"/><circle cx="12" cy="7" r="3"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 play:'<path d="m6 4 13 8-13 8z" fill="currentColor"/>',
 pose:'<path d="M4 9l8 2 8-4M12 12v3m-5 6 5-6 5 6"/><circle cx="12" cy="5" r="2.5"/>',
 brick:'<path d="m2 8 12-5 8 4v10l-12 5-8-4zM2 8l8 4 12-5m-12 5v10M8 7l.9.4M14 5.6l.9.4"/>',
 moves:'<path d="m9 4-6 8 6 8m6-16 6 8-6 8"/>',
 game:'<path d="M7 6h10c3 0 4 6 5 11 .4 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.4 1-4-2C3 12 4 6 7 6Z"/><path d="M6 11h4m-2-2v4m7-1h.1m2.4-2h.1"/>',
 bolt:'<path d="M14 2 4 14h7l-1 8 10-13h-7z" fill="currentColor"/>',
 download:'<path d="M12 3v12l5-5m-10 0 5 5m-9 1v4h18v-4"/>',
 eye:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>'
}
export const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+lines[name]+'</svg>'
const art={
 wave:'<g transform="rotate(-20 26 26)"><path fill="#ffc533" d="M12 30 7 19q-1-5 4-4l5 7V9q2-6 6-1v11V6q3-5 6 0v13l2-10q4-4 6 2l-2 14 4-4q6-3 5 3L36 37q-15 14-24-7Z"/><path d="M33 26q-9 1-9 8M9 22l4 7" fill="none"/></g><path d="M37 5q7 2 9 10M38 10q3 1 4 5M3 31q0 6 6 10" stroke="#0875cf" fill="none"/>',
 walk:'<g transform="rotate(12 24 24)"><path fill="#fcfbf4" d="M5 28h37l3 7q0 4-6 4H6z"/><path fill="#20bf92" d="M6 32V17q1-5 5-3l6 2 4-6 12 11q15 0 12 11H26l-7-4-5 4Z"/><path fill="#fff" d="m25 14-5 5m10-1-5 5m-15-3 4 1"/></g><path d="M4 7h9M2 12h6M2 40h13"/>',
 dance:'<path d="M16 33V12l24-6v23" stroke-width="5"/><path d="m16 19 24-6" stroke-width="4"/><path d="M17 34c0 8-15 10-15 3s15-12 15-3Zm24-6c0 8-15 10-15 3s15-12 15-3Z" fill="#a069ff"/><path d="m6 4 1.8 4L12 10l-4.2 2L6 16l-2-4-3-2 3-2Z" fill="#ffca25" stroke-width="1.8"/>',
 kick:'<g transform="rotate(-32 25 23)"><path d="M9 6h16l-1 13 7 6 10 2q5 2 3 10H8z" fill="#ff624a"/><path d="M8 33h36v6H8zM9 9h16v5H9z" fill="#fff"/><path d="m26 22-4 3m9 0-4 3"/></g><path d="m34 10 4-6m1 9 6-3m-4 8h5M5 35l8-4m-4 10 12-6"/>',
 flip:'<path d="M8 19C10 3 36 3 39 18l6-2-4 16-13-10 5-2C30 10 18 11 15 21Z" fill="#438dff"/><path d="M35 34C26 46 9 41 7 29l-5 2 3-14 13 8-5 2q6 12 16 3z" fill="#fff"/>',
 surprise:'<g transform="rotate(13 24 24)"><path fill="#ff4963" d="M5 14 23 4l19 9v21L24 44 5 34Z"/><path fill="#ff8591" d="M5 14 23 4l19 9-18 11Z"/><path d="M24 24v20"/><g fill="#fff" stroke="none"><ellipse cx="23" cy="14" rx="4" ry="2.5"/><circle cx="11" cy="23" r="2.5"/><circle cx="18" cy="33" r="2.5"/><circle cx="29" cy="34" r="2.5"/><circle cx="34" cy="28" r="2.5"/><circle cx="38.5" cy="22" r="2.5"/></g></g>',
 boost:'<g transform="rotate(43 24 24)"><path d="M16 26 9 36l9-1h12l9 1-7-10" fill="#f64a50"/><path d="M24 2q12 10 7 31H17Q12 12 24 2" fill="white"/><circle cx="24" cy="18" r="5" fill="#3fbaff"/><path d="m20 36 4 10 4-10z" fill="orange"/></g>',
 drift:'<path d="M4 16h31a6 6 0 1 0-6-6M8 24h32a5 5 0 1 1-5 5M4 32h15a6 6 0 1 1-6 6" stroke-width="4" fill="none"/>',
 loop:'<path d="M3 36Q40 31 33 13T15 19Q12 34 44 34m-7-7 7 7-7 7" stroke-width="4" fill="none"/>',
 warp:'<path fill="#ffcf1b" d="M27 2 7 28h13l-5 18 26-29H26Z"/>'
}
export const sticker=key=>'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#122848" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">'+art[key]+'</svg>'

