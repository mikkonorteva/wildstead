// A truck bed is ordinary walkable ground that happens to move. No seats or boarding state.
export const TRUCK_BED = Object.freeze({ height: .90, front: .085, rear: -.465, halfWidth: .425 });
export const deckHeight = car => TRUCK_BED.height + .012 * car.size[2];

export function truckWorld(car, [x, y, z]) {
    const p=car.pitch??0,r=car.roll??0,a=car.yaw;
    const x1=Math.cos(r)*x-Math.sin(r)*y,y1=Math.sin(r)*x+Math.cos(r)*y;
    const y2=Math.cos(p)*y1-Math.sin(p)*z,z2=Math.sin(p)*y1+Math.cos(p)*z;
    return [car.at[0]+Math.cos(a)*x1+Math.sin(a)*z2,car.at[1]+y2+.02,car.at[2]-Math.sin(a)*x1+Math.cos(a)*z2];
}
export function truckLocal(car, at) {
    const p=car.pitch??0,r=car.roll??0,a=car.yaw;
    const x=at[0]-car.at[0],y=at[1]-car.at[1]-.02,z=at[2]-car.at[2];
    const x1=Math.cos(a)*x-Math.sin(a)*z,z1=Math.sin(a)*x+Math.cos(a)*z;
    const y2=Math.cos(p)*y+Math.sin(p)*z1,z2=-Math.sin(p)*y+Math.cos(p)*z1;
    return [Math.cos(r)*x1+Math.sin(r)*y2,-Math.sin(r)*x1+Math.cos(r)*y2,z2];
}
export function inTruckBed(car, local, margin=0) {
    return car?.kind==='truck' && Math.abs(local[0])<=car.size[1]*TRUCK_BED.halfWidth+margin
        && local[2]>=-car.size[0]*TRUCK_BED.front-margin && local[2]<=-car.size[0]*TRUCK_BED.rear+margin;
}
export function bedSurface(car, x, z) {
    if(car?.kind!=='truck')return null;
    if(Math.abs(x-car.at[0])>car.size[0] || Math.abs(z-car.at[2])>car.size[0])return null;
    const origin=truckWorld(car,[0,deckHeight(car),0]),up=truckWorld(car,[0,deckHeight(car)+1,0]).map((v,i)=>v-origin[i]);
    if(up[1]<.5)return null;
    const height=origin[1]-(up[0]*(x-origin[0])+up[2]*(z-origin[2]))/up[1];
    return inTruckBed(car,truckLocal(car,[x,height,z]))?height:null;
}
export function onTruckBed(car, at) {
    const h=bedSurface(car,at[0],at[2]);
    return h!==null && Math.abs(at[1]-h)<.09;
}
export function besideTruckCab(at, car) {
    if(car?.kind!=='truck')return true;
    const local=truckLocal(car,at);
    return -local[2]>car.size[0]*TRUCK_BED.front && local[1]<deckHeight(car)-.25;
}
// Upright collision prisms move with the cab; the bed's actual tilted surface is separate.
export function truckPlatform(car, moving=false) {
    const prism=(front,rear,halfWidth,base,top,surface=true)=>{
        const outline=[[front,-halfWidth],[front,halfWidth],[rear,halfWidth],[rear,-halfWidth]].map(([e,w])=>[
            car.at[0]-Math.sin(car.yaw)*e+Math.cos(car.yaw)*w,
            car.at[2]-Math.cos(car.yaw)*e-Math.sin(car.yaw)*w]);
        return {outline,base:car.at[1]+base, height:car.at[1]+top, surface,
            x0:Math.min(...outline.map(p=>p[0]))-.4,x1:Math.max(...outline.map(p=>p[0]))+.4,
            z0:Math.min(...outline.map(p=>p[1]))-.4,z1:Math.max(...outline.map(p=>p[1]))+.4};
    };
    const [L,W,H]=car.size;
    return {surface:(x,z)=>bedSurface(car,x,z),solids:moving?[
        prism(.47*L,.13*L,.4*W,.43*H,.94*H),
        prism(.09*L,-.48*L,.43*W,.25,deckHeight(car)+.02,false)
    ]:[]};
}

// Carry the feet by the deck transform, including yaw and suspension motion.
export function carriedOnTruck(at, previous, current, seconds) {
    const next=truckWorld(current,truckLocal(previous,at));
    const delta=next.map((v,i)=>v-at[i]);
    if(Math.hypot(...delta)>10)return null; // a teleport is not a physical platform movement
    return {at:next,delta,velocity:delta.map(v=>seconds>0?v/seconds:0)};
}
