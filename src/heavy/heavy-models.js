// Original sport / laser-tag hardware. No gameplay dependencies or DOM work at import time.
import { EquipmentMesh, assembleEquipment } from './equipment-mesh.js';

export const HEAVY_DESIGNS = {
    megabomb: {label:'D06 · Beacon',finish:0xb7ac8d,muzzle:[0,.033,-.25],sight:[0,.085,-.09],hold:'hand'},
    airstrike:{label:'D07 · Relay',finish:0x78908e,muzzle:[-.023,.035,-.18],sight:[0,.04,-.04],hold:'hand'},
    orbital:  {label:'D08 · Zenith',finish:0xcbd2cc,muzzle:[0,.095,-.39],sight:[0,.21,-.11],hold:'two'},
    mortar:   {label:'L09 · Arc',finish:0x78908e,muzzle:[0,.08,-.57],sight:[-.065,.12,-.14],hold:'two'},
    drone:    {label:'D10 · Pilot',finish:0x9babbc,muzzle:[-.09,.065,-.105],sight:[0,.027,.013],hold:'two'},
    bomber:   {label:'D11 · Payload',finish:0xb7ac8d,muzzle:[-.09,.065,-.105],sight:[0,.027,.013],hold:'two'},   // the drone's controller, in another finish
    rocket:   {label:'L11 · Comet',finish:0xb7ac8d,muzzle:[0,.065,-.87],sight:[-.073,.115,-.13],hold:'shoulder'},
    railgun:  {label:'R12 · Flux',finish:0xcbd2cc,muzzle:[0,.06,-1],sight:[0,.15,-.1],hold:'two'},
    sentry:   {label:'U13 · Sentinel',finish:0x9babbc,muzzle:[0,-.12,-.23],sight:[0,.06,-.04],hold:'hand'},
    c4:       {label:'U14 · Latch',finish:0xb7ac8d,muzzle:[0,.025,-.17],sight:[.04,.07,-.05],hold:'hand'},
    emp:      {label:'G15 · Static',finish:0x9babbc,lens:0x418ec3,muzzle:[0,.035,-.036],sight:[0,.07,0],hold:'throw'},
    gravity:  {label:'G16 · Orbit',finish:0x8e849e,lens:0x7852b8,muzzle:[0,.035,-.052],sight:[0,.083,0],hold:'throw'},
    sticky:   {label:'G17 · Tack',finish:0xb7ac8d,muzzle:[0,.015,-.05],sight:[0,.05,0],hold:'throw'},
    paint:    {label:'G18 · Splash',finish:0xcbd2cc,muzzle:[0,.035,-.045],sight:[0,.085,0],hold:'throw'},
};
// View-model pose, with room for the shoulder launcher's rear flare at a 0.1 m near plane.
export const HEAVY_VIEW = {scale:.25,position:[.06,-.048,-.18],aimZ:-.3,near:.1};
export const HEAVY_PARTS = ['rocket','mortar','megabomb','airstrike','drone','sentry','c4','emp','gravity','sticky','paint'];
const heldCache=new Map(), worldCache=new Map();

