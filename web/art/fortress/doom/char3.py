import bpy,sys,numpy as np,os
out=sys.argv[sys.argv.index('--')+1];SZ=int(sys.argv[sys.argv.index('--')+2]);sys.path.insert(0,out)
from lib import *;import rig as R
bpy.ops.wm.open_mainfile(filepath=out+'/char2.blend');sc=bpy.context.scene;rig=bpy.data.objects['DoomRig'];rig.data.pose_position='REST'
low={'body':[bpy.data.objects['low']],'mask':[bpy.data.objects['mask']],'handL':[bpy.data.objects['hand_leatherL'],bpy.data.objects['hand_metalL']],'handR':[bpy.data.objects['hand_leatherR'],bpy.data.objects['hand_metalR']]}
for o in list(bpy.data.objects):
    if o.type in('LIGHT',):bpy.data.objects.remove(o)
# ---- high sources
hb=R.append(out+'/char1.blend',['hi'])['hi'];hm=R.append(out+'/mask.blend',['mask']);hm=list(hm.values())[0];hm.name='hi_mask';R.outward(hm)
hh=R.hands(out,0,0);hi={'body':[hb],'mask':[hm],'handL':[],'handR':[]}
for o,b in hh:o.name='hi_'+o.name;hi[b].append(o)
smooth=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
def curv(me,it=3):
    co=verts(me);e=edges(me);n=len(co);no=np.empty(n*3,np.float32);me.vertices.foreach_get('normal',no);no=no.reshape(-1,3);deg=np.maximum(np.bincount(e.ravel(),minlength=n),1).astype(np.float32)
    def avg(x):
        r=np.stack([np.bincount(e[:,0],x[e[:,1],k],n)+np.bincount(e[:,1],x[e[:,0],k],n) for k in range(x.shape[1])],1);return r/deg[:,None]
    p=co
    for _ in range(it*3):p=.5*p+.5*avg(p)
    L=np.linalg.norm(co[e[:,0]]-co[e[:,1]],axis=1).mean();c=((co-p)*no).sum(1)/L;c=c[:,None]
    for _ in range(it):c=.5*c+.5*avg(c)
    c=c[:,0];s=np.percentile(np.abs(c),92)+1e-9;return np.clip(c/s,-1,1)
def put(ob,alb,met,rou,cv,cl):
    me=ob.data;n=len(me.vertices)
    for nm,a in(('alb',np.concatenate([alb,np.ones((n,1))],1)),('mrc',np.stack([met,rou,cv*.5+.5,cl],1))):
        if nm in me.attributes:me.attributes.remove(me.attributes[nm])
        t=me.attributes.new(nm,'FLOAT_COLOR','POINT');t.data.foreach_set('color',a.astype(np.float32).ravel())
