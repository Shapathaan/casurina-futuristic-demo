import {Canvas,useFrame,useThree} from '@react-three/fiber';import {Sparkles,useTexture} from '@react-three/drei';import {useMemo,useRef} from 'react';import * as THREE from 'three';import {glow} from './three.js';
import {collections,deals,HERO,products,img,cutUrl} from '../data.js';
const mob=()=>innerWidth<900,D=1.2,ease=k=>1-Math.pow(1-Math.min(1,Math.max(0,k)),3);
const ids=[...collections.map(c=>c.img),deals[0].img,deals[2].img,...products.filter(p=>p.img).slice(0,2).map(p=>p.img)].filter((v,i,a)=>a.indexOf(v)===i&&v!==HERO&&!/Showcase/.test(v)).slice(0,5);
function Subject({x}){const cut=cutUrl(HERO),t=useTexture(cut||img(HERO)),g=useRef(),H=mob()?4.2:5.2,w=H*t.image.width/t.image.height,gl=useMemo(()=>glow('rgba(240,150,170,.75)','rgba(240,150,170,0)'),[]);
 useFrame(({clock,pointer})=>{const m=g.current;m.scale.setScalar(.001+ease((clock.elapsedTime-D)/1.4));m.position.y=Math.sin(clock.elapsedTime)*.08;m.rotation.y+=(pointer.x*.3-m.rotation.y)*.06;m.rotation.x+=(-pointer.y*.1-m.rotation.x)*.06});
 return <group position={[x,0,0]}><mesh position-z={-.8}><planeGeometry args={[10,10]}/><meshBasicMaterial map={gl} transparent depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
  <group ref={g}>{!cut&&<mesh position-z={-.04}><boxGeometry args={[w+.1,H+.1,.06]}/><meshBasicMaterial color="#fff"/></mesh>}
  <mesh><planeGeometry args={[w,H]}/><meshBasicMaterial map={t} transparent alphaTest={cut?.35:0} toneMapped={false}/></mesh></group></group>}
function OCard({u,i,r}){const g=useRef(),t=useTexture(u),q=useMemo(()=>new THREE.Quaternion(),[]),a=i*.785;
 const im=t.image.width/t.image.height,b=.8/1.2;if(im>b){t.repeat.set(b/im,1);t.offset.set((1-b/im)/2,0)}else{t.repeat.set(1,im/b);t.offset.set(0,(1-im/b)/2)}
 useFrame(({clock,camera})=>{const m=g.current;m.scale.setScalar(.001+ease((clock.elapsedTime-D-.3-i*.1)/1.2));m.parent.getWorldQuaternion(q);q.invert().multiply(camera.quaternion);m.quaternion.copy(q)});
 return <group position={[Math.sin(a)*r,0,Math.cos(a)*r]}><group ref={g}><mesh position-z={-.02}><boxGeometry args={[.86,1.26,.04]}/><meshBasicMaterial color="#fff"/></mesh><mesh><planeGeometry args={[.8,1.2]}/><meshBasicMaterial map={t} toneMapped={false}/></mesh></group></group>}
function Orbit({x,r}){const g=useRef();useFrame(({clock})=>{g.current.rotation.y=clock.elapsedTime*.25});
 return <group position={[x,0,0]} rotation={[.5,0,-.1]}><group ref={g}>{ids.map((u,i)=><OCard key={u} u={u} i={i} r={r}/>)}</group></group>}
function Halo({x,r,rot,s}){const g=useRef();useFrame(({clock})=>{g.current.rotation.z=clock.elapsedTime*s});return <group position={[x,0,0]} rotation={rot}><mesh ref={g}><torusGeometry args={[r,.014,8,180]}/><meshBasicMaterial color="#f4aab8" transparent opacity={.75}/></mesh></group>}
function Rig({x}){const{camera}=useThree();useFrame(({pointer})=>{camera.position.x+=(x+pointer.x*.8-camera.position.x)*.04;camera.position.y+=(pointer.y*.5+.4-camera.position.y)*.04;camera.lookAt(x,0,0)});return null}
export default function HeroScene(){const m=mob(),x=m?0:2.2;
 return <Canvas dpr={1} camera={{position:[x,.4,m?12.5:9.5],fov:36}}><Rig x={x}/><Sparkles count={28} scale={[12,7,5]} position={[x,0,0]} size={3.5} speed={.35} color="#ffc2cd"/>
  <Halo x={x} r={3.2} rot={[1.25,.3,0]} s={.3}/><Halo x={x} r={3.9} rot={[1.9,-.4,0]} s={-.22}/><Subject x={x}/><Orbit x={x} r={m?2.7:3.5}/></Canvas>}