function emitter(b,front,y,r,back,x=0) {
    b.cyl([x,y,(front+back)/2],r*.8,back-front,'steel');
    b.ring([x,y,front+.012],r,r*.64,.024,'frame');
    b.ring([x,y,front+.003],r*.96,r*.66,.006,'steel');
    b.cyl([x,y,front+.014],r*.60,.002,'inset');
    b.cyl([x,y,front+.012],r*.38,.001,'glow');
}
function optic(b,x,y,z) {
    b.box([x,y-.026,z],[.033,.012,.075],'frame');
    for(const s of [-1,1])b.box([x+s*.019,y,z],[.007,.044,.031],'frame');
    b.box([x,y+.022,z],[.043,.007,.034],'shell');
    b.box([x,y,z-.009],[.03,.035,.001],'lens',.0002);
    b.box([x,y,z-.008],[.002,.002,.001],'glow',.0002);
}
function chargeCell(b,x,y,z,l=.12) {
    b.box([x,y,z],[.029,.044,l],'frame',.004);
    b.box([x,y+.023,z],[.025,.006,l*.8],'ceramic',.001);
    b.box([x+Math.sign(x||1)*.015,y,z],[.003,.022,l*.75],'glow',.0007);
    for(const dz of [-l*.38,l*.38])b.box([x,y,z+dz],[.035,.05,.007],'steel',.001);
}
function held(id) {
    const b=new EquipmentMesh();
    if(['emp','gravity','sticky','paint'].includes(id)){grenade(b,id,true);return b.finish();}
    if(id==='megabomb') {
        b.grip();
        b.panel([[.043,.008],[.05,.055],[.027,.075],[-.17,.075],[-.207,.047],[-.198,.004],[-.055,-.008]],.078,'frame',0,.003);
        b.panel([[.026,.033],[.018,.074],[-.135,.074],[-.172,.055],[-.165,.027]],.084,'shell',0,.003);
        emitter(b,-.25,.033,.033,-.18);
        b.screen([0,.048,.054],.063,.043);
        optic(b,0,.085,-.09);
        b.vents(-.115,.042,4,.012,.088,.023);b.bolts([.022,-.156],.02,.087);
        b.part('lock',[.045,.038,-.012]);b.box([0,0,-.047],[.002,.007,.094],'glow',.001);b.part('root');
    } else if(id==='airstrike') {
        b.panel([[.035,-.037],[.035,.051],[.019,.066],[-.105,.06],[-.13,.036],[-.123,-.031]],.05,'frame',0,.003);
        b.panel([[.022,-.028],[.022,.049],[-.09,.049],[-.113,.029],[-.107,-.026]],.054,'shell',0,.003);
        b.screen([0,.012,.041],.047,.071);
        b.cyl([-.023,.035,-.137],.006,.086,'rubber');
        b.ring([-.023,.035,-.102],.009,.005,.012,'steel','z',16);
        for(let i=0;i<4;i++)b.box([.029,-.016,-.005-i*.022],[.007,.012,.012],'rubber',.001);
        b.box([0,-.04,-.042],[.043,.008,.12],'rubber');
        b.vents(-.04,.022,4,.016,.057,.018);b.bolts([.015,-.1],-.023,.057,.0025);
        for(const side of [-1,1])for(let i=0;i<7;i++)b.box([side*.03,-.018,.012-i*.016],[.004,.013,.006],'rubber',.001);
        for(const y of [-.022,-.004,.014])b.cyl([.02,y,.049],.0035,.003,'ceramic','z',.0035,12);
    } else if(id==='orbital') {
        b.grip();b.grip(-.17,-.025);
        b.panel([[.045,.025],[.032,.071],[-.25,.071],[-.28,.017],[-.08,-.008]],.064,'frame',0,.004);
        b.panel([[-.023,.039],[-.065,.09],[-.245,.09],[-.263,.035]],.074,'shell',0,.003);
        // Double-walled shallow paraboloid; the open dish faces -Z.
        b.lathe([0,.095,-.28],[[.018,.035],[.06,.026],[.105,.005],[.145,-.034],[.15,-.04],[.15,-.046],[.14,-.039],[.10,-.004],[.055,.016],[.018,.023],[.018,.035]],'ceramic','z',32);
        b.ring([0,.095,-.323],.153,.143,.012,'frame','z',32);
        b.cyl([0,.095,-.35],.013,.08,'steel');b.cyl([0,.095,-.388],.018,.004,'glow');
        for(const s of [-1,1])b.strut([s*.13,.095,-.31],[s*.013,.095,-.373],.004,'frame');
        b.cyl([0,.095,-.278],.027,.35,'steel','x');
        for(const s of [-1,1])b.box([s*.08,.075,-.215],[.012,.04,.095],'frame',.002);
        chargeCell(b,.05,.052,-.09);b.vents(-.055,.04,5,.026,.078);optic(b,0,.21,-.11);
    } else if(id==='mortar') {
        // Open barrel, finned cooling jacket and compact folded bipod.
        b.ring([0,.08,-.195],.043,.032,.75,'steel','z',24);
        b.ring([0,.08,-.555],.05,.033,.03,'frame','z',24);
        b.cyl([0,.08,.168],.043,.025,'frame');
        for(const z of [-.12,-.08,-.04])b.ring([0,.08,z],.05,.042,.012,'frame');
        b.box([0,.018,-.2],[.058,.034,.2],'shell',.004);b.grip(-.06);
        for(const s of [-1,1]) {
            b.strut([s*.035,.035,-.26],[s*.09,-.11,-.15],.009,'steel');
            b.box([s*.09,-.11,-.15],[.035,.013,.05],'rubber',.002);
            b.cyl([s*.043,.04,-.26],.018,.012,'frame','x');
        }
        b.cyl([0,-.025,.13],.095,.019,'shell','y',.095,24);
        b.ring([0,-.034,.13],.091,.065,.008,'rubber','y',24);
        b.box([-.062,.107,-.14],[.028,.023,.07],'frame');b.screen([-.065,.12,-.105],.025,.028);
        b.bolts([-.16,-.28],.021,.06);chargeCell(b,.048,.05,-.11,.09);
    } else if(id==='drone') {
        // Broad controller silhouette: two carved grips, inset landscape screen, dual sticks.
        b.box([0,.012,-.015],[.23,.066,.046],'frame',.008);
        b.box([0,.024,-.02],[.215,.058,.036],'shell',.006);
        for(const s of [-1,1]){
            b.box([s*.115,-.023,-.008],[.047,.11,.045],'rubber',.007,[0,0,s*.16]);
            b.cyl([s*.078,.002,.017],.019,.008,'inset');
            b.cyl([s*.078,.002,.027],.005,.018,'steel');
            b.cyl([s*.078,.002,.038],.012,.008,'rubber');
            b.cyl([s*.09,.065,-.059],.005,.092,'rubber');
            b.ring([s*.09,.065,-.02],.008,.004,.012,'steel');
            b.box([s*.09,.052,-.015],[.028,.024,.025],'frame');
        }
        b.screen([0,.027,.013],.108,.056);
        for(const s of [-1,1])for(let i=0;i<3;i++)b.cyl([s*.077+i*.008*s,.036,.019],.0028,.003,'ceramic','z',.0028,8);
        for(let i=0;i<4;i++)b.box([-.03+i*.02,-.018,.013],[.011,.004,.003],'glow',.0005);
        b.bolts([-.024,.003],-.035,.268);
        for(const side of [-1,1])for(let i=0;i<3;i++)b.box([side*.117,-.031-i*.013,.017],[.032,.003,.003],'frame',.0006);
    } else if(id==='rocket') {
        b.grip();b.grip(-.3,-.014);
        b.ring([0,.065,-.31],.052,.041,1.1,'frame','z',24);
        b.ring([0,.065,-.51],.056,.051,.48,'shell','z',24);
        b.ring([0,.065,-.857],.06,.041,.026,'steel','z',24);
        b.lathe([0,.065,.18],[[.042,-.03],[.057,-.03],[.075,.04],[.075,.05],[.064,.05],[.042,-.02],[.042,-.03]],'steel','z',24);
        b.ring([0,.065,.224],.079,.063,.012,'rubber','z',24);
        b.panel([[.09,.018],[.087,-.025],[-.1,-.028],[-.15,.015]],.088,'shell',0,.004);
        b.box([0,-.018,.12],[.092,.027,.16],'rubber',.004);
        b.box([-.055,.094,-.13],[.04,.025,.11],'frame');optic(b,-.073,.115,-.13);
        b.vents(-.43,.066,9,.033,.114,.03);b.bolts([-.34,-.68],.043,.116,.004);
        for(const s of [-1,1])b.box([s*.058,.075,-.58],[.002,.006,.18],'glow',.001);
        chargeCell(b,.067,.05,-.12,.13);
    } else if(id==='railgun') {
        b.grip();b.grip(-.32,-.01);
        b.panel([[.19,.07],[.16,.105],[-.28,.105],[-.36,.055],[-.32,.005],[-.08,.005],[.16,-.035],[.19,-.015]],.07,'frame',0,.004);
        b.panel([[.14,.07],[.13,.1],[-.23,.1],[-.27,.065],[-.21,.035],[.12,.038]],.078,'shell',0,.003);
        b.box([0,.022,.19],[.084,.115,.025],'rubber',.004);
        for(const s of [-1,1]) {
            b.panel([[-.27,.108],[-.36,.118],[-.94,.094],[-.998,.079],[-.998,.045],[-.92,.027],[-.33,.027]],.023,'shell',s*.045,.002);
            b.box([s*.037,.061,-.645],[.013,.025,.70],'steel',.002);
            b.box([s*.029,.063,-.64],[.003,.008,.70],'glow',.0007);
        }
        for(let i=0;i<7;i++) {
            const z=-.39-i*.075;
            b.box([0,.065,z],[.105,.083,.016],'frame',.003);
            b.box([0,.109,z],[.07,.005,.012],'glow',.0007);
            for(const s of [-1,1])b.box([s*.056,.065,z],[.006,.055,.014],'ceramic',.001);
        }
        b.ring([0,.061,-.987],.036,.022,.026,'steel','z',20);
        b.cyl([0,.061,-.967],.02,.002,'inset');
        chargeCell(b,.062,.057,-.13,.18);optic(b,0,.15,-.1);
        b.vents(-.055,.074,6,.026,.082);b.bolts([.12,-.24],.045,.083);
    } else if(id==='sentry') {
        b.panel([[-.225,-.23],[-.225,-.055],[-.19,-.02],[.17,-.02],[.195,-.06],[.195,-.23]],.19,'frame',0,.005);
        b.panel([[-.207,-.212],[-.207,-.065],[-.18,-.039],[.154,-.039],[.176,-.071],[.176,-.212]],.197,'shell',0,.004);
        b.box([0,-.015,-.088],[.035,.025,.21],'frame',.003);
        for(const z of [-.172,-.007])b.box([0,.005,z],[.025,.04,.022],'steel',.002);
        b.box([0,.022,-.09],[.036,.025,.15],'rubber',.003);
        for(const s of [-1,1]) {
            b.box([s*.101,-.13,-.02],[.009,.035,.28],'rubber',.003);
            for(const z of [-.15,.1])b.box([s*.102,-.052,z],[.009,.045,.028],'steel',.002);
            b.box([s*.107,-.15,-.08],[.002,.006,.12],'glow',.0007);
        }
        b.vents(-.005,-.075,6,.018,.208,.025);b.bolts([-.181,.148],-.195,.2,.005);
        b.box([0,-.235,-.02],[.19,.018,.39],'rubber',.004);
        for(const side of [-1,1]){
            for(const z of [-.196,.161])for(const y of [-.19,-.07])b.box([side*.099,y,z],[.019,.057,.042],'rubber',.004);
            for(let i=0;i<4;i++)b.box([side*.104,-.185,-.12+i*.065],[.008,.042,.014],'shell',.002);
        }
    } else if(id==='c4') {
        charge(b,true);
        b.box([.068,.034,.021],[.042,.07,.037],'frame',.004);
        b.box([.068,.039,.041],[.035,.052,.004],'shell',.002);
        b.cyl([.068,.055,.044],.009,.004,'rubber');
        b.box([.068,.02,.044],[.025,.006,.002],'glow',.0005);
        b.cyl([.068,.06,-.012],.003,.036,'steel');
        b.strut([.045,.026,-.012],[.057,.025,.018],.002,'rubber',8);
        for(const side of [-1,1])for(let i=0;i<6;i++)b.box([side*.063,.025,-.135+i*.026],[.005,.025,.009],'rubber',.001);
        for(const side of [-1,1])b.box([.068+side*.017,.066,.042],[.006,.025,.015],'steel',.001);
        b.box([.068,.079,.041],[.04,.006,.019],'steel',.001);
        b.screen([.068,.021,.045],.03,.023);
    }
    // Only the progress strip / blinking indicator needs a separate animated glow batch.
    if(id==='megabomb'||id==='c4'){
        b.parts.get('root:lens').push(...b.parts.get('root:glow'));
        b.parts.delete('root:glow');
    }
    return b.finish();
}

