import express from "express";
import{createwebsocketservice} from
"/services/createwebsocketservices.service";
import eventRoutes from "./routes/event.routes";

import authRoutes from "./routes/auth.routes";
const app=express();
app.use(express.json());
app.use("/auth",authRoutes);
app.use("/events",eventRoutes);
const server=app.listen(3000,()=>{
  console.log("server running on http://localhost:3000");
});
createwebsocketservice(server);
