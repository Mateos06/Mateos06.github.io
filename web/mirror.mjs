import * as T from 'three';
// Planar reflection for a polished floor at y=0. The room is drawn once more from below; floors and dust stay out of it.
export function createMirror({renderer,scene,camera,look,hide}){
  const target=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:0}),c=new T.PerspectiveCamera(),up=new T.Vector3(),dir=new T.Vector3(),v=new T.Vector3(),clip=new T.Plane(),slant=new T.Vector4(),corner=new T.Vector4();look.mirror.map.value=target.texture;
  return {on:true,size(w,h){target.setSize(Math.round(w),Math.round(h));},dispose(){target.dispose();},
    draw(floors){
      if(!this.on||!floors.length){look.mirror.on.value=0;return;}c.position.copy(camera.position);c.position.y*=-1;camera.getWorldDirection(dir);dir.y*=-1;up.set(0,1,0).applyQuaternion(camera.quaternion);up.y*=-1;c.up.copy(up);c.lookAt(v.copy(c.position).add(dir));c.projectionMatrix.copy(camera.projectionMatrix);c.projectionMatrixInverse.copy(camera.projectionMatrixInverse);c.updateMatrixWorld();
      look.mirror.matrix.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
      // Slant the near plane onto the floor instead of using a clipping plane, which would need a second copy of every shader.
      clip.normal.set(0,1,0);clip.constant=-.004;clip.applyMatrix4(c.matrixWorldInverse);slant.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant);const m=c.projectionMatrix.elements;corner.set((Math.sign(slant.x)+m[8])/m[0],(Math.sign(slant.y)+m[9])/m[5],-1,(1+m[10])/m[14]);slant.multiplyScalar(2/slant.dot(corner));m[2]=slant.x;m[6]=slant.y;m[10]=slant.z+1;m[14]=slant.w;
      const was=[...floors,...hide()].map(o=>[o,o.visible]);look.mirror.on.value=0;was.forEach(([o])=>o.visible=false);const tm=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,c);renderer.setRenderTarget(null);renderer.toneMapping=tm;was.forEach(([o,k])=>o.visible=k);look.mirror.on.value=1;}};
}