# body classification from the supplied colours
z=np.load(out+'/labels.npz');k=z['lab']!=7;c=z['col'][k];lab=z['lab'][k];co=verts(hb.data);n=len(co);assert n==len(c),(n,len(c))
r,g,b=c.T;lum=c.mean(1);mx=c.max(1);sat=(mx-c.min(1))/(mx+1e-4);dr=np.hypot(np.abs(co[:,0])-.128,co[:,2]-.585)/.044;isd=(dr<1.05)&(co[:,1]<-.12)&(sat<.34)&(lum>.2);ang=np.arctan2(co[:,2]-.585,np.abs(co[:,0])-.128)
rel=(np.abs(dr-.80)<.055)*.0016-(np.abs(dr-.62)<.05)*.0012+(dr<.52)*np.clip(np.cos(ang*8)*.9,0,1)*np.clip(dr/.2,0,1)*.0016
nn=np.empty(n*3,np.float32);hb.data.vertices.foreach_get('normal',nn);co2=co+nn.reshape(-1,3)*(rel*isd)[:,None];hb.data.vertices.foreach_set('co',co2.astype(np.float32).ravel());hb.data.update();cv=curv(hb.data)
metal=smooth((lum-.20)/.10)*smooth((.34-sat)/.12);x,y,h=co.T;ax=np.abs(x)
chest=(ax<.15)&(h>.33)&(h<.60)&(y<-.07)&(lab==0);warm=smooth((r/(g+1e-3)-.70)/.16)*smooth((sat-.25)/.15)
print('CHEST',np.percentile(c[chest],[10,50,90],axis=0).round(3).tolist())
disc=(np.abs(ax-.128)<.058)&(np.abs(h-.585)<.058)&(y<-.10);chain=(ax<.125)&(h>.52)&(h<.60)&(y<-.14)&(metal>.5);buckle=(ax<.085)&(h>.18)&(h<.31)&(y<-.15)&(metal>.4)
gold=((disc|chain|buckle)&(metal>.3)).astype(float);gold=np.maximum(gold,chest*warm*smooth((lum-.13)/.08)*.9)
green=smooth((g/(r+1e-3)-1.12)/.18)*smooth((g/(b+1e-3)-1.02)/.14)
from mathutils.kdtree import KDTree
hv=z['co'][z['lab']==7][::12];kd=KDTree(len(hv))
for i,p_ in enumerate(hv):kd.insert(p_,i)
kd.balance();near=np.zeros(n,bool);cand=np.where((lab==0)&(h<.24)&(h>-.14)&(y<-.05))[0];near[cand]=[kd.find(co[i])[2]<.030 for i in cand];print('HIP',near.sum())
metal=np.where(near,0,metal);gold=np.where(near,0,gold);lum=np.where(near,.10,lum)
arm=(lab==1)|(lab==2)|near;green=np.where(arm|((lab==0)&(h>.40)&(y>-.02)),1,green)*(1-metal)
trim=green*smooth((lum-.17)/.08)
T=np.array([.40,.405,.395]);G=np.array([.47,.33,.135]);E0=np.array([.0062,.0225,.0135]);E1=np.array([.0165,.056,.033]);K=np.array([.0165,.0158,.0150])
sh=np.clip(lum/.12,.55,1.5)[:,None]
alb=K*(1-green)[:,None]*sh+(E0*(1-trim)[:,None]+E1*trim[:,None])*green[:,None]*np.clip(sh,.75,1.35)
dark=.62+.38*smooth((lum-.25)/.45);alb=alb*(1-metal)[:,None]+T*(metal*dark)[:,None];alb=alb*(1-gold)[:,None]+G*(gold*np.clip(.55+lum*.7,.5,1.05))[:,None]
plate=chest*smooth((h-.33)/.02)*smooth((.60-h)/.02)*(1-disc)*(1-chain);bz=np.array([.245,.175,.085]);pm=(plate*np.maximum(metal,warm*smooth((lum-.12)/.08)))[:,None]
alb=alb*(1-pm)+bz*pm*np.clip(.6+lum,.6,1.2)[:,None];met=np.maximum(metal,gold);rou=.86*(1-met)+(.44+.10*(1-dark))*met;rou=np.where((green<.4)&(met<.4),.62,rou);rou=np.where(gold>.5,.40,rou)
sunk=(lab==8)|((np.abs(x)<.060)&(h>.745)&(h<.868)&(y<-.03)&(y>-.20)&(lab!=5)&(lab!=6)&(np.linalg.norm((co-np.array([0,-.075,.80]))/np.array([.066,.125,.085]),axis=1)<1));alb[sunk]=[.004,.004,.004];met[sunk]=0;rou[sunk]=.9
put(hb,alb,met,rou,cv,green*(1-met));print('CLASS metal %.2f gold %.3f green %.2f'%(met.mean(),(gold>.5).mean(),green.mean()))
one=lambda o,a,m,ro:put(o,np.tile(a,(len(o.data.vertices),1)),np.full(len(o.data.vertices),m),np.full(len(o.data.vertices),ro),curv(o.data),np.zeros(len(o.data.vertices)))
one(hm,np.array([.47,.475,.462]),1.,.36)
for q in('handL','handR'):
    for o in hi[q]:one(o,*((np.array([.020,.018,.0165]),0.,.55) if 'leather' in o.name else (T,1.,.42)))
