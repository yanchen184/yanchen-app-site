"""讀 C2PA 並用官方信任清單驗章。trust.pem 取自 c2pa-org/conformance-public 的 C2PA-TRUST-LIST.pem。"""
import c2pa,json,shutil,zipfile,os,subprocess,sys,glob,io
from PIL import Image
T='m'; os.makedirs(T,exist_ok=True)
TRUST=open('trust.pem',encoding='utf-8').read()
CTX=c2pa.Context(c2pa.Settings.from_dict({'trust':{'trust_anchors':TRUST},'verify':{'verify_trust':True}}))
def read(p):
    b=open(p,'rb').read(); raw=dict(bytes_c2pa=b'c2pa' in b,bytes_iptc=b'trainedAlgorithmicMedia' in b)
    try:
        j=json.loads(c2pa.Reader(p,context=CTX).json()); m=j['manifests'][j['active_manifest']]
        return dict(state=j.get('validation_state'),issuer=(m.get('signature_info')or{}).get('issuer'),codes=[s['code'] for s in j.get('validation_status',[])],**raw)
    except Exception as e: return dict(state='無標記' if 'ManifestNotFound' in repr(e) or 'JumbfNotFound' in repr(e) else 'ERR '+repr(e)[:80],**raw)
