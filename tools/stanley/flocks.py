"""Stanley • preserve the existing species rigs while adding closed feather edges and scale-correct spans."""
from pathlib import Path
import runpy
source=Path(__file__).with_name('mallard.py')
exec(compile(source.read_text().split("lib['build']=drake")[0],str(source),'exec'))
def flight(o,lod):
    T,J,M,W,E=build(o,lod)
    for i in range(0,len(W.P),2):
        edges=set()
        for tri in W.I[i]:
            for a,b in zip(tri,np.roll(tri,-1)):
                if (b,a) in edges:edges.remove((b,a))
                else:edges.add((a,b))
        n=len(W.P[i])
        W.I.append(A([t for a,b in sorted(edges) for t in [(b,a,b+n),(a,a+n,b+n)]]))
    edge=max(abs(p[:,2]).max() for p in W.P)
    for p in W.P:
        d=abs(p[:,2])/edge
        p[:,2]*=o['span']/2/edge
        p[:,0]+=d**3*o['ch']*(.25 if o.get('slim') else .08)
    if name=='grouse' and lod!='far':
        for side in [-1,1]:
            for i in range(9):
                x,y,z=J['Neck2'];a=i/8
                points=[[x+.009+.045*a+.018*q+.008*r,y+.02-.029*a-.036*q,side*(.022+.019*q-.006*a+.002*(1-r*r))] for q in (0,.55,1) for r in (-1,0,1)]
                M.add(points,uv('body',np.full(9,.57),np.full(9,.43)),[('Neck2',1)],grid(3,3,side<0))
    print(name,lod,[len(v.done()[-1]) for v in (M,E,W)],flush=True)
    return T,J,M,W,E
lib['build']=flight
for name,span in dict(canada=150,grouse=57,teal=56,woodduck=70,blackduck=91,pintail=86,snow=138,dove=45,egyptian=140,yellowbill=88).items():
    o=dict(SP[name],span=span/100)
    P=paint(name,o,profile(o))
    for lod in ('high','distance','far'):gltf(name,o,lod,P,AN+o['f']+'_'+lod+'.glb')
