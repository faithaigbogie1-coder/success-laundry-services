import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/schemas";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request:Request) {
  if(!rateLimit(request,"contact",5,60*60_000))return Response.json({error:"Too many messages. Please wait before trying again."},{status:429});
  try {const parsed=contactSchema.safeParse(await request.json());if(!parsed.success)return Response.json({error:"Check your contact details and message, then try again."},{status:400});const message=await prisma.contactMessage.create({data:parsed.data,select:{id:true}});return Response.json({received:true,id:message.id},{status:201});}
  catch{return Response.json({error:"We could not save your message because the database is unavailable. Configure DATABASE_URL and apply the database migration, then try again."},{status:503});}
}
