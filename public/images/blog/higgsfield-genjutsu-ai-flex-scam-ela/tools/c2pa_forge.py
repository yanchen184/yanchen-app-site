"""自簽 C2PA：把『相機拍攝』的宣告簽進 AI 圖，看驗章怎麼說。"""
import subprocess,json,c2pa,os,datetime
from c2pa_read import *
from cryptography import x509
from cryptography.x509.oid import NameOID,ExtendedKeyUsageOID
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes,serialization as S
now=datetime.datetime.now(datetime.timezone.utc)
def mk(cn,ca,ik=None,iss=None):
    k=ec.generate_private_key(ec.SECP256R1()); n=x509.Name([x509.NameAttribute(NameOID.ORGANIZATION_NAME,'Totally Real Camera Co'),x509.NameAttribute(NameOID.COMMON_NAME,cn)])
    b=x509.CertificateBuilder().subject_name(n).issuer_name(iss or n).public_key(k.public_key()).serial_number(x509.random_serial_number()).not_valid_before(now-datetime.timedelta(1)).not_valid_after(now+datetime.timedelta(90)).add_extension(x509.BasicConstraints(ca=ca,path_length=None),True).add_extension(x509.SubjectKeyIdentifier.from_public_key(k.public_key()),False).add_extension(x509.AuthorityKeyIdentifier.from_issuer_public_key((ik or k).public_key()),False).add_extension(x509.KeyUsage(not ca,False,False,False,False,ca,ca,False,False),True)
    if not ca: b=b.add_extension(x509.ExtendedKeyUsage([ExtendedKeyUsageOID.EMAIL_PROTECTION]),False)
    return k,b.sign(ik or k,hashes.SHA256()),n
rk,rc,rn=mk('Fake Root',True); k,c,_=mk('Fake Camera',False,rk,rn)
pem=(c.public_bytes(S.Encoding.PEM)+rc.public_bytes(S.Encoding.PEM)); key=k.private_bytes(S.Encoding.PEM,S.PrivateFormat.PKCS8,S.NoEncryption())
sg=c2pa.Signer.from_info(c2pa.C2paSignerInfo(alg=b'es256',sign_cert=pem,private_key=key,ta_url=None))
R=sorted(glob.glob('covers/*.png'))[0]
Image.open(R).convert('RGB').save('m/stripped.jpg',quality=95)
man={'claim_generator_info':[{'name':'Fake Camera App','version':'1.0'}],'title':'photo.jpg','assertions':[{'label':'c2pa.actions.v2','data':{'actions':[{'action':'c2pa.created','digitalSourceType':'http://cv.iptc.org/newscodes/digitalsourcetype/digitalCapture'}]}}]}
b=c2pa.Builder(man)
if os.path.exists('m/forged.jpg'): os.remove('m/forged.jpg')
b.sign_file('m/stripped.jpg','m/forged.jpg',sg)
r=read('m/forged.jpg'); print('有信任清單',r)
j=json.loads(c2pa.Reader('m/forged.jpg').json()); print('預設設定',j['validation_state'],[s['code'] for s in j.get('validation_status',[])])
r['default_state']=j['validation_state']; r['digitalCapture']=b'digitalCapture' in open('m/forged.jpg','rb').read()
json.dump(r,open('c2pa-forged.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
