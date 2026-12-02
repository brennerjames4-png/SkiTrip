import json,re,unicodedata
import pathlib; R=pathlib.Path(__file__).resolve().parent.parent; DATA=R/'regions/campiglio-dolomiti'; RAW=DATA/'raw'  # Campiglio's region folder (Phase 1 makes the slug an argument)
D=json.load(open(DATA/'data.json'))
FM={1:('NERA FOLGARIDA','K'),2:('AZZURRA','B'),3:('BELVEDERE','R'),4:('SPOLVERINO','R'),5:('PROVETTI','K'),6:('MALGHETTO','B'),7:('PANORAMICA','B'),8:('BRENZI','R'),9:('DELLE ROCCE','R'),10:('MALGHETTE','R'),11:('ORSO BRUNO','R'),12:('BUSA DEL VIGO','R'),13:('SKIWEG BRENZI','B'),14:('MALGHET AUT 1','B'),140:('MALGHET AUT 2','B'),15:('CASINA','B'),16:('MASTELLINA','B'),18:('SKIWEG MALGHET AUT','B'),19:('PANCIANINA','B'),20:('DOSS DELLA PESA','R'),21:('DOSS DELLA PESA FACILE','B'),22:('SGHIRLAT','B'),23:('PANCIANA','R'),24:('SKIWEG PANCIANA','B'),25:('ORTI','K'),26:('NERA MARILLEVA','K'),27:('BIANCANEVE','B'),28:('SKIWEG ALBARE','B'),29:('OMETTO 1','B'),30:('OMETTO 2','B'),31:('CAMPO PRIMI PASSI','B'),32:('MASTELLISSIMA','R'),33:('STADIO SLALOM','K'),34:('BAMBY','B'),35:('SKIWEG ORTI','B'),36:('SKIWEG MASTELLISSIMA','R'),37:('LITTLE GRIZZLY','K'),38:('SNOWPARK MARILLEVA','P'),39:('SKIWEG MALGHETTO','B')}
PZ={100:('TULOT','K'),101:('RODODENDRO','R'),102:('COMPETITION','K'),103:('GRUAL NERA','K'),104:('GRUAL ROSSA','R'),105:('VALAGOLA','R'),106:('MANDREL','R'),107:('CIOCA 1','R'),108:('CIOCA 2','R'),109:('FOSSADEI','B'),110:('CAMPO SCUOLA','B'),111:('CLUMP','B'),112:('BRENTA','R'),113:('VARIANTE RODODENDRO - CIOCA 2','K'),114:('SKIWEG FOSSADEI - RODODENDRO','B'),115:('VARIANTE RODODENDRO - FOSSADEI','B'),116:('BRENTA RACE','R'),117:('VARIANTE TULOT','K'),118:('SKIWEG FOSSADEI - CIOCA 2','B'),119:('CAMPO PRIMI PASSI','B')}
CA={45:('GENZIANA','R'),46:('GENZIANA BASSA','R'),47:('VARIANTE GENZIANA','R'),48:('FIOCCO DI NEVE','R'),49:('ZELEDRIA','B'),50:('PRADALAGO FACILE','B'),51:('LARICI','B'),52:('PRADALAGO PROVETTI','R'),53:('PRADALAGO DIRETTA','R'),54:('MALGA ZELEDRIA - FORTINI','B'),55:('BELVEDERE','B'),56:('SKIWEG CAMPIGLIO','B'),57:('AMAZZONIA','K'),60:('GRAFFER','B'),61:('CORNA ROSSA','R'),62:('URSUS SNOWPARK','P'),63:('CIMA GROSTE','R'),64:('LAME','R'),65:('VAGLIANA','R'),66:('POZZA VECIA','B'),70:('SPINALE DIRETTISSIMA','K'),71:('BOCH','B'),72:('VARIANTE BOCH','R'),73:('SPINALE DIRETTA','R'),74:("NUBE D'ORO",'K'),75:('VARIANTE MARCHI','K'),76:("NUBE D'ARGENTO",'B'),77:('FORTINI','R'),78:('SKIWEG FORTINI','B'),79:('GROTTE','B'),85:('5 LAGHI','B'),86:('5 LAGHI VARIANTE 1','K'),87:('CANALINO 5 LAGHI','K'),88:('FIS 3 TRE','R'),89:('NAMBINO','R'),90:('PANCUGOLO','K'),91:('MIRAMONTI','K'),92:('SKIWEG PATASCOSS','B'),93:('CENTENARIO','R'),94:('PATASCOSS','R')}
def norm(t):
    t=unicodedata.normalize('NFKD',t).encode('ascii','ignore').decode().upper()
    t=re.sub(r'[^A-Z0-9 ]',' ',t);return re.sub(r'\s+',' ',t).strip()
tabs={'Folgarida':FM,'Marilleva':FM,'Pinzolo':PZ}
log=[];changed=0
for r in D['runs']:
    T=tabs.get(r['a'],CA)
    n=norm(r['n'])
    if not n: continue
    hit=[(no,k) for no,(nm,k) in T.items() if norm(nm)==n]
    if not hit and n.startswith('STADIO SLALOM'): hit=[(33,'K')]
    if not hit: 
        log.append(('nomatch',r['a'],r['n'],r['k']));continue
    no,k=hit[0]
    if no==140: no=14
    if k=='P' and r['k']!='P': k=r['k']
    old=r['k']
    if r['k']=='S': k_new='S' if k=='B' else k
    else: k_new=k
    if (r.get('no'),old)!=(no,k_new): changed+=1; log.append(('fix',r['a'],r['n'],old,'->',k_new,no))
    r['no']=no; r['k']=k_new
# drop the phantom 16 km unnamed OSM duplicate in Pinzolo (was a hand-run step)
_L=max(D['runs'],key=lambda r:r['L'])
if not _L.get('n') and _L['L']>15000: D['runs'].remove(_L); print('removed phantom run',_L['L'])
json.dump(D,open(DATA/'data.json','w'),separators=(',',':'))
seen=set()
for l in log:
    key=l[:4]
    if key in seen: continue
    seen.add(key);print(l)
print('changed segments',changed)
