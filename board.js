const board=document.getElementById("board");
const boardId=localStorage.getItem("currentBoard");
if (!boardId) {
  window.location.replace("index.html");
}

let cards=[];
let topZ=1;

/* ZOOM */

let zoomLevel=1;

/* HISTORY */

let historyStack=[];
let redoStack=[];

function saveState(){

const snapshot=JSON.stringify(cards);

if(historyStack.length>0){

if(historyStack[historyStack.length-1]===snapshot){
return;
}

}

historyStack.push(snapshot);

if(historyStack.length>50){
historyStack.shift();
}

redoStack=[];

}

/* ADD TEXT CARD */

function addTextCard(){

saveState();

const cardData={

id:Date.now(),
type:"text",

title:"Title",
body:"Write here...",

color:"#ffff88",

x:100,
y:100,

width:220,
height:150

};

cards.push(cardData);

saveCards();

createCardElement(cardData);

}

/* ADD TODO CARD */

function addTodoCard(){

saveState();

const cardData={

id:Date.now(),
type:"todo",

title:"Title",

items:["Task no"],

color:"#ffff88",

x:100,
y:100,

width:220,
height:180

};

cards.push(cardData);

saveCards();

createCardElement(cardData);

}

/* ADD TEXT CARD AT POSITION */

function addTextCardAt(x,y){

saveState();

const cardData={

id:Date.now(),
type:"text",

title:"Title",
body:"Write here...",

color:"#ffff88",

x:Math.max(10,x),
y:Math.max(10,y),

width:220,
height:150

};

cards.push(cardData);

saveCards();

const newCard=createCardElement(cardData);

setTimeout(function(){

const title=newCard.querySelector(".title");

if(title){

title.focus();
selectAllText(title);

}

},50);

}

/* CREATE CARD */

