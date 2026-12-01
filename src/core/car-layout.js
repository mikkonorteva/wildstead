export function wheelLayout(kind, size) {
    const van=kind==='minivan', suv=kind==='suv', truck=kind==='truck', scooter=kind==='scooter';
    const radius=scooter?.22:truck?.36:suv?.39:van?.255:kind==='sports'?.30:.295;
    const axles=scooter?[-.315,.315]:truck?[-.30,.31]:suv?[-.28,.30]:van?[-.31,.30]:[-.30,.29];
    // A scooter's two wheels, as two narrow pairs: the springs and tyres take it as a very narrow car (its lean is drawn).
    return axles.flatMap(e=>[-1,1].map(side=>({e:e*size[0],w:side*(scooter?.34:.421)*size[1],radius,front:e>0})));
}
