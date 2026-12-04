import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/authz";
import { Role } from "@/generated/prisma/client";

export async function PATCH(_request:Request,{params}:{params:Promise<{id:string}>}){const access=await apiUser([Role.ADMIN]);if(access.response)return access.response;const{id}=await params;try{const message=await prisma.contactMessage.update({where:{id},data:{readAt:new Date()},select:{id:true,readAt:true}});return Response.json({message});}catch{return Response.json({error:"Could not update this message."},{status:400});}}