function createCardElement(cardData){

const card=document.createElement("div");

card.className="card " + (cardData.type === "todo" ? "todo-card" : "text-card");
card.dataset.id=cardData.id;
card.dataset.cardType=cardData.type || "text";
const tiltSeed = String(cardData.id || "1").split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
card.style.setProperty("--card-tilt", ((tiltSeed % 5) - 2) * 0.35 + "deg");

card.style.left=cardData.x+"px";
card.style.top=cardData.y+"px";

card.style.width=(cardData.width||220)+"px";
card.style.height=(cardData.height||150)+"px";

card.style.background=cardData.color||"#ffff88";

/* TEXT CARD */

if(cardData.type==="text"){

card.innerHTML=`

<div class="drag">☰</div>
<div class="delete">✖</div>
<div class="duplicate">⧉</div>

<div class="cardColor">
<button class="paletteToggle" type="button" title="Choose paper colour" aria-label="Choose paper colour">✿</button>
<div class="paperPalette" hidden aria-label="Paper colours">
<button type="button" class="paperSwatch" data-color="#fff2a8" style="--swatch:#fff2a8" aria-label="Butter yellow" title="Butter yellow"></button>
<button type="button" class="paperSwatch" data-color="#ffd9df" style="--swatch:#ffd9df" aria-label="Blush pink" title="Blush pink"></button>
<button type="button" class="paperSwatch" data-color="#e5dafa" style="--swatch:#e5dafa" aria-label="Lilac" title="Lilac"></button>
<button type="button" class="paperSwatch" data-color="#d8ebfa" style="--swatch:#d8ebfa" aria-label="Sky blue" title="Sky blue"></button>
<button type="button" class="paperSwatch" data-color="#d9f0df" style="--swatch:#d9f0df" aria-label="Mint" title="Mint"></button>
<button type="button" class="paperSwatch" data-color="#ffdfc5" style="--swatch:#ffdfc5" aria-label="Peach" title="Peach"></button>
<button type="button" class="paperSwatch" data-color="#f4eadc" style="--swatch:#f4eadc" aria-label="Oat" title="Oat"></button>
<label class="customPaper" title="Choose a custom colour">＋<input type="color" class="colorPicker" aria-label="Choose custom paper colour"></label>
</div>
</div>

<div class="resize"></div>

<div class="title" contenteditable="true"></div>

<div class="body" contenteditable="true"></div>

`;

}

/* TODO CARD */

if(cardData.type==="todo"){

card.innerHTML=`

<div class="drag">☰</div>
<div class="delete">✖</div>
<div class="duplicate">⧉</div>

<div class="cardColor">
<button class="paletteToggle" type="button" title="Choose paper colour" aria-label="Choose paper colour">✿</button>
<div class="paperPalette" hidden aria-label="Paper colours">
<button type="button" class="paperSwatch" data-color="#fff2a8" style="--swatch:#fff2a8" aria-label="Butter yellow" title="Butter yellow"></button>
<button type="button" class="paperSwatch" data-color="#ffd9df" style="--swatch:#ffd9df" aria-label="Blush pink" title="Blush pink"></button>
<button type="button" class="paperSwatch" data-color="#e5dafa" style="--swatch:#e5dafa" aria-label="Lilac" title="Lilac"></button>
<button type="button" class="paperSwatch" data-color="#d8ebfa" style="--swatch:#d8ebfa" aria-label="Sky blue" title="Sky blue"></button>
<button type="button" class="paperSwatch" data-color="#d9f0df" style="--swatch:#d9f0df" aria-label="Mint" title="Mint"></button>
<button type="button" class="paperSwatch" data-color="#ffdfc5" style="--swatch:#ffdfc5" aria-label="Peach" title="Peach"></button>
<button type="button" class="paperSwatch" data-color="#f4eadc" style="--swatch:#f4eadc" aria-label="Oat" title="Oat"></button>
<label class="customPaper" title="Choose a custom colour">＋<input type="color" class="colorPicker" aria-label="Choose custom paper colour"></label>
</div>
</div>

<div class="resize"></div>

<div class="title" contenteditable="true"></div>

<ul class="todoList"></ul>

<button class="addItem">+ Item</button>

`;

}

board.appendChild(card);

// Populate editable content as text, never as HTML. This preserves notes containing symbols or markup.
const safeTitle = card.querySelector(".title");
if (safeTitle) safeTitle.textContent = cardData.title || "";
const safeBody = card.querySelector(".body");
if (safeBody) safeBody.textContent = cardData.body || "";
if (cardData.type === "todo") {
  const safeList = card.querySelector(".todoList");
  (Array.isArray(cardData.items) ? cardData.items : []).forEach(itemText => {
    const li = document.createElement("li");
    li.contentEditable = "true";
    li.textContent = String(itemText ?? "");
    safeList.appendChild(li);
  });
  if (!safeList.children.length) {
    const li = document.createElement("li");
    li.contentEditable = "true";
    li.textContent = "Task no";
    safeList.appendChild(li);
  }
}

/* Z INDEX */

topZ++;
card.style.zIndex=topZ;

card.addEventListener("mousedown",function(){

topZ++;
card.style.zIndex=topZ;

});

/* DELETE */

card.querySelector(".delete").onclick=function(e){

e.stopPropagation();

saveState();

card.remove();

cards=cards.filter(
c=>c.id!==cardData.id
);

saveCards();

};

/* DUPLICATE */

card.querySelector(".duplicate").onclick=function(e){

e.stopPropagation();

saveState();

const copy=JSON.parse(
JSON.stringify(cardData)
);

copy.id=Date.now();

copy.x+=30;
copy.y+=30;

cards.push(copy);

saveCards();

createCardElement(copy);

};

/* COLOR */

const picker=card.querySelector(".colorPicker");

picker.value=cardData.color||"#ffff88";

picker.onclick=e=>e.stopPropagation();

const palette=card.querySelector(".paperPalette");
const paletteToggle=card.querySelector(".paletteToggle");
paletteToggle.onclick=function(e){
  e.stopPropagation();
  palette.hidden=!palette.hidden;
};
palette.querySelectorAll(".paperSwatch").forEach(function(swatch){
  swatch.onclick=function(e){
    e.stopPropagation();
    saveState();
    cardData.color=swatch.dataset.color;
    card.style.background=cardData.color;
    picker.value=cardData.color;
    palette.hidden=true;
    saveCards();
  };
});
picker.oninput=function(e){

e.stopPropagation();

saveState();

cardData.color=picker.value;

card.style.background=cardData.color;
palette.hidden=true;
saveCards();

};

/* TITLE AUTO SELECT */

const titleDiv=card.querySelector(".title");

if(titleDiv){

titleDiv.onclick=function(){

if(titleDiv.innerText==="Title"){
selectAllText(titleDiv);
}

};

titleDiv.onfocus=function(){

if(titleDiv.innerText==="Title"){
selectAllText(titleDiv);
}

};

}

/* BODY AUTO SELECT */

const bodyDiv=card.querySelector(".body");

if(bodyDiv){

bodyDiv.onclick=function(){

if(bodyDiv.innerText==="Write here..."){
selectAllText(bodyDiv);
}

};

bodyDiv.onfocus=function(){

if(bodyDiv.innerText==="Write here..."){
selectAllText(bodyDiv);
}

};

}

// Persist title and body edits. One undo checkpoint is captured when editing begins.
if (titleDiv) {
  titleDiv.addEventListener("focus", saveState);
  titleDiv.addEventListener("input", function () {
    cardData.title = titleDiv.innerText;
    cardData.updatedAt = new Date().toISOString();
    saveCards();
  });
  titleDiv.addEventListener("blur", function () {
    cardData.title = titleDiv.innerText;
    saveCards();
  });
}
if (bodyDiv) {
  bodyDiv.addEventListener("focus", saveState);
  bodyDiv.addEventListener("input", function () {
    cardData.body = bodyDiv.innerText;
    cardData.updatedAt = new Date().toISOString();
    saveCards();
  });
  bodyDiv.addEventListener("blur", function () {
    cardData.body = bodyDiv.innerText;
    saveCards();
  });
}

/* TODO */

if(cardData.type==="todo"){

const list=card.querySelector(".todoList");
const addBtn=card.querySelector(".addItem");

function setupTodoPlaceholder(li){

li.addEventListener("focus", saveState);
li.onclick=function(){

if(li.innerText==="Task no"){
selectAllText(li);
}

};

li.onfocus=function(){

if(li.innerText==="Task no"){
selectAllText(li);
}

};

}

list.querySelectorAll("li").forEach(setupTodoPlaceholder);

addBtn.onclick=function(e){

e.stopPropagation();

saveState();

const li=document.createElement("li");

li.contentEditable=true;

li.innerText="Task no";

setupTodoPlaceholder(li);

list.appendChild(li);

updateTodo(cardData,list);

};

list.oninput=function(){
updateTodo(cardData,list);
};

}

/* DRAG */

makeDraggable(card,cardData);

/* RESIZE */

makeResizable(card,cardData);

return card;

}

