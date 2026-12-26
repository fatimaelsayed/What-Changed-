import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const w=window.innerWidth;
const h=window.innerHeight;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(75,w/h,0.1,1000);
camera.position.z=2.2;
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(w,h);
document.body.appendChild(renderer.domElement);
new OrbitControls(camera,renderer.domElement);  

const loader=new THREE.TextureLoader();
const geometry=new THREE.IcosahedronGeometry(1,12);
const material=new THREE.MeshBasicMaterial({
  map:loader.load('https://cdn.jsdelivr.net/npm/three-globe@2.31.0/example/img/earth-night.jpg')});
material.map.colorSpace=THREE.SRGBColorSpace;
const earth=new THREE.Mesh(geometry,material);
scene.add(earth);
function animate(){
  requestAnimationFrame(animate);
  earth.rotation.y+=0.001;
  renderer.render(scene,camera);
}
animate();

function resize(){
  camera.aspect=window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth,window.innerHeight);
}
window.addEventListener('resize',resize);
resize();

document.getElementById("preloader").classList.add("done")

let countryApi={
  fetchcountry:function(code){
    fetch('https://api.worldbank.org/v2/country/'+code+'?format=json')
    .then((response)=>{
      if(!response.ok){
        alert("Country not found");
        return;
    }
    return response.json();
  })
  .then((data)=>{
    if(!data || !data[1]){
      return;
    }
    this.DisplayCountry(data[1][0]);
  });
 },

  DisplayCountry:function(country){
  const button=document.createElement("button");  
  button.textContent=country.name.split(',')[0];
  button.addEventListener("click",()=>{
    infoApi.fetchInfo(country);
    worldbankApi.search(country.iso2Code);
  });
  document.getElementById("chips").appendChild(button);
 }
};

countryApi.fetchcountry("US");
countryApi.fetchcountry("LB");
countryApi.fetchcountry("JP");
countryApi.fetchcountry("FR");
countryApi.fetchcountry("IN");
countryApi.fetchcountry("BR");
countryApi.fetchcountry("KE");
countryApi.fetchcountry("EG");

let infoApi={
  fetchInfo:function(country){
    const name=country.name.split(',')[0];

    document.getElementById("name").textContent=name;
    document.getElementById("meta").textContent=country.capitalCity+', '+country.region.value;
    document.getElementById("flag").src='https://flagcdn.com/w80/'+country.iso2Code.toLowerCase()+'.png';
    document.getElementById("blurb").textContent='Loading...';
    document.getElementById("dossier").classList.add("open");

    fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+name.replaceAll(' ','_'))
    .then((response)=>{
      if(!response.ok){
        document.getElementById("blurb").textContent='No information available.';
        return;
      }
      return response.json();
    })
    .then((data)=>{
      if(!data){
        return;
      }
      this.displayInfo(data);
    });
  },

  displayInfo:function(data){
    document.getElementById("blurb").textContent=data.extract;
    document.getElementById("source").href=data.content_urls.desktop.page;
  }
  };

  document.querySelector("#dossier .close").addEventListener("click",()=>{
    document.getElementById("dossier").classList.remove("open");
  });

let worldbankApi={
  country:'',

  search:function(code){
    document.getElementById("save").disabled=true;
    this.country=code;
    document.getElementById("chart").innerHTML='';
    this.fetchData(code, 'SP.POP.TOTL');
    this.fetchData(code, 'NY.GDP.MKTP.CD');
    this.fetchData(code, 'IT.NET.USER.ZS');
    this.fetchData(code, 'EG.FEC.RNEW.ZS');
  },

  fetchData:function(code, indicator){
    fetch('https://api.worldbank.org/v2/country/'+code+'/indicator/'+indicator+'?format=json&date=2015:2026')
    .then((response)=>{
      if(!response.ok){
        alert("Data not found");
        return;
      } 
      return response.json();
    })  
    .then((data)=>{
      if(!data || !data[1] || code!==this.country){ 
        return;
      }
      this.displayData(data[1]);
    });
  },
  
  displayData:function(rows){
    const oldest=rows[rows.length-1];
    let newest=rows[0];

    for(let i=0;i<rows.length;i++){
      if(rows[i].value!==null){
        newest=rows[i];
        break;
      }
    }
    const line=document.createElement("p");
    line.textContent=newest.indicator.value+': '+this.show(oldest.value)+' in 2015 '+this.show(newest.value)+"in 2026";
    document.getElementById("chart").appendChild(line);

    if(document.getElementById("chart").children.length>=4){
      document.getElementById("save").disabled=false;
    }
  },
  show:function(number){
    if(number===null){
      return "No data";
    } 
    return number.toLocaleString('en',{notation:'compact'});
  }
}

let savedentries=JSON.parse(localStorage.getItem("journalentries"))||[];

function saveEntry(){
  localStorage.setItem("journalentries",JSON.stringify(savedentries));
  renderEntries();
}

function addEntry(){
  const entry={
    country:document.getElementById("name").textContent,
    data:document.getElementById("chart").innerHTML
  };
  savedentries.push(entry);
  saveEntry();
}

function renderEntries(){
  const list=document.getElementById("entries");
  list.innerHTML='';
  document.getElementById("count").textContent=savedentries.length;

  for(let i=0;i<savedentries.length;i++){
    const card=document.createElement("article");
    card.innerHTML='<h3></h3><p class="data"></p><button>Delete</button>';
    card.querySelector("h3").textContent=savedentries[i].country;
    card.querySelector(".data").innerHTML=savedentries[i].data;
    card.querySelector(".data").style.whiteSpace="pre-line";

    card.querySelector("button").addEventListener("click",()=>{
      deleteEntry(i);
    });
    list.appendChild(card);
  }
}

function deleteEntry(i){
  savedentries.splice(i,1);
  saveEntry();
}

function clearEntries(){
  savedentries=[];
  saveEntry();
}

document.getElementById("save").addEventListener("click",addEntry);
document.getElementById("clear").addEventListener("click",clearEntries);
document.getElementById("journalToggle").addEventListener("click",()=>{
  document.getElementById("journal").classList.toggle("open");
});
document.querySelector("#journal .close").addEventListener("click",()=>{
  document.getElementById("journal").classList.remove("open");
});

renderEntries();  