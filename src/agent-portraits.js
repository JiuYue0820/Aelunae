'use strict';
// Drawn on the same 32-unit grid. No names or task text enter the SVG markup.
window.agentPortraits = (() => {
  // Separate the outer facets and the inset solids with transparent gaps.
  // The same marks render at 20, 22 and 30 px on both panel backgrounds.
  const solids = [
    // Cube inside a hexagonal frame
    `<path fill="#9175da" fill-rule="evenodd" d="M16 1 29 8.5v15L16 31 3 23.5v-15ZM16 6 7.5 11v10l8.5 5 8.5-5V11Z"/>
     <path fill="#c3acf9" d="M3 8.5 16 1l13 7.5-4.5 2.5L16 6l-8.5 5Z"/>
     <path fill="#7357b9" d="M29 8.5v15L16 31v-5l8.5-5V11Z"/>
     <path fill="#a58bef" d="M16 9.5 21.5 13v6L16 22.5 10.5 19v-6Z"/>
     <path fill="#d0bdff" d="M16 9.5 21.5 13 16 16.3 10.5 13Z"/>
     <path fill="#7255b3" d="M16 16.3 21.5 13v6L16 22.5Z"/>`,
    // Triangular truss with a small tetrahedron
    `<path fill="#d97a39" fill-rule="evenodd" d="M16 2 31 28H1ZM16 10 8 24h16Z"/>
     <path fill="#ffbb79" d="M16 2v8L8 24l-7 4Z"/>
     <path fill="#ac522b" d="m1 28 7-4h16l7 4Z"/>
     <path fill="#f19950" d="m16 14 4.5 8h-9Z"/>
     <path fill="#ffca8d" d="M16 14v6l-4.5 2Z"/>`,
    // Nested gimbal and ball
    `<g transform="rotate(36 16 16)">
       <circle cx="16" cy="16" r="12.6" fill="none" stroke="#359e84" stroke-width="3.6"/>
       <ellipse cx="16" cy="16" rx="7" ry="12.6" fill="none" stroke="#7cd4b2" stroke-width="3"/>
       <circle cx="16" cy="16" r="3.6" fill="#4eb89a"/>
       <path fill="#237d71" d="M12.4 16a3.6 3.6 0 0 0 7.2 0Q16 19 12.4 16"/>
     </g>`,
    // Two nested octahedra
    `<path fill="#d26b9a" fill-rule="evenodd" d="M16 1 29 16 16 31 3 16ZM16 7 8.5 16 16 25 23.5 16Z"/>
     <path fill="#f4a4c4" d="M3 16 16 1v6l-7.5 9Z"/>
     <path fill="#a74d80" d="M29 16 16 31v-6l7.5-9Z"/>
     <path fill="#ee8db1" d="m16 11 4.5 5-4.5 5-4.5-5Z"/>
     <path fill="#b55485" d="M11.5 16h9L16 21Z"/>`,
    // Stacked rhombic plates with a recessed top
    `<path fill="#4274bf" d="m2 20 14 7 14-7v4l-14 7-14-7Z"/>
     <path fill="#6297e4" d="m2 14 14 7 14-7v4l-14 7-14-7Z"/>
     <path fill="#88baff" fill-rule="evenodd" d="m2 9 14-7 14 7-14 7Zm7 0 7 3.5L23 9l-7-3.5Z"/>
     <path fill="#3768ad" d="m2 9 14 7 14-7v3l-14 7-14-7Z"/>
     <path fill="#5588d1" d="m9 9 7-3.5L23 9l-7 1.5Z"/>`,
    // Offset square tunnel
    `<path fill="#cc9336" fill-rule="evenodd" d="M3 3h26v26H3ZM7 7v15h15V7Z"/>
     <path fill="#f1bd5b" d="M3 3h26l-7 4H7v15l-4 7Z"/>
     <path fill="#a47128" d="m22 7 7-4v26l-7-7Z"/>
     <path fill="#daa03c" fill-rule="evenodd" d="M10 10h9v9h-9Zm3 3v3h3v-3Z"/>`,
    // Hollow cylinder with a nested inner rim
    `<path fill="#377e9b" d="M4 18c4.5 5.5 19.5 5.5 24 0v5c0 8-24 8-24 0Z"/>
     <path fill="#5ab6cd" d="M4 9a12 6 0 0 0 24 0v5c0 8-24 8-24 0Z"/>
     <path fill="#8cd4de" fill-rule="evenodd" d="M4 9a12 6 0 1 0 24 0A12 6 0 1 0 4 9Zm5 0a7 3 0 1 0 14 0A7 3 0 1 0 9 9Z"/>
     <path fill="#34849d" d="M9 9a7 3 0 0 1 14 0q-7-1.5-14 0Z"/>`,
    // Four folded brackets surrounding a square axle
    [0, 90, 180, 270].map(angle =>
      `<g transform="rotate(${angle} 16 16)">
         <path fill="#d46b5c" d="M2 10 10 2h12l-2 5h-8l-5 5Z"/>
         <path fill="#f3a38b" d="M2 10 10 2h12l-2 5h-8Z"/>
       </g>`).join('') + '<path fill="#ea8774" d="M12 12h8v8h-8Z"/><path fill="#b6554b" d="M12 20h8v-8Z"/>',
  ];
  const icons = solids.map((body, index) =>
    `<svg class="agent-portrait" data-slot="${index}" viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false">${body}</svg>`);
  function name(block, slot, fallback) {
    return block.label && block.label !== '子代理' ? String(block.label) : fallback + ' ' + String(slot + 1).padStart(2, '0');
  }
  return { icons, name };
})();
