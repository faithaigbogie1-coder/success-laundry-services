import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/schemas";
import { rateLimit } from "@/lib/rate-limit";
import { Role } from "@/generated/prisma/client";

export async function POST(request:Request) {
  if(!rateLimit(request,"register",5,60*60_000))return Response.json({error:"Too many attempts. Please wait before trying again."},{status:429});
  try {
    const parsed=registerSchema.safeParse(await request.json());if(!parsed.success)return Response.json({error:"Add a name, valid email, phone number and password of at least 10 characters."},{status:400});
    const {name,email,phone,password}=parsed.data;
    const existing=await prisma.user.findUnique({where:{email},select:{id:true}});if(existing)return Response.json({error:"An account with that email already exists."},{status:409});
    const user=await prisma.user.create({data:{name,email,phone,passwordHash:await bcrypt.hash(password,12),role:Role.CUSTOMER},select:{id:true,name:true,email:true}});
    return Response.json({user},{status:201});
  }catch{return Response.json({error:"Account creation is temporarily unavailable. Configure DATABASE_URL and apply the database migration, then try again."},{status:503});}
}
