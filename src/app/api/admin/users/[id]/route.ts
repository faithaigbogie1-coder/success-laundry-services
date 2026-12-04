import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/authz";
import { Role } from "@/generated/prisma/client";

export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}) {
  const access=await apiUser([Role.ADMIN]);if(access.response)return access.response;
  const {id}=await params;if(id===access.user?.id)return Response.json({error:"You cannot deactivate your own account."},{status:400});
  try{const body=await request.json();if(typeof body.active!=="boolean")return Response.json({error:"Choose an active or inactive value."},{status:400});const existing=await prisma.user.findUnique({where:{id},select:{role:true}});if(!existing)return Response.json({error:"Account not found."},{status:404});if(existing.role===Role.ADMIN)return Response.json({error:"Admin accounts are managed through secure server configuration."},{status:403});const user=await prisma.user.update({where:{id},data:{active:body.active},select:{id:true,active:true,role:true}});return Response.json({user});}
  catch{return Response.json({error:"Could not update this account."},{status:400});}
}
