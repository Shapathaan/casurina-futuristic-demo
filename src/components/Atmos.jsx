import {Canvas,useFrame} from '@react-three/fiber';import {Float,Sparkles} from '@react-three/drei';import {Boundary,webgl,reduced} from './Showcase.jsx';
const N=innerWidth<900?9:18,r=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
const items=Array.from({length:N},(_,i)=>({i,x:(r(i,1)-.5)*13,y:-i*(36/N)-r(i,2)*2,z:-r(i,3)*5-1,s:.25+r(i,4)*.5,t:i%3}));
function Obj({o}){return <Float speed={1.2} rotationIntensity={1.2} floatIntensity={1.5}><mesh position={[o.x,o.y,o.z]} scale={o.s}>
 {o.t===0?<torusGeometry args={[1,.06,12,64]}/>:o.t===1?<sphereGeometry args={[.7,32,32]}/>:<icosahedronGeometry args={[.8,0]}/>}
 <meshStandardMaterial color={o.t===1?'#fff':'#e59aa8'} roughness={.3} metalness={.3} wireframe={o.t===2} transparent opacity={.6}/></mesh></Float>}
function Scene(){useFrame(({camera})=>{camera.position.y+=(-scrollY*.0042-camera.position.y)*.08});
 return <><ambientLight intensity={1.2}/><directionalLight position={[3,5,6]} intensity={2}/>{items.map(o=><Obj key={o.i} o={o}/>)}
 <Sparkles count={60} scale={[14,36,6]} position={[0,-18,0]} size={3} speed={.3} color="#e59aa8"/></>}
export default function Atmos(){if(!webgl()||reduced())return null;return <Boundary fallback={null}><div className="atmos"><Canvas dpr={1} camera={{position:[0,0,10],fov:40}}><Scene/></Canvas></div></Boundary>}
