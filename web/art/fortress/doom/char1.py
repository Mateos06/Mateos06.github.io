import bpy,sys,numpy as np,bmesh,mathutils
out=sys.argv[sys.argv.index('--')+1];sys.path.insert(0,out)
from lib import *
bpy.ops.wm.open_mainfile(filepath=out+'/joined.blend')
o=[x for x in bpy.data.objects if x.type=='MESH'][0];me=o.data;co=verts(me);e=edges(me);n=len(co)
# colour per vertex from the source texture
img=[i for i in bpy.data.images if i.name.startswith('Image_0')][0];w,h=img.size;px=np.empty(w*h*4,np.float32);img.pixels.foreach_get(px);px=px.reshape(h,w,4)[...,:3]
lv=np.empty(len(me.loops),np.int64);me.loops.foreach_get('vertex_index',lv);uv=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
c=np.zeros((n,3),np.float32);c[lv]=px[np.clip((uv[:,1]%1*h).astype(int),0,h-1),np.clip((uv[:,0]%1*w).astype(int),0,w-1)]
lum=c.mean(1);green=(c[:,1]>c[:,0]*1.22)&(c[:,1]>c[:,2]*1.08);sat=(c.max(1)-c.min(1))/(c.max(1)+1e-4)
print('LUM pct',np.percentile(lum,[5,25,50,75,95]))
lab=np.zeros(n,np.int32)   # 0 body, 1/2 upper arm L/R, 3/4 forearm, 5/6 pauldron, 7 hand (removed), 8 face, 9 neck
J={}
for k,sx in((0,1),(1,-1)):
    S=[.262*sx,-.035,.57];E=[.347*sx,-.045,.335];W=[.228*sx,-.185,.105];J[sx]=(S,E,W)
    du,tu=seg(co,S,E);df,tf=seg(co,E,W)
    up=(du<.15)&(tu>.12)&(tu<1.4)&(co[:,0]*sx>.205)&~((co[:,0]*sx<.235)&(co[:,2]<.50)&(du>.085))
    fo=(df<np.interp(tf,[-.3,.2,.6,1],[.12,.105,.075,.068]))&(tf>-.35)&(tf<.93)
    r=grow((df<.07)&(np.abs(tf-.4)<.02),up|fo,e)
    lab[r&(tf<=.02)]=1+k;lab[r&(tf>.02)]=3+k
    dh,th=seg(co,[.245*sx,-.178,.13],[.135*sx,-.21,-.035]);cand=(dh<.082)&~green&(tf>.90)&(co[:,2]<.17)&(co[:,1]<-.10)
    hs=(dh<.05)&(np.abs(th-.35)<.12)&~green&(co[:,1]<-.15);hr=grow(hs,cand&(lab==0),e);lab[hr]=7;print('HANDV',sx,hr.sum())
    # pauldron: bright metal around the shoulder cap
    q=np.linalg.norm((co-np.array([.285*sx,-.05,.60]))/np.array([.085,.115,.10]),axis=1)
    lab[(q<1)&(lab==0)&(lum>.22)&(sat<.35)]=5+k
face=(np.abs(co[:,0])<.066)&(co[:,1]<-.055)&(co[:,2]>.69)&(co[:,2]<.872)&~green&(np.linalg.norm((co-np.array([0,-.10,.785]))/np.array([.078,.14,.115]),axis=1)<1)
lab[face&(lab==0)]=8
neck=(np.abs(co[:,0])<.075)&(co[:,1]<.0)&(co[:,1]>-.16)&(co[:,2]>.63)&(co[:,2]<.72)&~green&(lum>.05);lab[neck&(lab==0)]=9
print('LABELS',np.bincount(lab))
np.savez(out+'/labels.npz',lab=lab,col=c,co=co)
# working copies: hi for baking, low for the site
at=me.attributes.new('lab','INT','POINT');at.data.foreach_set('value',lab)
bm=bmesh.new();bm.from_mesh(me);bm.verts.ensure_lookup_table()
fc=mathutils.Vector((0,-.085,.785))
for v in bm.verts:
    if lab[v.index]==8:v.co=fc+(v.co-fc)*.80                    # the old face sinks behind the mask
bmesh.ops.delete(bm,geom=[v for v in bm.verts if lab[v.index]==7],context='VERTS')
b=[x for x in bm.edges if x.is_boundary];print('BOUNDARY',len(b))
r=bmesh.ops.holes_fill(bm,edges=b,sides=0);f=r['faces'];bmesh.ops.triangulate(bm,faces=f)
bm.to_mesh(me);bm.free();me.shade_smooth();o.name='hi'
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
bpy.ops.object.duplicate();low=bpy.context.object;low.name='low'
d=low.modifiers.new('d','DECIMATE');d.ratio=float(sys.argv[sys.argv.index('--')+2])/len(low.data.polygons);bpy.ops.object.modifier_apply(modifier='d');print('LOW',len(low.data.polygons),len(low.data.vertices))
bpy.ops.wm.save_as_mainfile(filepath=out+'/char1.blend')
