export function drivingInput(keys){return {throttle:keys.has('KeyW'),brake:keys.has('KeyS')||keys.has('Space'),reverse:keys.has('KeyS')&&!keys.has('Space'),left:keys.has('KeyA'),right:keys.has('KeyD')};}
export function lookInput(keys){if(!keys||keys.has('ArrowUp'))return 0;if(keys.has('ArrowDown'))return Math.PI;return (keys.has('ArrowLeft')?Math.PI/2:0)-(keys.has('ArrowRight')?Math.PI/2:0);}

