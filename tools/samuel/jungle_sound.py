# Jungle background sounds (dawn, day, dusk), made from noise and tones. Replaced by recordings as soon as amb_jungle_* in sounds/index.json points at them.
# Run from the repo root: python3 -B tools/samuel/jungle_sound.py   Needs NumPy and ffmpeg.
import numpy as np,json,subprocess,os,tempfile
SR=44100;T=34;N=SR*T;t=np.arange(N)/SR;f=np.fft.rfftfreq(N,1/SR)
def band(rng,c,w):  # noise around c Hz that closes on itself
    return norm(np.fft.irfft(np.fft.rfft(rng.standard_normal(N))*np.exp(-.5*((f-c)/w)**2),N))
def norm(x):return x/np.sqrt(np.mean(x*x))
def slow(rng,hz):x=np.fft.irfft(np.fft.rfft(rng.standard_normal(N))*(f<hz),N);return .5+.5*np.tanh(norm(x))
def room(x,rng,wet):  # the forest answers: short diffuse tail
    n=int(1.6*SR);ir=np.zeros((2,N));e=np.exp(-np.arange(n)/SR*4.2)
    for c in(0,1):ir[c,:n]=rng.standard_normal(n)*e;ir[c,:int(.02*SR)]=0
    F=np.fft.rfft(ir)*(1/(1+(f/2600)**2));F/=np.sqrt(np.mean(np.abs(F)**2));return x+wet*np.fft.irfft(np.fft.rfft(x)*F,N)
def put(o,s,at,pan,g):
    i=(int(at*SR)+np.arange(len(s)))%N;o[0][i]+=s*g*np.sqrt(.5-.5*pan);o[1][i]+=s*g*np.sqrt(.5+.5*pan)
def note(f0,f1,d,vib=0,vf=0,h=(1,.12,.04)):
    n=int(d*SR);u=np.arange(n)/n;ph=2*np.pi*np.cumsum(f0*(f1/f0)**u+vib*np.sin(2*np.pi*vf*u*d))/SR
    return sum(a*np.sin(ph*(k+1))for k,a in enumerate(h))*np.sin(np.pi*np.clip(u,0,1))**.7
def make(kind,seed):
    r=np.random.default_rng(seed);o=np.zeros((2,N));day=kind=='day'
    for c in(0,1):o[c]+=.040*norm(np.fft.irfft(np.fft.rfft(r.standard_normal(N))*np.exp(-(f/900)**.8)*(f>60),N))*(.7+.6*slow(r,.12))
    # insects: rasps with their own beat, each from its own side
    bugs=[(4300,170,57,.030,-.6),(5600,240,83,.022,.5),(7100,300,112,.012,.1)]if day else[(2850,60,17,.022,-.5),(3900,90,24,.020,.6),(4700,110,31,.016,.0),(6100,160,44,.008,-.2)]
    for c0,w,rate,g,p in bugs:
        k=round(rate*T)/T;am=np.clip(np.sin(2*np.pi*k*t+2*np.sin(2*np.pi*round(.23*T)/T*t)),0,1)**1.5;s=band(r,c0,w)*am*slow(r,.10 if day else .25)
        o[0]+=s*g*np.sqrt(.5-.5*p);o[1]+=s*g*np.sqrt(.5+.5*p)
    b=np.zeros((2,N))
    if not day: # frogs: each one keeps its own time
        for _ in range(7):
            fr=r.uniform(950,2300);gap=r.uniform(1.1,3.2);p=r.uniform(-.9,.9);g=r.uniform(.010,.030);at=r.uniform(0,gap);two=r.random()<.5
            while at<T-.5:
                put(b,note(fr,fr*1.18,.07),at,p,g)
                if two:put(b,note(fr*1.1,fr*1.32,.06),at+.12,p,g*.9)
                at+=gap*r.uniform(.92,1.1)
        for at in np.arange(1,T-2,r.uniform(5,7)): # a big one in the water
            for q in range(3):put(b,note(150,128,.20,h=(1,.7,.5,.3,.2)),at+q*.34,.4,.018)
    for _ in range(9 if day else 12 if kind=='dawn'else 4):
        at=r.uniform(0,T-3);p=r.uniform(-1,1);g=r.uniform(.006,.020);k=r.integers(4)
        if k==0: # falling whistle
            for q in range(r.integers(4,8)):put(b,note(2700*.90**q,2350*.90**q,.20),at+q*.24,p,g)
        elif k==1: # slow two-note flute
            put(b,note(1180,1240,.42,8,6),at,p,g);put(b,note(1560,1470,.60,10,6),at+.52,p,g)
        elif k==2: # quick trill
            for q in range(14):put(b,note(3300,2900,.045),at+q*.062,p,g*.7)
        else: # rising question
            for q in range(3):put(b,note(1700,2250,.17),at+q*.42,p,g)
    b=np.stack([room(b[0],r,.55),room(b[1],r,.55)]);o+=b
    # drops off the leaves
    for _ in range(60):put(o,note(r.uniform(900,2600),r.uniform(700,1500),.018),r.uniform(0,T),r.uniform(-1,1),r.uniform(.002,.010))
    return o*(.085/np.sqrt(np.mean(o*o)))
ix=json.load(open('sounds/index.json'))
for kind,seed in(('dawn',3),('day',7),('dusk',12)):
    o=np.clip(make(kind,seed),-.98,.98);d=tempfile.mkdtemp();w=d+'/a.raw';m=d+'/a.mp3';(o.T*32767).astype('<i2').tofile(w)
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','2','-i',w,'-b:a','128k',m],check=True);b=open(m,'rb').read();n=f'amb_jungle_{kind}';open(f'sounds/{n}.bin','wb').write(b);ix[n]=[[n+'.bin',0,len(b)]];print(n,len(b),round(float(np.abs(o).max()),2))
json.dump(ix,open('/tmp/w/ix.json','w'))
raw=open('sounds/index.json').read()
add=','.join(json.dumps(k,)+':'+json.dumps(ix[k],separators=(',',':'))for k in ix if k.startswith('amb_jungle'))
if 'amb_jungle_day'not in raw:
    raw=raw.rstrip();assert raw.endswith('}');open('sounds/index.json','w').write(raw[:-1].rstrip()+','+add+'}')
else:json.dump(ix,open('sounds/index.json','w'),separators=(',',':'))
