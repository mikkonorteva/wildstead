import test from 'node:test';
import assert from 'node:assert/strict';
import { createHeldDetailCache } from '../src/held-detail-cache.js';

test('detail assets are lazy; multiple requests share one load and refresh the current view', async () => {
    let calls=0, finish, refreshed=0;
    const cache=createHeldDetailCache(()=>{calls++;return new Promise(resolve=>finish=resolve);});
    cache.subscribe(()=>refreshed++);
    assert.equal(calls,0);assert.equal(cache.state,'idle');
    assert.equal(cache.get('pistol'),null);assert.equal(cache.get('shotgun'),null);
    const ready=cache.ready();await Promise.resolve();assert.equal(calls,1);
    const pistol={name:'pistol'},shotgun={name:'shotgun'};finish([pistol,shotgun]);await ready;
    assert.equal(cache.get('pistol'),pistol);assert.equal(cache.get('shotgun'),shotgun);
    assert.equal(cache.get('rod'),null);assert.equal(refreshed,1);assert.equal(calls,1);
});
test('failed optional FPS load leaves world fallback available without retry storms',async()=>{
    let errors=0,calls=0,refreshes=0;
    const cache=createHeldDetailCache(()=>{calls++;throw new Error('missing pack');},()=>errors++);
    cache.subscribe(()=>refreshes++);cache.get('pistol');await cache.ready();
    for(let i=0;i<30;i++)assert.equal(cache.get('pistol'),null);
    assert.equal(cache.state,'failed');assert.equal(calls,1);assert.equal(errors,1);assert.equal(refreshes,0);
});
test('a destroyed or replaced view can unsubscribe before detail load finishes',async()=>{
    let refreshed=0;const cache=createHeldDetailCache(()=>[]);
    const unsubscribe=cache.subscribe(()=>refreshed++);unsubscribe();await cache.ready();
    assert.equal(refreshed,0);
});
