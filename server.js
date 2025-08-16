import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import { collectDefaultMetrics, Registry, Counter } from 'prom-client';
import { routes } from './routes.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const useDB = process.env.USE_MONGO === 'true';
let db = null;
if (useDB) {
  const client = new MongoClient(process.env.MONGO_URI || 'mongodb://mongo:27017');
  await client.connect();
  db = client.db(process.env.MONGO_DB || 'events');
}

const r = routes({ db, useDB });
app.get('/api/events', r.getEvents);

const register = new Registry();
collectDefaultMetrics({ register });
const regCounter = new Counter({ name:'registrations_total', help:'Total registrations', registers:[register] });

app.post('/api/register', (req,res,next)=>{ regCounter.inc(); next(); }, r.register);
app.get('/api/registrations', r.listRegs);
app.get('/health', (_,res)=>res.send('OK'));
app.get('/metrics', async (_,res)=>{ res.set('Content-Type', register.contentType); res.end(await register.metrics()); });

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log(`API on ${PORT}`));