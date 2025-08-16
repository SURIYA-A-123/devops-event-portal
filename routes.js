export function routes({ db, useDB }) {
  const mem = [];
  const events = [
    { id:"E1", title:"Hackathon",  date:"2025-09-05", venue:"Auditorium" },
    { id:"E2", title:"Tech Talk",  date:"2025-09-10", venue:"Seminar Hall" },
    { id:"E3", title:"Robotics",   date:"2025-09-15", venue:"Lab-3" }
  ];
  return {
    getEvents: (req,res)=>res.json(events),
    register: async (req,res)=>{
      const {name,email,dept,eventId} = req.body||{};
      if(!name||!email||!dept||!eventId) return res.status(400).json({error:"invalid"});
      const doc = {name,email,dept,eventId,ts:new Date()};
      if (useDB && db) await db.collection('registrations').insertOne(doc);
      else mem.push(doc);
      res.status(201).json({ok:true});
    },
    listRegs: async (req,res)=>{
      if (useDB && db) res.json(await db.collection('registrations').find().limit(100).toArray());
      else res.json(mem);
    }
  };
}