# ---- bake material: attributes + wear + fine surface breakup
m=bpy.data.materials.new('bake');m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;N.clear()
def nd(t,**k):
    q=N.new(t)
    for a,v in k.items():
        if a.startswith('i_'):q.inputs[a[2:].replace('_',' ')].default_value=v
        else:setattr(q,a,v)
    return q
at=nd('ShaderNodeAttribute',attribute_name='alb');mr=nd('ShaderNodeAttribute',attribute_name='mrc');sp=nd('ShaderNodeSeparateColor');L.new(mr.outputs['Color'],sp.inputs[0])
tc=nd('ShaderNodeTexCoord');obj=tc.outputs['Object']
def noise(sc_,det=6,ro=.6,vec=None):
    q=nd('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc_;q.inputs['Detail'].default_value=det;q.inputs['Roughness'].default_value=ro;L.new(vec or obj,q.inputs['Vector']);return q.outputs[0]
def mth(op,a,b=None,c_=None):
    q=nd('ShaderNodeMath',operation=op)
    for i,v in enumerate((a,b,c_)):
        if v is None:continue
        if isinstance(v,(int,float)):q.inputs[i].default_value=v
        else:L.new(v,q.inputs[i])
    return q.outputs[0]
def rng(v,a,b,c0,d):
    q=nd('ShaderNodeMapRange');q.interpolation_type='SMOOTHSTEP';L.new(v,q.inputs[0])
    for i,x_ in enumerate((a,b,c0,d)):q.inputs[i+1].default_value=x_
    return q.outputs[0]
def scale(col,f):
    q=nd('ShaderNodeVectorMath',operation='SCALE');L.new(col,q.inputs[0]);L.new(f,q.inputs['Scale']) if not isinstance(f,(int,float)) else setattr(q.inputs['Scale'],'default_value',f);return q.outputs[0]
mp=nd('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,.16);L.new(obj,mp.inputs[0]);streak=noise(46,5,.62,mp.outputs[0])
big=noise(9,5,.62);fine=noise(140,5,.7);pit=noise(420,2,.5);metalv,rough,curvv=sp.outputs[0],sp.outputs[1],sp.outputs[2]
ao=nd('ShaderNodeAmbientOcclusion',samples=12,only_local=False);ao.inputs['Distance'].default_value=.055;aov=ao.outputs['AO']
edge=mth('MULTIPLY',rng(curvv,.62,.95,0,1),rng(fine,.38,.62,.35,1));cav=rng(curvv,.42,.10,0,1);grime=mth('MULTIPLY',mth('MAXIMUM',cav,rng(aov,.75,.25,0,1)),rng(big,.3,.62,.55,1))
tone=mth('MULTIPLY',rng(big,.28,.72,.70,1.12),rng(streak,.3,.7,.80,1.08));mt=mth('ADD',mth('MULTIPLY',tone,mth('SUBTRACT',1,mth('MULTIPLY',grime,.72))),mth('MULTIPLY',edge,.62))
ct=mth('MULTIPLY',rng(big,.3,.7,.86,1.12),mth('ADD',mth('SUBTRACT',1,mth('MULTIPLY',cav,.35)),mth('MULTIPLY',rng(curvv,.6,1,0,1),.28)))
mixf=nd('ShaderNodeMix');mixf.data_type='FLOAT';L.new(metalv,mixf.inputs[0]);L.new(ct,mixf.inputs[2]);L.new(mt,mixf.inputs[3]);albedo=scale(at.outputs['Color'],mixf.outputs[0])
rm=mth('ADD',mth('ADD',rough,mth('MULTIPLY',grime,.26)),mth('ADD',mth('MULTIPLY',mth('SUBTRACT',fine,.5),.30),mth('MULTIPLY',edge,-.14)));rc=mth('ADD',rough,mth('MULTIPLY',mth('SUBTRACT',fine,.5),.16))
mixr=nd('ShaderNodeMix');mixr.data_type='FLOAT';L.new(metalv,mixr.inputs[0]);L.new(rc,mixr.inputs[2]);L.new(rm,mixr.inputs[3])
cmb=nd('ShaderNodeCombineColor');L.new(aov,cmb.inputs[0]);L.new(mixr.outputs[0],cmb.inputs[1]);L.new(metalv,cmb.inputs[2])
bmp=nd('ShaderNodeBump');bmp.inputs['Distance'].default_value=.0016;L.new(mth('MULTIPLY',metalv,.55),bmp.inputs['Strength']);L.new(mth('ADD',mth('MULTIPLY',fine,.7),mth('MULTIPLY',pit,.3)),bmp.inputs['Height'])
bs=nd('ShaderNodeBsdfPrincipled');L.new(albedo,bs.inputs['Base Color']);L.new(bmp.outputs[0],bs.inputs['Normal']);em=nd('ShaderNodeEmission');om=nd('ShaderNodeOutputMaterial')
for q in hi.values():
    for o in q:o.data.materials.clear();o.data.materials.append(m);o.data.shade_smooth()
# ---- one atlas for every low part, with extra resolution for the mask and gauntlets
alll=[o for q in low.values() for o in q]
for o in alll:
    while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='UV');o.data.shade_smooth();o.data.materials.clear()
bpy.ops.object.select_all(action='DESELECT')
for o in alll:o.select_set(True)
bpy.context.view_layer.objects.active=alll[0];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.22,island_margin=0,area_weight=.6,correct_aspect=True);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT')
for q,f in(('mask',2.3),('handL',1.25),('handR',1.25)):
    for o in low[q]:
        a=np.empty(len(o.data.loops)*2,np.float32);o.data.uv_layers[0].data.foreach_get('uv',a);o.data.uv_layers[0].data.foreach_set('uv',a*f)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,scale=True,margin_method='FRACTION',margin=.0014,shape_method='AABB');bpy.ops.object.mode_set(mode='OBJECT')
