// Shared choreography for the cart, miner and lift, in world coordinates.
export const CART_CYCLE4930=31000;
// World coordinates, shared by the two views and the lift. The cart's complete
// footprint (even its coupling) stays before the right-hand vertical shaft.
export const MINE_RAIL4949=Object.freeze({left:.195,right:.705,shaft:.825,halfWidth:32/320});
export const MINE_SHIFT4949=Object.freeze({digStart:2500,digEnd:12500,clearEnd:14800,loadStart:18700,loadEnd:21600,dockStart:25800,dockEnd:28200});

// All artwork shares the same 320×180 world. At the surface, boots touch
// the grass above the underground rail baseline.
export const mineGroundY4956=depth=>Number(depth)>0?140:135;
export const mineFloorRatio4956=(depth,main=false)=>main
 ? (mineGroundY4956(depth)-50)*1.4/180 : mineGroundY4956(depth)/180;
