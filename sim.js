// Dimensionless models. No DOM, so they can be tested.
export function orbit(mass = 1, steps = 6000, dt = .01){
  const bodies = [[1,1],[1.7,1.05],[2.6,.95]].map(([r,k]) => [r,0,0,k*Math.sqrt(mass/r)]);
  const acc = (x,y) => { const d = Math.hypot(x,y)**3; return [-mass*x/d, -mass*y/d]; };
  const frames = [];
  for(let i=0;i<steps;i++){
    frames.push(bodies.map(b => [...b]));
    for(const b of bodies){                 // velocity Verlet
      const [ax,ay] = acc(b[0],b[1]);
      b[0] += b[2]*dt + ax*dt*dt/2; b[1] += b[3]*dt + ay*dt*dt/2;
      const [cx,cy] = acc(b[0],b[1]);
      b[2] += (ax+cx)*dt/2; b[3] += (ay+cy)*dt/2;
    }
  }
  return frames;
}
export const energy = ([x,y,vx,vy], mass = 1) => (vx*vx+vy*vy)/2 - mass/Math.hypot(x,y);

export function ecosystem(birth = 1, steps = 6000, dt = .01){   // Lotka-Volterra, RK4
  const f = ([x,y]) => [birth*x - .5*x*y, .25*x*y - .75*y];
  const add = (s,k,h) => [s[0]+k[0]*h, s[1]+k[1]*h];
  let s = [4,1]; const frames = [];
  for(let i=0;i<steps;i++){
    frames.push(s);
    const a = f(s), b = f(add(s,a,dt/2)), c = f(add(s,b,dt/2)), d = f(add(s,c,dt));
    s = [0,1].map(j => s[j] + dt*(a[j]+2*b[j]+2*c[j]+d[j])/6);
  }
  return frames;
}
export const invariant = ([x,y], birth = 1) => .25*x - .75*Math.log(x) + .5*y - birth*Math.log(y);

export const wave = (x,y,t,freq) => [-1,1].reduce((s,side) =>
  s + Math.sin(freq*Math.hypot(x-side, y) - 4*t), 0) / 2;
