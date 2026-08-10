const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;
const DB = path.join(__dirname, "data.json");

const users = [
  {name:"Miran", role:"admin", meals:"both", flexible:true},
  {name:"Ali", role:"user", meals:"both", flexible:true},
  {name:"Sakib", role:"user", meals:"both", flexible:true},
  {name:"Om", role:"user", meals:"lunch", flexible:false},
  {name:"Devdatt", role:"user", meals:"lunch", flexible:false},
  {name:"Sachin", role:"user", meals:"lunch", flexible:false},
  {name:"Ayush", role:"user", meals:"lunch", flexible:false},
  {name:"Mullick Aunty", role:"manager", meals:"manager", flexible:false}
];

const defaultDB = {
  prices:{normal:80, nonveg:100, lunchOnly:100},
  orders:{}
};
if (!fs.existsSync(DB)) fs.writeFileSync(DB, JSON.stringify(defaultDB,null,2));
const readDB=()=>JSON.parse(fs.readFileSync(DB,"utf8"));
const writeDB=d=>fs.writeFileSync(DB,JSON.stringify(d,null,2));

app.use(express.json());
app.use(express.static(path.join(__dirname,"public")));

app.get("/api/users",(req,res)=>res.json(users));
app.get("/api/prices",(req,res)=>res.json(readDB().prices));

app.get("/api/orders",(req,res)=>{
  const db=readDB();
  res.json(db.orders);
});

app.post("/api/orders",(req,res)=>{
  const {date,user,meal,selected,kind="normal"}=req.body;
  const person=users.find(u=>u.name===user);
  if(!person) return res.status(400).json({error:"Unknown user"});
  if(meal==="dinner" && person.meals!=="both") return res.status(400).json({error:"Dinner is not available for this user"});
  if(kind==="nonveg" && !person.flexible) return res.status(400).json({error:"Non-veg selection is not available for this user"});
  const db=readDB();
  db.orders[date] ||= {};
  db.orders[date][user] ||= {};
  if(selected) {
    db.orders[date][user][meal]=true;
    db.orders[date][user][meal+"Kind"]=person.flexible ? kind : "normal";
  } else {
    delete db.orders[date][user][meal];
    delete db.orders[date][user][meal+"Kind"];
  }
  writeDB(db);
  res.json({ok:true});
});

app.post("/api/prices",(req,res)=>{
  const p=req.body;
  const db=readDB();
  db.prices={
    normal:Number(p.normal)||80,
    nonveg:Number(p.nonveg)||100,
    lunchOnly:Number(p.lunchOnly)||100
  };
  writeDB(db);
  res.json(db.prices);
});

app.use((req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT,()=>console.log(`Tiffin Manager running on port ${PORT}`));
