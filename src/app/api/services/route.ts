import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/authz";
import { rateLimit } from "@/lib/rate-limit";
import { serviceSchema } from "@/lib/schemas";
import { Role } from "@/generated/prisma/client";

export async function GET(request: Request) {
  if (!rateLimit(request,"services",80)) return Response.json({error:"Too many requests. Try again shortly."},{status:429});
  try { const services=await prisma.service.findMany({where:{active:true},orderBy:{name:"asc"},select:{id:true,name:true,slug:true,description:true,priceNaira:true,priceUnit:true,active:true}});return Response.json({services}); }
  catch { return Response.json({error:"Service details are temporarily unavailable."},{status:503}); }
}

export async function POST(request:Request) {
  const access=await apiUser([Role.ADMIN]); if(access.response)return access.response;
  try { const data=serviceSchema.parse(await request.json());const slug=data.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");const service=await prisma.service.create({data:{...data,slug}});return Response.json({service},{status:201}); }
  catch(error){if(error instanceof Error&&"issues" in error)return Response.json({error:"Check the service details and try again."},{status:400});return Response.json({error:"Could not save the service. Check whether its name is already in use."},{status:409});}
}