/* DRAG */

function makeDraggable(card,cardData){

const drag=card.querySelector(".drag");

let dragging=false;

let offsetX=0;
let offsetY=0;

drag.onmousedown=function(e){

e.stopPropagation();

saveState();

dragging=true;

offsetX=e.clientX-card.offsetLeft;
offsetY=e.clientY-card.offsetTop;

};

document.addEventListener("mousemove",function(e){

if(!dragging)return;

card.style.left=(e.clientX-offsetX)+"px";
card.style.top=(e.clientY-offsetY)+"px";

cardData.x=card.offsetLeft;
cardData.y=card.offsetTop;

});

document.addEventListener("mouseup",function(){

if(dragging) saveCards();

dragging=false;

});

}

/* RESIZE */

function makeResizable(card,cardData){

const resize=card.querySelector(".resize");

let resizing=false;

let startX,startY,startW,startH;

resize.onmousedown=function(e){

e.stopPropagation();

saveState();

resizing=true;

startX=e.clientX;
startY=e.clientY;

startW=card.offsetWidth;
startH=card.offsetHeight;

};

document.addEventListener("mousemove",function(e){

if(!resizing)return;

const w=startW+(e.clientX-startX);
const h=startH+(e.clientY-startY);

card.style.width=w+"px";
card.style.height=h+"px";

cardData.width=w;
cardData.height=h;

});

document.addEventListener("mouseup",function(){

if(resizing) saveCards();

resizing=false;

});

}

/* SAVE */