function grenade(b,id,detailed) {
    const n=detailed?28:12, cross=detailed?8:4;
    if(id==='emp') {
        b.lathe([0,.035,0],[[0,-.057],[.025,-.057],[.032,-.05],[.032,.04],[.026,.054],[0,.054]],'shell','y',n);
        b.cyl([0,.035,0],.0325,.066,'lens','y',.0325,n);
        for(const y of [-.003,.018,.039,.06])b.ring([0,y,0],.036,.031,.006,'steel','y',n);
        for(const s of [-1,1])b.box([s*.023,.025,0],[.014,.062,.058],'frame',.002);
        b.cyl([0,.092,0],.02,.008,'rubber','y',.02,n);
        b.box([0,.052,-.033],[.012,.025,.002],'glow',.0007);
        if(detailed){b.bolts([-.02,.02],.022,.061,.002);b.box([.019,.087,.012],[.014,.012,.04],'ceramic');}
    } else if(id==='gravity') {
        b.sphere([0,.035,0],.033,'lens',n,detailed?18:8);
        // Three non-coplanar cage hoops leave the suspended core visible.
        b.torus([0,.035,0],.046,.006,'frame',[0,0,0],n,cross);
        b.torus([0,.035,0],.046,.006,'steel',[Math.PI/2,0,0],n,cross);
        b.torus([0,.035,0],.046,.006,'shell',[0,Math.PI/2,0],n,cross);
        for(const s of [-1,1]) {
            b.cyl([s*.045,.035,0],.01,.013,'shell','x',.01,n);
            b.cyl([s*.052,.035,0],.006,.002,'glow','x',.006,n);
        }
        b.sphere([0,.035,-.031],.008,'glow',12,6);
    } else if(id==='sticky') {
        b.lathe([0,0,0],[[0,0],[.043,0],[.05,.006],[.05,.013],[.044,.018],[.043,.028],[.035,.043],[.02,.052],[0,.055]],'shell','y',n);
        b.ring([0,.006,0],.05,.023,.008,'rubber','y',n);
        b.ring([0,.021,0],.044,.04,.005,'steel','y',n);
        b.cyl([0,.053,0],.016,.006,'inset','y',.016,n);
        b.cyl([0,.057,0],.009,.003,'glow','y',.009,n);
        for(let i=0;i<(detailed?8:4);i++){const a=i*Math.PI*2/(detailed?8:4);b.box([Math.sin(a)*.039,.012,Math.cos(a)*.039],[.012,.014,.011],'frame',.001,[0,a,0]);}
        if(detailed)for(let i=0;i<12;i++){const a=i*Math.PI/6;b.cyl([Math.sin(a)*.024,.047,Math.cos(a)*.024],.002,.003,'steel','y',.002,8);b.box([Math.sin(a)*.037,.032,Math.cos(a)*.037],[.004,.011,.007],'inset',.0007,[0,a,0]);}
    } else {
        b.sphere([0,.033,0],.043,'shell',n,detailed?18:8,[1,1.03,1]);
        b.ring([0,.03,0],.045,.039,.019,'glow','y',n);
        b.ring([0,.064,0],.029,.017,.012,'frame','y',n);
        b.cyl([0,.072,0],.016,.008,'steel','y',.016,n);
        b.ring([0,.079,0],.021,.009,.01,'rubber','y',n);
        for(let i=0;i<6;i++){const a=i*Math.PI/3;b.cyl([Math.cos(a)*.025,.071,Math.sin(a)*.025],.003,.005,'inset','y',.003,8);}
        if(detailed){b.box([.032,.044,0],[.014,.067,.021],'frame',.002,[0,0,-.25]);b.bolts([0],.06,.082,.003);}
    }
}