lm=bpy.data.materials.new('doom');lm.use_nodes=True;tn=lm.node_tree.nodes.new('ShaderNodeTexImage');lm.node_tree.nodes.active=tn
for o in alll:o.data.materials.append(lm)
cycles(4,8,8);sc.render.bake.use_selected_to_active=True;sc.render.bake.margin=10;sc.render.bake.margin_type='EXTEND'
import time
for nm,typ,smp,srcc in(('normal','NORMAL',4,None),('albedo','EMIT',4,albedo),('orm','EMIT',10,cmb.outputs[0])):
    t0=time.time();im=bpy.data.images.new('doom_'+nm,SZ,SZ,float_buffer=True,is_data=nm!='albedo');im.colorspace_settings.name='Non-Color' if nm!='albedo' else 'Linear Rec.709';im.generated_color=(.5,.5,1,1) if nm=='normal' else (0,0,0,1);tn.image=im;sc.cycles.samples=smp
    for l in list(om.inputs[0].links):L.remove(l)
    if srcc:
        for l in list(em.inputs[0].links):L.remove(l)
        L.new(srcc,em.inputs[0]);L.new(em.outputs[0],om.inputs[0])
    else:L.new(bs.outputs[0],om.inputs[0])
    first=True
    for part,lo in low.items():
        for i,o in enumerate(lo):
            bpy.ops.object.select_all(action='DESELECT');src=hi[part] if part in('body','mask') else [q for q in hi[part] if ('leather' in q.name)==('leather' in o.name)]
            for q in alll+[y_ for w in hi.values() for y_ in w]:q.hide_render=True
            for q in hi[part]+[o]:q.hide_render=False
            for q in src:q.select_set(True)
            o.select_set(True);bpy.context.view_layer.objects.active=o
            bpy.ops.object.bake(type=typ,use_selected_to_active=True,cage_extrusion={'body':.014,'mask':.005}.get(part,.006),max_ray_distance={'body':.05}.get(part,.02),use_clear=first,normal_space='TANGENT');first=False
    a=np.empty(SZ*SZ*4,np.float32);im.pixels.foreach_get(a);np.save(out+f'/bake_{nm}.npy',a.reshape(SZ,SZ,4)[...,:3].astype(np.float16));print('BAKED',nm,round(time.time()-t0,1))
for w in hi.values():
    for o in w:bpy.data.objects.remove(o)
for o in alll:o.hide_render=False
rig.data.pose_position='POSE';bpy.ops.wm.save_as_mainfile(filepath=out+'/char3.blend')
