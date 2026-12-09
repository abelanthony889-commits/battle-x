import { createServer } from 'node:http';
import { Server } from 'socket.io';
const httpServer=createServer();
const io=new Server(httpServer,{cors:{origin:process.env.WEB_ORIGIN??'http://localhost:3000',methods:['GET','POST']}});
type Player={id:string,name:string,x:number,z:number,yaw:number};
const rooms=new Map<string,Map<string,Player>>();
io.on('connection',socket=>{
  let joinedRoom:string|undefined;
  socket.on('room:join',({room,name}:{room:string,name:string})=>{
    const safeRoom=String(room).slice(0,32);joinedRoom=safeRoom;if(!rooms.has(safeRoom))rooms.set(safeRoom,new Map());const players=rooms.get(safeRoom)!;const player:Player={id:socket.id,name:String(name).slice(0,16),x:0,z:0,yaw:0};players.set(socket.id,player);socket.join(safeRoom);socket.emit('room:state',Array.from(players.values()));socket.to(safeRoom).emit('player:joined',player);
  });
  socket.on('player:move',(data:{x:number,z:number,yaw:number})=>{if(!joinedRoom)return;const p=rooms.get(joinedRoom)?.get(socket.id);if(!p)return;const clamp=(n:number)=>Math.max(-75,Math.min(75,Number.isFinite(n)?n:0));p.x=clamp(data.x);p.z=clamp(data.z);p.yaw=Number.isFinite(data.yaw)?data.yaw:0;socket.to(joinedRoom).volatile.emit('player:moved',p);});
  socket.on('disconnect',()=>{if(!joinedRoom)return;const players=rooms.get(joinedRoom);players?.delete(socket.id);socket.to(joinedRoom).emit('player:left',socket.id);if(players?.size===0)rooms.delete(joinedRoom);});
});
const port=Number(process.env.SOCKET_PORT??3001);httpServer.listen(port,()=>console.log(`Battle X Socket.IO server listening on ${port}`));
