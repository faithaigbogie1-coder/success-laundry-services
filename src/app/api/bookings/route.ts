import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { bookingSchema } from "@/lib/schemas";
import { makeOrderId } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { OrderStatus, Role } from "@/generated/prisma/client";

export async function POST(request:Request) {
  if(!rateLimit(request,"booking",10))return Response.json({error:"Too many booking requests. Try again shortly."},{status:429});
  const session=await auth();if(!session?.user)return Response.json({error:"Sign in before placing a booking."},{status:401});
  if(session.user.role!==Role.CUSTOMER)return Response.json({error:"Customer accounts can place bookings."},{status:403});
  try {
    const parsed=bookingSchema.safeParse(await request.json());if(!parsed.success)return Response.json({error:"Check the selected services and pickup details, then try again."},{status:400});
    const input=parsed.data;const today=new Date().toLocaleDateString("en-CA");if(input.pickupDate<today)return Response.json({error:"Choose today or a future pickup date."},{status:400});
    const services=await prisma.service.findMany({where:{id:{in:input.serviceIds},active:true}});
    const slugMatches=services.length===input.serviceIds.length?services:await prisma.service.findMany({where:{OR:[{id:{in:input.serviceIds}},{slug:{in:input.serviceIds}}],active:true}});
    const byId=new Map(slugMatches.flatMap(service=>[[service.id,service] as const,[service.slug,service] as const]));
    const chosen=input.serviceIds.map(id=>byId.get(id)).filter((service):service is NonNullable<typeof service>=>Boolean(service));
    if(chosen.length!==new Set(input.serviceIds).size)return Response.json({error:"One or more selected services are no longer available. Refresh the page and try again."},{status:400});
    let orderId=makeOrderId();for(let attempt=0;attempt<4;attempt++){if(!await prisma.booking.findUnique({where:{orderId},select:{id:true}}))break;orderId=makeOrderId();}
    const booking=await prisma.booking.create({data:{orderId,customerId:session.user.id,phone:input.phone,email:session.user.email??input.email,pickupAddress:input.pickupAddress,pickupDate:new Date(`${input.pickupDate}T12:00:00.000Z`),pickupTime:input.pickupTime,notes:input.notes||null,status:OrderStatus.PENDING,items:{create:chosen.map(service=>({serviceId:service.id,serviceName:service.name,priceNaira:service.priceNaira,priceUnit:service.priceUnit}))},statusHistory:{create:{actorId:session.user.id,status:OrderStatus.PENDING,note:"Booking request submitted."}}},select:{orderId:true,status:true,createdAt:true}});
    return Response.json({orderId:booking.orderId,status:booking.status,createdAt:booking.createdAt.toISOString()},{status:201});
  }catch{return Response.json({error:"We could not save your booking. Please check that the database is configured and try again."},{status:503});}
}

export async function GET(request:Request) {
  const session=await auth();if(!session?.user)return Response.json({error:"Sign in to view bookings."},{status:401});
  const url=new URL(request.url);const page=Math.max(1,Number(url.searchParams.get("page"))||1);const limit=Math.min(50,Math.max(1,Number(url.searchParams.get("limit"))||20));
  try {
    const where=session.user.role===Role.ADMIN?{}:session.user.role===Role.STAFF?{assignedStaffId:session.user.id}:{customerId:session.user.id};
    const [bookings,total]=await prisma.$transaction([prisma.booking.findMany({where,orderBy:{createdAt:"desc"},skip:(page-1)*limit,take:limit,include:{customer:{select:{id:true,name:true,email:true}},items:{select:{id:true,serviceName:true,priceNaira:true}},assignedStaff:{select:{id:true,name:true}},_count:{select:{statusHistory:true}}}}),prisma.booking.count({where})]);
    return Response.json({bookings,total,page,limit,pages:Math.ceil(total/limit)});
  }catch{return Response.json({error:"Booking history is temporarily unavailable."},{status:503});}
}
