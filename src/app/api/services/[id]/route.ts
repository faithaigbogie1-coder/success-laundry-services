import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/authz";
import { serviceSchema } from "@/lib/schemas";
import { Role } from "@/generated/prisma/client";

export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}) {
  const access=await apiUser([Role.ADMIN]);if(access.response)return access.response;
  const {id}=await params;
  try {const data=serviceSchema.parse(await request.json());const slug=data.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");const service=await prisma.service.update({where:{id},data:{...data,slug}});return Response.json({service});}
  catch{return Response.json({error:"Could not update this service."},{status:400});}
}

export async function DELETE(_request:Request,{params}:{params:Promise<{id:string}>}) {
  const access=await apiUser([Role.ADMIN]);if(access.response)return access.response;
  const {id}=await params;
  try {const service=await prisma.service.update({where:{id},data:{active:false}});return Response.json({service});}
  catch{return Response.json({error:"Could not remove this service."},{status:400});}
}
