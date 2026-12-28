"""極小的 GLB 讀寫。"""
import json, struct, numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); return j,b[28+n:] if len(b)>20+n else b''
def acc(j,b,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); c=NC[a['type']]; t=CT[a['componentType']]
    st=v.get('byteStride') or c*np.dtype(t).itemsize
    if st==c*np.dtype(t).itemsize: return np.frombuffer(b,t,a['count']*c,o).reshape(-1,c)
    return np.stack([np.frombuffer(b,t,c,o+k*st) for k in range(a['count'])])