function saveCards(){
try {
  localStorage.setItem("cards_"+boardId, JSON.stringify(cards));
  const savedBoards = JSON.parse(localStorage.getItem("boards") || "[]");
  const activeBoard = savedBoards.find(item => String(item.id) === String(boardId));
  if (activeBoard) {
    activeBoard.updatedAt = new Date().toISOString();
    localStorage.setItem("boards", JSON.stringify(savedBoards));
  }
} catch (error) {
  console.error("Could not save this collection:", error);
  alert("This change could not be saved. Check available storage on this device.");
}

}

/* LOAD */

function loadCards(){
const saved=localStorage.getItem("cards_"+boardId);
if(!saved)return;
try {
  const parsed = JSON.parse(saved);
  cards = Array.isArray(parsed) ? parsed : [];
  cards.forEach(createCardElement);
} catch (error) {
  console.error("Could not load collection notes:", error);
  alert("Some saved notes could not be read. The original saved data has been left untouched.");
}

}

/* TODO SAVE */

function updateTodo(cardData,list){

const titleElement = document.querySelector('.card[data-id="'+cardData.id+'"] .title');
if (titleElement) cardData.title = titleElement.innerText;
cardData.items=[];
cardData.updatedAt = new Date().toISOString();

list.querySelectorAll("li").forEach(li=>{
cardData.items.push(li.innerText);
});

saveCards();

}

/* BOARD SIZE */

function resizeBoard(){

const w=document.getElementById("boardWidth").value;
const h=document.getElementById("boardHeight").value;

board.style.width=w+"px";
board.style.height=h+"px";

localStorage.setItem(
"boardSize_"+boardId,
JSON.stringify({w,h})
);

}

/* ZOOM */

function zoomIn(){

zoomLevel+=0.1;

if(zoomLevel>3) zoomLevel=3;

board.style.transform="scale("+zoomLevel+")";
board.style.transformOrigin="top left";

}

function zoomOut(){

zoomLevel-=0.1;

if(zoomLevel<0.3) zoomLevel=0.3;

board.style.transform="scale("+zoomLevel+")";
board.style.transformOrigin="top left";

}

/* UNDO REDO */

document.addEventListener("keydown",function(e){

if(e.ctrlKey && e.key==="z"){

if(historyStack.length===0)return;

redoStack.push(JSON.stringify(cards));

cards=JSON.parse(historyStack.pop());

reloadBoard();

}

if(e.ctrlKey && e.key==="y"){

if(redoStack.length===0)return;

historyStack.push(JSON.stringify(cards));

cards=JSON.parse(redoStack.pop());

reloadBoard();

}

});

function reloadBoard(){

board.innerHTML="";

cards.forEach(createCardElement);

saveCards();

}

/* SELECT TEXT */

function selectAllText(element){

const range=document.createRange();
range.selectNodeContents(element);

const selection=window.getSelection();

selection.removeAllRanges();
selection.addRange(range);

}

/* DOUBLE CLICK ADD */

window.addEventListener("load",function(){

board.addEventListener("dblclick",function(e){

if(e.target.closest(".card")) return;

const rect=board.getBoundingClientRect();

const x=e.clientX-rect.left;
const y=e.clientY-rect.top;

addTextCardAt(x,y);

});

});


/* COLLECTION HEADER + NOTE SEARCH */
try {
  const savedBoards = JSON.parse(localStorage.getItem("boards") || "[]");
  const activeBoard = savedBoards.find(item => String(item.id) === String(boardId));
  const heading = document.getElementById("boardHeading");
  if (heading && activeBoard) heading.textContent = activeBoard.name;
} catch (error) { console.warn("Could not load collection name", error); }

const cardSearch = document.getElementById("searchBox");
if (cardSearch) {
  cardSearch.addEventListener("input", function () {
    const term = cardSearch.value.trim().toLowerCase();
    document.querySelectorAll("#board .card").forEach(card => {
      const text = card.innerText.toLowerCase();
      card.style.opacity = (!term || text.includes(term)) ? "1" : "0.18";
      card.style.filter = (term && text.includes(term)) ? "drop-shadow(0 0 5px rgba(40,80,55,.45))" : "none";
    });
  });
}

/* START */

loadCards();

/* LOAD SIZE */

const savedSize=localStorage.getItem(
"boardSize_"+boardId
);

