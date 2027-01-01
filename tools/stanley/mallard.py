"""Stanley • mallard flight trial, built against the game's shared bird generator."""
from pathlib import Path
src=Path(__file__).resolve().parents[1]/'birds/make.py'
code=src.read_text()
# Keep the bind pose and joint indices compatible with the existing anatomy.
for a,b in [('72,15','64,14'),('34,8','19,6'),('10,5','6,3'),("'far':256","'far':128"),('15,9','23,13'),('10,6','9,6'),('(6,4)','(4,3)'),("else 6;nq","else 5;nq"),("'high':7,'distance':5,'far':3","'high':10,'distance':4,'far':2"),("ns={'high':10,'distance':7,'far':4}","ns={'high':10,'distance':7,'far':3}"),('for x in ta+[np.pi]:','for x in ([] if lod=="far" else ta+[np.pi]):'),("if web:","if web:"),("a=np.linspace(0,1,9);","a=np.linspace(0,1,9);")]:
    if a!=b:
        assert code.count(a)==1,a
        code=code.replace(a,b)
code=code.replace('lerp(ch*.72,S*.478,ss(0,.8,g))','lerp(ch*.41,S*.478,ss(0,.95,g))').replace('lerp(1.34,.20,g**.80)','lerp(1.28,.20,g**.55)').replace('lerp(.34,-.135,g)','lerp(.42,-.135,g)')
lib={'__file__':str(src),'__name__':'mallard'}
exec(compile(code,str(src),'exec'),lib)
globals().update({k:v for k,v in lib.items() if not k.startswith('_')})
def drake(o,lod):
    T,J,M,W,E=build(o,lod)
    # Close the sides of each paired feather and both wing edges.
    for i in range(0,len(W.P),2):
        edges={}
        for tri in W.I[i]:
            for a,b in zip(tri,np.roll(tri,-1)):
                if (b,a) in edges:del edges[b,a]
                else:edges[a,b]=1
        n=len(W.P[i])
        W.I.append(A([t for a,b in edges for t in [(b,a,b+n),(a,a+n,b+n)]]))
    span=max(abs(p[:,2]).max() for p in W.P)
    for p in W.P:p[:,2]*=.45/span
    # Two recurved central drake feathers sweeping up over the rump.
    if lod!='far':
        for side in (-1,1):
            q=np.linspace(0,1,22 if lod=='high' else 10)
            a=q*4.52-.32
            p=[[.156+.037*np.sin(t),.167+.027*(1-np.cos(t))+.004*(1-e*e),side*(.008+.004*u)+e*.008*(1-u**4)] for t,u in zip(a,q) for e in (-1,0,1)]
            for b in [0,1]:
                M.add(A(p)-[0,.001*b,0],uv('body',np.full(len(p),.053),np.full(len(p),.37)),[('Tail',1)],grid(len(q),3,b))
    print(lod,[len(m.done()[-1]) for m in (M,E,W)],J['Tail'])
    return T,J,M,W,E
lib['build']=drake
DUCK[0]=[.211,.184,.211,.176,.011]
o=SP['mallard'].copy()
P=paint('mallard',o,profile(o))
for lod in ['high','distance','far']:gltf('mallard',o,lod,P,AN+'Mallard_'+lod+'.glb')
