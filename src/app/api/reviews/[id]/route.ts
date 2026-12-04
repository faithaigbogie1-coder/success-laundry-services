import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/authz";
import { Role, ReviewStatus } from "@/generated/prisma/client";

export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}) {
  const access=await apiUser([Role.ADMIN]);if(access.response)return access.response;
  const {id}=await params;try{const {status}=await request.json();if(![ReviewStatus.APPROVED,ReviewStatus.REJECTED].includes(status))return Response.json({error:"Choose approve or reject."},{status:400});const review=await prisma.review.update({where:{id},data:{status},select:{id:true,status:true}});return Response.json({review});}
  catch{return Response.json({error:"Could not update this review."},{status:400});}
}
