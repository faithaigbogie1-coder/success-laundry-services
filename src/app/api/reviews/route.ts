import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/schemas";
import { rateLimit } from "@/lib/rate-limit";
import { Role, ReviewStatus } from "@/generated/prisma/client";

export async function GET() {
  try{const reviews=await prisma.review.findMany({where:{status:ReviewStatus.APPROVED},orderBy:{createdAt:"desc"},take:12,select:{id:true,rating:true,content:true,createdAt:true}});return Response.json({reviews});}
  catch{return Response.json({reviews:[]});}
}

export async function POST(request:Request) {
  if(!rateLimit(request,"review",5,60*60_000))return Response.json({error:"Too many review submissions. Try again later."},{status:429});
  const session=await auth();if(!session?.user)return Response.json({error:"Sign in to leave a review."},{status:401});if(session.user.role!==Role.CUSTOMER)return Response.json({error:"Only customers can leave reviews."},{status:403});
  try{const body=await request.json();const parsed=reviewSchema.safeParse(body);if(!parsed.success||typeof body.orderId!=="string")return Response.json({error:"Add a valid rating, review and order ID, and agree to public display."},{status:400});const booking=await prisma.booking.findFirst({where:{orderId:body.orderId.trim().toUpperCase(),customerId:session.user.id,status:"DELIVERED"},select:{id:true}});if(!booking)return Response.json({error:"Reviews are available after an order has been delivered."},{status:403});const review=await prisma.review.create({data:{...parsed.data,bookingId:booking.id,customerId:session.user.id},select:{id:true,status:true}});return Response.json({review,message:"Your review was sent for approval."},{status:201});}
  catch{return Response.json({error:"This order may already have a review, or the service is unavailable."},{status:409});}
}