function charge(b,carried=false) {
    const z=carried?-.07:0, w=carried?.12:.18, l=carried?.20:.28, h=carried?.05:.08;
    b.box([0,h/2,z],[w,h,l],'shell',.006);
    b.box([0,.005,z],[w+.004,.01,l+.002],'rubber',.002);
    for(const dz of [-l*.32,l*.32])b.box([0,h/2+.001,z+dz],[w+.006,h+.004,.018],'frame',.002);
    b.box([0,h+.005,z],[w*.58,.012,l*.34],'frame',.002);
    b.box([0,h+.012,z],[w*.42,.003,l*.22],'inset',.001);
    for(let i=0;i<3;i++)b.box([-.018+i*.014,h+.014,z-.008],[.007,.002,.025],'ceramic',.0004);
    b.bolts([z-l*.38,z+l*.38],h*.4,w+.007,.003);
    b.part('blink',[w*.28,h+.009,z+l*.12]);b.sphere([0,0,0],.005,'glow',12,8);b.part('root');
    if(carried)for(let i=0;i<4;i++)b.box([-.04+i*.026,h+.002,z-l*.4],[.013,.004,.013],'rubber',.001);
}

function projectile(b,kind) {
    const small=kind==='rocket'||kind==='mortar', down=!small;
    const length=kind==='megabomb'?3.5:kind==='airstrike'?1.6:kind==='rocket'?.7:.35;
    const r=kind==='megabomb'?.45:kind==='airstrike'?.2:.06, n=small?12:20;
    
    // Build nose-up and orient the whole static batch for falling bombs.
    b.part('hull');
    b.lathe([0,0,0],[[0,-length*.42],[r*.65,-length*.42],[r,-length*.27],[r,length*.18],[r*.85,length*.31],[r*.43,length*.44],[0,length*.5]],'shell','y',n);
    b.ring([0,-length*.24,0],r*1.02,r*.86,length*.035,'frame','y',n);
    b.ring([0,length*.19,0],r*1.005,r*.89,length*.025,'glow','y',n);
    b.ring([0,-length*.37,0],r*.76,r*.46,length*.035,'steel','y',n);
    for(let i=0;i<4;i++) {
        const a=i*Math.PI/2;
        // Swept, tapered stabilisers rather than rectangular slabs.
        const shape=new EquipmentMesh();
        shape.panel([[r*.6,-length*.19],[r*1.52,-length*.35],[r*1.52,-length*.5],[r*.62,-length*.42]],r*.1,'frame',0,small?0:.002);
        const g=shape.finish().batches[0].geometry;g.rotateY(a);b.add(g,'frame');
    }
    const built=b.finish();
    if(down)for(const batch of built.batches)batch.geometry.rotateX(Math.PI);
    // Flatten the static hull node into root; flame remains separately animatable.
    for(const batch of built.batches)batch.node='root';built.nodes=[];
    if(kind==='rocket') {
        const flame=new EquipmentMesh();flame.part('flame',[0,-length*.45,0]);
        flame.lathe([0,0,0],[[0,-.2],[.025,-.05],[.037,0],[0,.015]],'glow','y',10);
        const f=flame.finish();built.batches.push(...f.batches);built.nodes.push(...f.nodes);
    }
    return built;
}

