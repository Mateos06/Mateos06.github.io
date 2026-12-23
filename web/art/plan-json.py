"""Anchors written by a bake, in the site's axes. plan-json.py <anchors.json> <out.json>
Points and facings become [x, up, towards the door]; baked lamps keep Blender axes because the shader converts them."""
import json,sys
A=json.load(open(sys.argv[1],encoding='utf8'));three=lambda v:[round(v[0],3),round(v[2],3),round(-v[1],3)+0.0]
json.dump({'anchors':{n:{'p':three(q['p']),'f':three(q['f'])} for n,q in A.items() if n!='lights'},'lights':[[round(v,2) for v in l] for l in A['lights']]},open(sys.argv[2],'w',encoding='utf8',newline='\n'),separators=(',',':'))
