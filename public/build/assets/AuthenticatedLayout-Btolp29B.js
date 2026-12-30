import{r as c,j as e,L as u,c as g}from"./app-DWgPD2Sl.js";import{A as b}from"./ApplicationLogo-C5sv5b5i.js";import{e as $}from"./transition-DEO-CKLL.js";const w=c.createContext(),x=({children:t})=>{const[a,s]=c.useState(!1),r=()=>{s(d=>!d)};return e.jsx(w.Provider,{value:{open:a,setOpen:s,toggleOpen:r},children:e.jsx("div",{className:"relative",children:t})})},A=({children:t})=>{const{open:a,setOpen:s,toggleOpen:r}=c.useContext(w);return e.jsxs(e.Fragment,{children:[e.jsx("div",{onClick:r,children:t}),a&&e.jsx("div",{className:"fixed inset-0 z-40",onClick:()=>s(!1)})]})},L=({align:t="right",width:a="48",contentClasses:s="py-1 bg-white",children:r})=>{const{open:d,setOpen:i}=c.useContext(w);let p="origin-top";t==="left"?p="ltr:origin-top-left rtl:origin-top-right start-0":t==="right"&&(p="ltr:origin-top-right rtl:origin-top-left end-0");let h="";return a==="48"&&(h="w-48"),e.jsx(e.Fragment,{children:e.jsx($,{show:d,enter:"transition ease-out duration-200",enterFrom:"opacity-0 scale-95",enterTo:"opacity-100 scale-100",leave:"transition ease-in duration-75",leaveFrom:"opacity-100 scale-100",leaveTo:"opacity-0 scale-95",children:e.jsx("div",{className:`absolute z-50 mt-2 rounded-md shadow-lg ${p} ${h}`,onClick:()=>i(!1),children:e.jsx("div",{className:"rounded-md ring-1 ring-black ring-opacity-5 "+s,children:r})})})})},z=({className:t="",children:a,...s})=>e.jsx(u,{...s,className:"block w-full px-4 py-2 text-start text-sm leading-5 text-gray-700 transition duration-150 ease-in-out hover:bg-gray-100 focus:bg-gray-100 focus:outline-none "+t,children:a});x.Trigger=A;x.Content=L;x.Link=z;/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M=(...t)=>t.filter((a,s,r)=>!!a&&a.trim()!==""&&r.indexOf(a)===s).join(" ").trim();/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F=t=>t.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase();/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H=t=>t.replace(/^([A-Z])|[\s-_]+(\w)/g,(a,s,r)=>r?r.toUpperCase():s.toLowerCase());/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N=t=>{const a=H(t);return a.charAt(0).toUpperCase()+a.slice(1)};/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var j={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P=t=>{for(const a in t)if(a.startsWith("aria-")||a==="role"||a==="title")return!0;return!1},V=c.createContext({}),E=()=>c.useContext(V),S=c.forwardRef(({color:t,size:a,strokeWidth:s,absoluteStrokeWidth:r,className:d="",children:i,iconNode:p,...h},k)=>{const{size:y=24,strokeWidth:n=2,absoluteStrokeWidth:m=!1,color:f="currentColor",className:l=""}=E()??{},v=r??m?Number(s??n)*24/Number(a??y):s??n;return c.createElement("svg",{ref:k,...j,width:a??y??j.width,height:a??y??j.height,stroke:t??f,strokeWidth:v,className:M("lucide",l,d),...!i&&!P(h)&&{"aria-hidden":"true"},...h},[...p.map(([C,_])=>c.createElement(C,_)),...Array.isArray(i)?i:[i]])});/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o=(t,a)=>{const s=c.forwardRef(({className:r,...d},i)=>c.createElement(S,{ref:i,iconNode:a,className:M(`lucide-${F(N(t))}`,`lucide-${t}`,r),...d}));return s.displayName=N(t),s};/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T=[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]],q=o("arrow-left",T);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O=[["path",{d:"M10 12h4",key:"a56b0p"}],["path",{d:"M10 8h4",key:"1sr2af"}],["path",{d:"M14 21v-3a2 2 0 0 0-4 0v3",key:"1rgiei"}],["path",{d:"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2",key:"secmi2"}],["path",{d:"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16",key:"16ra0t"}]],W=o("building-2",O);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m15 9-6 6",key:"1uzhvr"}],["path",{d:"m9 9 6 6",key:"z0biqf"}]],R=o("circle-x",D);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U=[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1",key:"tgr4d6"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2",key:"116196"}],["path",{d:"m9 14 2 2 4-4",key:"df797q"}]],B=o("clipboard-check",U);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I=[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1",key:"tgr4d6"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2",key:"116196"}],["path",{d:"M12 11h4",key:"1jrz19"}],["path",{d:"M12 16h4",key:"n85exb"}],["path",{d:"M8 11h.01",key:"1dfujw"}],["path",{d:"M8 16h.01",key:"18s6g9"}]],Z=o("clipboard-list",I);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K=[["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M17 20v2",key:"1rnc9c"}],["path",{d:"M17 2v2",key:"11trls"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M2 17h2",key:"7oei6x"}],["path",{d:"M2 7h2",key:"asdhe0"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"M20 17h2",key:"1fpfkl"}],["path",{d:"M20 7h2",key:"1o8tra"}],["path",{d:"M7 20v2",key:"4gnj0m"}],["path",{d:"M7 2v2",key:"1i4yhu"}],["rect",{x:"4",y:"4",width:"16",height:"16",rx:"2",key:"1vbyd7"}],["rect",{x:"8",y:"8",width:"8",height:"8",rx:"1",key:"z9xiuo"}]],X=o("cpu",K);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q=[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",key:"1oefj6"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5",key:"wfsgrz"}],["path",{d:"M9 15h6",key:"cctwl0"}],["path",{d:"M12 18v-6",key:"17g6i2"}]],G=o("file-plus",Q);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J=[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",key:"1oefj6"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5",key:"wfsgrz"}],["path",{d:"M10 9H8",key:"b1mrlr"}],["path",{d:"M16 13H8",key:"t4e002"}],["path",{d:"M16 17H8",key:"z1uh3a"}]],Y=o("file-text",J);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ee=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}],["path",{d:"M12 7v5l4 2",key:"1fdv2h"}]],te=o("history",ee);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ae=[["rect",{width:"7",height:"9",x:"3",y:"3",rx:"1",key:"10lvy0"}],["rect",{width:"7",height:"5",x:"14",y:"3",rx:"1",key:"16une8"}],["rect",{width:"7",height:"9",x:"14",y:"12",rx:"1",key:"1hutg5"}],["rect",{width:"7",height:"5",x:"3",y:"16",rx:"1",key:"ldoo1y"}]],se=o("layout-dashboard",ae);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const re=[["path",{d:"m16 17 5-5-5-5",key:"1bji2h"}],["path",{d:"M21 12H9",key:"dn1m92"}],["path",{d:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",key:"1uf3rs"}]],oe=o("log-out",re);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ie=[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",key:"1r0f0z"}],["circle",{cx:"12",cy:"10",r:"3",key:"ilqhr7"}]],ne=o("map-pin",ie);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const le=[["path",{d:"M4 5h16",key:"1tepv9"}],["path",{d:"M4 12h16",key:"1lakjw"}],["path",{d:"M4 19h16",key:"1djgab"}]],ce=o("menu",le);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const de=[["path",{d:"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z",key:"1a0edw"}],["path",{d:"M12 22V12",key:"d0xqtd"}],["polyline",{points:"3.29 7 12 12 20.71 7",key:"ousv84"}],["path",{d:"m7.5 4.27 9 5.15",key:"1c824w"}]],he=o("package",de);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xe=[["path",{d:"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z",key:"wa1lgi"}],["path",{d:"m8.5 8.5 7 7",key:"rvfmvr"}]],pe=o("pill",xe);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ue=[["path",{d:"M13.172 2a2 2 0 0 1 1.414.586l6.71 6.71a2.4 2.4 0 0 1 0 3.408l-4.592 4.592a2.4 2.4 0 0 1-3.408 0l-6.71-6.71A2 2 0 0 1 6 9.172V3a1 1 0 0 1 1-1z",key:"16rjxf"}],["path",{d:"M2 7v6.172a2 2 0 0 0 .586 1.414l6.71 6.71a2.4 2.4 0 0 0 3.191.193",key:"178nd4"}],["circle",{cx:"10.5",cy:"6.5",r:".5",fill:"currentColor",key:"12ikhr"}]],me=o("tags",ue);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ye=[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["path",{d:"M16 3.128a4 4 0 0 1 0 7.744",key:"16gr8j"}],["path",{d:"M22 21v-2a4 4 0 0 0-3-3.87",key:"kshegd"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}]],ge=o("users",ye);/**
 * @license lucide-react v1.18.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ke=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],fe=o("x",ke);function be({header:t,children:a,sinMenu:s=!1}){const r=g().props.auth.user,d=g().props.auth.roles??[],i=g().props.auth.inicio??"/",p=g().url.split("?")[0],h=l=>{try{return new URL(l).pathname===p}catch{return!1}},k=h(route("eventos.create")),y=h(i)||i===route("eventos.create"),[n,m]=c.useState(!1),f=[{title:"Dashboard",url:route("dashboard"),icon:se,roles:["administrador","calidad"]},{title:"Categorías",url:route("categorias.index"),icon:me,roles:["administrador","gestor_usuarios"]},{title:"Áreas",url:route("areas.index"),icon:ne,roles:["administrador","gestor_usuarios"]},{title:"Usuarios",url:route("usuarios.index"),icon:ge,roles:["administrador","gestor_usuarios"]},{title:"Auditoría",url:route("auditoria.index"),icon:te,roles:["administrador"]},{title:"Eventos Adversos",url:route("eventos.index"),icon:Y,roles:["administrador","calidad"]},{title:"Tecnovigilancia",url:route("tecnovigilancia.index"),icon:X,roles:["administrador","calidad","tecnovigilancia"]},{title:"Farmacovigilancia",url:route("farmacovigilancia.index"),icon:pe,roles:["administrador","farmacovigilancia"]},{title:"Hospitalarte",url:route("hospitalarte.index"),icon:W,roles:["administrador","hospitalarte"]},{title:"Implantables",url:route("implantables.index"),icon:he,roles:["administrador","implantables"]},{title:"Planes de Mejora",url:route("mejoras.index"),icon:B,roles:["administrador","calidad","tecnovigilancia","farmacovigilancia"]},{title:"Mis Eventos",url:route("eventos.mis"),icon:Z,roles:["jefe","administrador"]},{title:"Eventos Cancelados",url:route("eventos.cancelados"),icon:R,roles:["administrador","calidad","tecnovigilancia","farmacovigilancia"]}];return e.jsxs("div",{className:"min-h-screen bg-gray-50",children:[!s&&e.jsxs(e.Fragment,{children:[n&&e.jsx("div",{className:"fixed inset-0 bg-black/50 z-30",onClick:()=>m(!1)}),e.jsxs("div",{className:`fixed inset-y-0 left-0 z-40 bg-primary-800 text-white flex flex-col overflow-hidden shadow-xl transition-all duration-300 ease-in-out ${n?"w-64":"w-16"}`,children:[e.jsx("div",{className:"relative flex items-center justify-center h-20 border-b border-primary-700 flex-shrink-0",children:n&&e.jsxs(e.Fragment,{children:[e.jsx(u,{href:i,className:"bg-white rounded-lg px-2 py-1",children:e.jsx(b,{className:"h-12 w-auto"})}),e.jsx("button",{onClick:()=>m(!1),className:"absolute right-4 text-primary-200 hover:text-white",children:e.jsx(fe,{className:"w-5 h-5"})})]})}),e.jsx("nav",{className:`py-4 space-y-1 flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-teal ${n?"px-4":"px-2"}`,children:f.filter(l=>l.roles.some(v=>d.includes(v))).map(l=>e.jsxs(u,{href:l.url,title:l.title,onClick:()=>m(!1),className:`flex items-center gap-3 py-2.5 rounded-lg text-white transition ${h(l.url)?"bg-secondary-600":"hover:bg-primary-600"} ${n?"px-3":"justify-center"}`,children:[e.jsx(l.icon,{className:"w-5 h-5 flex-shrink-0"}),n&&e.jsx("span",{className:"text-sm font-medium whitespace-nowrap",children:l.title})]},l.title))}),e.jsxs("div",{className:`flex-shrink-0 py-4 border-t border-primary-700 ${n?"px-4":"px-2 flex justify-center"}`,children:[n&&e.jsx("div",{className:"text-xs text-primary-200 mb-3",children:r.name}),e.jsxs(u,{href:route("logout"),method:"post",as:"button",title:"Cerrar sesión",className:"flex items-center gap-2 text-sm text-red-300 hover:text-red-200 transition",children:[e.jsx(oe,{className:"w-4 h-4"}),n&&"Cerrar sesión"]})]})]})]}),e.jsxs("div",{className:s?"":"pl-16",children:[e.jsx("nav",{className:"bg-white border-b border-gray-100 shadow-navbar sticky top-0 z-20",children:e.jsx("div",{className:"mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",children:e.jsxs("div",{className:"flex h-20 items-center justify-between",children:[e.jsxs("div",{className:"flex items-center gap-4",children:[!s&&e.jsx("button",{onClick:()=>m(!0),className:"text-gray-500 hover:text-gray-700 transition",children:e.jsx(ce,{className:"w-6 h-6"})}),e.jsx(u,{href:i,children:e.jsx(b,{className:"h-14 w-auto"})})]}),e.jsxs("div",{className:"flex items-center gap-4",children:[k?!y&&e.jsxs(u,{href:i,className:"flex items-center gap-1.5 text-sm font-semibold text-secondary-600 hover:text-secondary-700 transition",children:[e.jsx(q,{className:"w-4 h-4"}),e.jsx("span",{className:"hidden sm:inline",children:"Volver a mi panel"})]}):e.jsxs(u,{href:route("eventos.create"),className:"flex items-center gap-1.5 text-sm font-semibold text-secondary-600 hover:text-secondary-700 transition",children:[e.jsx(G,{className:"w-4 h-4"}),e.jsx("span",{className:"hidden sm:inline",children:"¿Quieres reportar un evento?"})]}),e.jsxs(x,{children:[e.jsx(x.Trigger,{children:e.jsxs("button",{className:"flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900",children:[e.jsx("img",{src:`https://api.dicebear.com/7.x/initials/svg?seed=${r.name}`,alt:r.name,className:"w-8 h-8 rounded-full"}),r.name,e.jsx("svg",{className:"w-4 h-4",viewBox:"0 0 20 20",fill:"currentColor",children:e.jsx("path",{fillRule:"evenodd",d:"M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z",clipRule:"evenodd"})})]})}),e.jsxs(x.Content,{children:[e.jsx(x.Link,{href:route("profile.edit"),children:"Perfil"}),e.jsx(x.Link,{href:route("logout"),method:"post",as:"button",children:"Cerrar sesión"})]})]})]})]})})}),t&&e.jsx("header",{className:"bg-primary-600 shadow",children:e.jsx("div",{className:"mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8",children:t})}),e.jsx("main",{children:a})]})]})}export{be as A,W as B,R as C,Y as F,oe as L,ne as M,pe as P,ge as U,fe as X,Z as a,X as b,o as c};