function world(kind) {
    const b=new EquipmentMesh();
    if(['rocket','mortar','megabomb','airstrike'].includes(kind))return projectile(b,kind);
    if(['emp','gravity','sticky','paint'].includes(kind)){grenade(b,kind,false);return b.finish();}
    if(kind==='c4'){charge(b);return b.finish();}
    if(kind==='drone') {
        b.box([0,.15,0],[.19,.065,.23],'frame',.013);
        b.panel([[.105,.156],[.075,.20],[-.075,.20],[-.125,.17],[-.103,.145]],.20,'shell',0,.006);
        for(const x of [-1,1])for(const z of [-1,1]){
            b.strut([x*.07,.15,z*.07],[x*.215,.17,z*.215],.016,'frame',12);
            b.cyl([x*.215,.174,z*.215],.029,.035,'frame','y',.025,16);
            b.cyl([x*.215,.195,z*.215],.014,.012,'shell','y',.014,12);
            b.ring([x*.215,.17,z*.215],.03,.024,.008,'frame','y',16);
            for(let j=0;j<4;j++)b.box([x*.215,.178,z*.215+(j-1.5)*.01],[.035,.003,.004],'inset',.0005);
        }
        b.cyl([0,.083,0],.045,.18,'shell','z',.045,16);
        b.box([0,.12,0],[.06,.035,.10],'frame',.004);
        for(const s of [-1,1]) {
            b.strut([s*.075,.14,-.07],[s*.11,.01,-.09],.009,'frame');
            b.strut([s*.075,.14,.07],[s*.11,.01,.09],.009,'frame');
            b.box([s*.11,.009,0],[.018,.018,.23],'frame',.003);
        }
        b.box([0,.16,-.123],[.079,.026,.01],'inset',.003);
        b.box([0,.202,.01],[.11,.006,.115],'inset',.003);
        for(let j=0;j<5;j++)b.box([0,.206,-.03+j*.019],[.085,.003,.009],'shell',.001);
        for(const side of [-1,1])for(const z of [-.065,.065])b.cyl([side*.07,.2,z],.005,.003,'frame','y',.005,8);
        b.part('light',[0,.16,-.13]);b.cyl([0,0,0],.013,.006,'glow','z',.013,12);b.part('root');
        let i=0;for(const x of [-1,1])for(const z of [-1,1]){
            b.part('rotor'+i++,[x*.215,.205,z*.215]);
            b.panel([[-.095,-.002],[-.022,-.004],[.085,-.003],[.102,.001],[.018,.005],[-.084,.004]],.022,'steel',0,.001);
        }
    } else if(kind==='sentry') {
        for(let i=0;i<3;i++) {
            const a=i*Math.PI*2/3, x=Math.sin(a),z=Math.cos(a);
            b.strut([x*.07,.78,z*.07],[x*.36,.04,z*.36],.024,'frame',12);
            b.box([x*.36,.025,z*.36],[.13,.05,.12],'rubber',.009,[0,a,0]);
            b.strut([0,.42,0],[x*.25,.27,z*.25],.012,'frame',10);
        }
        b.cyl([0,.77,0],.10,.08,'frame','y',.08,20);
        b.part('head',[0,1.02,0]);
        b.panel([[.16,-.12],[.18,.02],[.12,.15],[-.12,.15],[-.21,.06],[-.18,-.11]],.28,'shell',0,.009);
        b.box([0,-.14,0],[.18,.05,.20],'frame',.005);
        b.cyl([0,-.12,0],.095,.20,'frame','x',.095,20);
        b.ring([0,.012,-.335],.045,.027,.25,'frame');
        b.ring([0,.012,-.455],.049,.029,.02,'steel');
        b.box([0,.14,-.005],[.23,.025,.22],'frame',.004);
        for(const s of [-1,1])for(let j=0;j<4;j++)b.box([s*.147,.05,.08-j*.042],[.004,.04,.018],'frame',.001);
        b.vents(.08,.05,4,.042,.30,.045);
        b.bolts([-.11,.10],-.065,.30,.008);
        for(const side of [-1,1])b.box([side*.143,-.035,-.02],[.012,.02,.21],'rubber',.002);
        b.ring([0,.012,-.34],.054,.044,.035,'steel','z',20);
        b.part('eye',[.075,.08,-.19],'head');b.cyl([0,0,0],.025,.014,'glow','z',.025,16);
    }
    return b.finish();
}

