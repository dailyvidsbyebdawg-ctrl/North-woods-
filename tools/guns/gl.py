import gzip,json,struct,numpy as np
def rd(f):
    d=open(f,'rb').read()
    if d[:2]==b'\x1f\x8b': d=gzip.decompress(d)
    n=struct.unpack('<I',d[12:16])[0];return json.loads(d[20:20+n]),d[20+n+8:]
T={5126:np.float32,5123:np.uint16,5125:np.uint32};C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(j,b,i):
    A=j['accessors'][i];v=j['bufferViews'][A['bufferView']];c=C[A['type']]
    return np.frombuffer(b,T[A['componentType']],A['count']*c,v.get('byteOffset',0)+A.get('byteOffset',0)).reshape(A['count'],c)