if(savedSize){

const size=JSON.parse(savedSize);

board.style.width=size.w+"px";
board.style.height=size.h+"px";

document.getElementById("boardWidth").value=size.w;
document.getElementById("boardHeight").value=size.h;

}

/* STRING CONNECTIONS */
let connections=[];
let activeConnection=null;
let connectionPreview=null;

function connectionsKey(){ return "connections_"+boardId; }
function saveConnections(){ localStorage.setItem(connectionsKey(),JSON.stringify(connections)); }
function loadConnections(){
const saved=localStorage.getItem(connectionsKey());
connections=saved?JSON.parse(saved):[];
}

function ensureConnectionLayer(){
let layer=document.getElementById("connectionLayer");
if(layer)return layer;
board.style.position="relative";
layer=document.createElementNS("http://www.w3.org/2000/svg","svg");
layer.id="connectionLayer";
layer.setAttribute("aria-hidden","true");
layer.style.cssText="position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:1";
const defs=document.createElementNS("http://www.w3.org/2000/svg","defs");
const marker=document.createElementNS("http://www.w3.org/2000/svg","marker");
marker.setAttribute("id","stringArrow"); marker.setAttribute("viewBox","0 0 10 10");
marker.setAttribute("refX","8"); marker.setAttribute("refY","5");
marker.setAttribute("markerWidth","6"); marker.setAttribute("markerHeight","6"); marker.setAttribute("orient","auto");
const arrow=document.createElementNS("http://www.w3.org/2000/svg","path");
arrow.setAttribute("d","M 0 0 L 10 5 L 0 10 z"); arrow.setAttribute("fill","#735b43");
marker.appendChild(arrow); defs.appendChild(marker); layer.appendChild(defs); board.prepend(layer);
return layer;
}

function cardPoint(card,side){
const points={
left:{x:card.offsetLeft,y:card.offsetTop+card.offsetHeight/2},
right:{x:card.offsetLeft+card.offsetWidth,y:card.offsetTop+card.offsetHeight/2},
top:{x:card.offsetLeft+card.offsetWidth/2,y:card.offsetTop},
bottom:{x:card.offsetLeft+card.offsetWidth/2,y:card.offsetTop+card.offsetHeight}
};
return points[side]||points.right;
}

function sideVector(side){
return {left:{x:-1,y:0},right:{x:1,y:0},top:{x:0,y:-1},bottom:{x:0,y:1}}[side]||{x:1,y:0};
}

function stringPath(from,to,fromSide,toSide){
const curve=Math.max(55,Math.min(150,Math.hypot(to.x-from.x,to.y-from.y)/2));
const startDirection=sideVector(fromSide);
const endDirection=sideVector(toSide);
return "M "+from.x+" "+from.y+
" C "+(from.x+startDirection.x*curve)+" "+(from.y+startDirection.y*curve)+
", "+(to.x-endDirection.x*curve)+" "+(to.y-endDirection.y*curve)+
", "+to.x+" "+to.y;
}

function addStringPath(layer,from,to,fromSide,toSide,isPreview){
const path=document.createElementNS("http://www.w3.org/2000/svg","path");
path.setAttribute("d",stringPath(from,to,fromSide,toSide));
path.setAttribute("fill","none"); path.setAttribute("stroke",isPreview?"#b99b77":"#735b43");
path.setAttribute("stroke-width",isPreview?"2":"3"); path.setAttribute("stroke-linecap","round");
path.setAttribute("stroke-dasharray",isPreview?"5 5":"1 6");
if(!isPreview)path.setAttribute("marker-end","url(#stringArrow)");
layer.appendChild(path); return path;
}

function renderConnections(){
const layer=ensureConnectionLayer();
[...layer.querySelectorAll(".connectionString")].forEach(path=>path.remove());
connections=connections.filter(connection=>document.querySelector('.card[data-id="'+connection.from+'"]')&&document.querySelector('.card[data-id="'+connection.to+'"]'));
connections.forEach(connection=>{
const from=document.querySelector('.card[data-id="'+connection.from+'"]');
const to=document.querySelector('.card[data-id="'+connection.to+'"]');
const fromSide=connection.fromSide||"right";
const toSide=connection.toSide||"left";
const path=addStringPath(layer,cardPoint(from,fromSide),cardPoint(to,toSide),fromSide,toSide,false);
path.classList.add("connectionString");
});
}

