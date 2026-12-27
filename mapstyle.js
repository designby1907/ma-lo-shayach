/* Our own map drawing, from OpenFreeMap's free vector tiles (OpenMapTiles layout, OpenStreetMap data).
   'sheet' is an empty colouring sheet: outlines only. 'paint' is the same street, painted. Both have a night version. */
const INKS={
 sheet:{light:{ground:'#ffffff',green:'#faf7f4',water:'#f1ebee',house:['#f7f2f3'],edge:'#cdbcc4',road:'#ffffff',curb:'#c3b1ba',path:'#cbbac2',text:'#7b6470',halo:'#ffffff'},
        dark:{ground:'#231a26',green:'#281f2b',water:'#1b141e',house:['#2c222f'],edge:'#5d4c5c',road:'#231a26',curb:'#67556a',path:'#5d4c5c',text:'#b7a3b2',halo:'#231a26'}},
 paint:{light:{ground:'#ffe2cf',green:'#93c47a',water:'#5fc2b4',house:['#f58fae','#ff9d86','#b07cc0','#ffd48a','#ef7a4d'],edge:'#33202e',road:'#fffaf5',curb:'#33202e',path:'#d8432e',text:'#33202e',halo:'#fffaf5'},
        dark:{ground:'#4a2e63',green:'#3f7a55',water:'#127a70',house:['#c4527f','#d8674a','#8f62b8','#e8b765','#b9452f'],edge:'#f8e8e6',road:'#f3d9cf',curb:'#1c1222',path:'#ff7d63',text:'#1c1222',halo:'#f3d9cf'}}};
function mapStyle(kind,theme,lang){const c=INKS[kind][theme],P=kind==='paint',src={source:'omt'},zoom=(...s)=>['interpolate',['exponential',1.6],['zoom'],...s];
 const name=['coalesce',['get','name:'+lang],['get','name']],cls=(...k)=>['match',['get','class'],k,true,false];
 /* neighbouring houses get different paints */
 const house=c.house.length>1?['match',['%',['floor',['/',['to-number',['id'],0],10]],5],0,c.house[0],1,c.house[1],2,c.house[2],3,c.house[3],c.house[4]]:c.house[0];
 const fill=(id,layer,color,filter,o={})=>({id,type:'fill',...src,'source-layer':layer,...(filter?{filter}:{}),paint:{'fill-color':color,...o}});
 const line=(id,layer,color,width,filter,o={},l={})=>({id,type:'line',...src,'source-layer':layer,...(filter?{filter}:{}),layout:{'line-cap':'round','line-join':'round',...l},paint:{'line-color':color,'line-width':width,...o}});
 const big=cls('motorway','trunk','primary','secondary'),small=cls('tertiary','minor','service','busway'),foot=cls('path','track'),edge=P?1.1:1;
 const label=(id,layer,size,filter,o={},pt={})=>({id,type:'symbol',...src,'source-layer':layer,...(filter?{filter}:{}),layout:{'text-field':name,'text-font':['Assistant'],'text-size':size,...o},paint:{'text-color':c.text,'text-halo-color':c.halo,'text-halo-width':1.8,...pt}});
 return{version:8,sources:{omt:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},layers:[
  {id:'ground',type:'background',paint:{'background-color':c.ground}},
  fill('grass','landcover',c.green,cls('grass','wood','farmland','wetland')),fill('park','park',c.green),
  fill('field','landuse',c.green,cls('cemetery','pitch','stadium','playground')),
  line('grass-edge','landcover',c.edge,edge*.8,cls('grass','wood'),{'line-opacity':P?.55:.8}),
  fill('water','water',c.water),line('water-edge','water',c.edge,edge),line('stream','waterway',c.water,zoom(12,1,18,8)),
  line('foot','transportation',c.path,zoom(14,1,19,4),foot,{'line-dasharray':[.1,2.2]}),
  line('small-curb','transportation',c.curb,zoom(12,1.4,15,5.6,19,34),small),line('big-curb','transportation',c.curb,zoom(8,1.6,13,6,15,11,19,50),big),
  line('small','transportation',c.road,zoom(12,.5,15,3.4,19,30),small),line('big','transportation',c.road,zoom(8,.6,13,4,15,8.4,19,46),big),
  line('rail','transportation',c.curb,zoom(12,1,19,4),cls('rail','transit'),{'line-dasharray':[3,2]}),
  {...fill('house','building',house,null,{'fill-antialias':true}),minzoom:13},{...line('house-edge','building',c.edge,zoom(14,.4,19,P?2.2:1.8),null,{'line-opacity':['interpolate',['linear'],['zoom'],14.5,P?.5:.25,16,1]}),minzoom:14},
  {...label('street','transportation_name',zoom(13,11,19,17),null,{'symbol-placement':'line','text-letter-spacing':.01}),minzoom:14},
  label('water-name','water_name',13),
  {...label('quarter','place',zoom(11,12,16,17),cls('suburb','quarter','neighbourhood')),maxzoom:16.5},
  label('town','place',zoom(6,12,13,20),cls('city','town','village'))]}}
const MAP_CREDIT='<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
