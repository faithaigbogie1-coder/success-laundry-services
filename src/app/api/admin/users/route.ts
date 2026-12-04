import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { apiUser } from "@/lib/authz";
import { rateLimit } from "@/lib/rate-limit";
import { staffSchema } from "@/lib/schemas";
import { Role } from "@/generated/prisma/client";

export async function GET() {
  const access=await apiUser([Role.ADMIN]);if(access.response)return access.response;
  try{const users=await prisma.user.findMany({where:{role:{in:[Role.CUSTOMER,Role.STAFF]}},orderBy:{createdAt:"desc"},take:100,select:{id:true,name:true,email:true,phone:true,role:true,active:true,createdAt:true}});return Response.json({users});}
  catch{return Response.json({error:"User list is temporarily unavailable."},{status:503});}
}

export async function POST(request:Request) {
  const access=await apiUser([Role.ADMIN]);if(access.response)return access.response;
  if(!rateLimit(request,"staff-create",10,60*60_000))return Response.json({error:"Too many account changes. Try again later."},{status:429});
  const parsed=staffSchema.safeParse(await request.json());if(!parsed.success)return Response.json({error:"Add a name, valid email, phone number and a password of at least 12 characters."},{status:400});
  const {name,email,phone,password}=parsed.data;
  try{const user=await prisma.user.create({data:{name,email,phone,passwordHash:await bcrypt.hash(password,12),role:Role.STAFF},select:{id:true,name:true,email:true,role:true}});return Response.json({user},{status:201});}
  catch{return Response.json({error:"Could not create the staff account. That email may already be in use."},{status:409});}
}