function nearestSide(card,event){
const rect=card.getBoundingClientRect();
const distances={left:Math.abs(event.clientX-rect.left),right:Math.abs(event.clientX-rect.right),top:Math.abs(event.clientY-rect.top),bottom:Math.abs(event.clientY-rect.bottom)};
return Object.keys(distances).reduce((closest,side)=>distances[side]<distances[closest]?side:closest,"left");
}

function decorateCardForConnections(card,cardData){
if(card.querySelector(".connectionHandle"))return;
const positions={left:"left:-10px;top:50%;transform:translateY(-50%)",right:"right:-10px;top:50%;transform:translateY(-50%)",top:"top:-10px;left:50%;transform:translateX(-50%)",bottom:"bottom:-10px;left:50%;transform:translateX(-50%)"};
Object.entries(positions).forEach(([side,position])=>{
const handle=document.createElement("button");
handle.type="button"; handle.className="connectionHandle"; handle.dataset.side=side;
handle.title="Drag from this edge to connect cards"; handle.setAttribute("aria-label","Connect from "+side+" edge");
handle.textContent="●";
handle.style.cssText="position:absolute;"+position+";width:18px;height:18px;border:2px solid #735b43;border-radius:50%;background:#f8ead2;color:#735b43;line-height:10px;padding:0;cursor:crosshair;z-index:5";
card.appendChild(handle);
handle.addEventListener("mousedown",function(event){
event.preventDefault(); event.stopPropagation();
activeConnection={from:String(cardData.id),fromSide:side,start:cardPoint(card,side)};
const layer=ensureConnectionLayer();
connectionPreview=addStringPath(layer,activeConnection.start,activeConnection.start,side,side,true);
connectionPreview.classList.add("connectionPreview");
});
});
card.querySelector(".delete").addEventListener("click",function(){
connections=connections.filter(connection=>String(connection.from)!==String(cardData.id)&&String(connection.to)!==String(cardData.id));
saveConnections(); renderConnections();
});
}

const originalCreateCardElement=createCardElement;
createCardElement=function(cardData){ const card=originalCreateCardElement(cardData); decorateCardForConnections(card,cardData); return card; };
loadConnections();
document.querySelectorAll(".card").forEach(card=>{
const cardData=cards.find(item=>String(item.id)===String(card.dataset.id));
if(cardData)decorateCardForConnections(card,cardData);
});
renderConnections();
const requestedFocusCard = sessionStorage.getItem("focusCardId");
if (requestedFocusCard) {
  sessionStorage.removeItem("focusCardId");
  const targetCard = document.querySelector('.card[data-id="'+requestedFocusCard+'"]');
  if (targetCard) {
    targetCard.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
    targetCard.style.outline = "3px solid rgba(72,103,78,.7)";
    setTimeout(() => { targetCard.style.outline = ""; }, 1800);
  }
}

document.addEventListener("mousemove",function(event){
if(activeConnection&&connectionPreview){
const rect=board.getBoundingClientRect();
const point={x:(event.clientX-rect.left)/zoomLevel,y:(event.clientY-rect.top)/zoomLevel};
connectionPreview.setAttribute("d",stringPath(activeConnection.start,point,activeConnection.fromSide,activeConnection.fromSide));
}
if(event.buttons)renderConnections();
});

document.addEventListener("mouseup",function(event){
if(!activeConnection)return;
const target=event.target.closest(".card");
if(target&&String(target.dataset.id)!==activeConnection.from){
const toSide=nearestSide(target,event);
const exists=connections.some(connection=>String(connection.from)===activeConnection.from&&String(connection.to)===String(target.dataset.id)&&connection.fromSide===activeConnection.fromSide&&(connection.toSide||"left")===toSide);
if(!exists){
connections.push({id:Date.now(),from:activeConnection.from,to:String(target.dataset.id),fromSide:activeConnection.fromSide,toSide});
saveConnections();
}
}
if(connectionPreview)connectionPreview.remove();
connectionPreview=null; activeConnection=null; renderConnections();
});