// The tennis-ball gun: the Comet launcher made simple — a shorter, wider tube, a hopper of balls on top, a shoulder
// pad; no optic, vents or cells. Not one of the heavy weapons: main.js holds it as it holds them.
export const BALL_GUN = {label:'B01 · Lob',finish:0xd8d3bd,muzzle:[0,.065,-.66],sight:[0,.13,-.14],hold:'shoulder'};
let ballGunBuilt=null;
export function makeBallGun(glow) {
    if(!ballGunBuilt) {
        const b=new EquipmentMesh();
        b.grip();b.grip(-.28,-.014);
        b.ring([0,.065,-.3],.058,.047,.72,'frame','z',24);
        b.ring([0,.065,-.645],.068,.047,.05,'steel','z',24);
        b.cyl([0,.065,.075],.064,.07,'rubber','z',.06,24);b.cyl([0,.065,.112],.06,.006,'inset','z',.06,24);   // the back shut: a pad for the shoulder
        b.box([0,-.018,.02],[.09,.027,.17],'rubber',.004);
        b.cyl([0,.14,-.14],.048,.11,'shell','y');
        b.ring([0,.198,-.14],.052,.043,.012,'frame','y');
        b.sphere([-.016,.2,-.15],.026,'glow');b.sphere([.018,.196,-.126],.026,'glow');
        for(const s of [-1,1])b.box([s*.061,.075,-.42],[.002,.006,.2],'glow',.001);
        ballGunBuilt=b.finish();
    }
    return assembleEquipment(ballGunBuilt,BALL_GUN,'ballgun',glow);
}
export function makeHeavy(id,glow) {
    if(!Object.hasOwn(HEAVY_DESIGNS,id))throw new RangeError('Unknown heavy equipment: '+id);
    if(!heldCache.has(id))heldCache.set(id,held(id==='bomber'?'drone':id));
    return assembleEquipment(heldCache.get(id),HEAVY_DESIGNS[id],id,glow);
}
export function heavyPart(kind,glow) {
    if(!HEAVY_PARTS.includes(kind))throw new RangeError('Unknown heavy part: '+kind);
    if(!worldCache.has(kind))worldCache.set(kind,world(kind));
    const g=assembleEquipment(worldCache.get(kind),HEAVY_DESIGNS[kind],kind,glow);
    delete g.userData.hold;delete g.userData.muzzle;delete g.userData.sight;
    if(kind==='sentry')g.userData.muzzle=[0,.012,-.465]; // head-local space
    return g;
}
