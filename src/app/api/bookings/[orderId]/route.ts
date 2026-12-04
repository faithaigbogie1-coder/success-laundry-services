import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { canTransition } from "@/lib/orders";
import { statusSchema } from "@/lib/schemas";
import { OrderStatus, Role } from "@/generated/prisma/client";

export async function GET(request:Request,{params}:{params:Promise<{orderId:string}>}) {
  if(!rateLimit(request,"tracking",15))return Response.json({error:"Too many tracking attempts. Try again shortly."},{status:429});
  const {orderId}=await params;
  try {const order=await prisma.booking.findUnique({where:{orderId:orderId.trim().toUpperCase()},select:{orderId:true,status:true,createdAt:true,updatedAt:true,items:{select:{serviceName:true}},statusHistory:{orderBy:{createdAt:"asc"},select:{status:true,createdAt:true}}}});if(!order)return Response.json({error:"We could not find that order. Check the order ID and try again."},{status:404});return Response.json({order});}
  catch{return Response.json({error:"Order tracking is temporarily unavailable because the database is unavailable. Configure DATABASE_URL and apply the database migration, then try again."},{status:503});}
}

export async function PATCH(request:Request,{params}:{params:Promise<{orderId:string}>}) {
  const session=await auth();if(!session?.user)return Response.json({error:"Sign in to update an order."},{status:401});
  if(session.user.role!==Role.ADMIN&&session.user.role!==Role.STAFF)return Response.json({error:"You do not have access to update order statuses."},{status:403});
  const {orderId}=await params;
  try {
    const parsed=statusSchema.safeParse(await request.json());if(!parsed.success)return Response.json({error:"Choose a valid order status."},{status:400});
    const data=parsed.data;const order=await prisma.booking.findUnique({where:{orderId},select:{id:true,status:true,assignedStaffId:true,paymentStatus:true}});if(!order)return Response.json({error:"Order not found."},{status:404});
    const isStaff=session.user.role===Role.STAFF;
    const staffStatuses:OrderStatus[]=[OrderStatus.PICKUP_SCHEDULED,OrderStatus.LAUNDRY_RECEIVED,OrderStatus.WASHING_IN_PROGRESS,OrderStatus.DRYING_IN_PROGRESS,OrderStatus.IRONING_AND_PACKAGING,OrderStatus.READY_FOR_DELIVERY,OrderStatus.OUT_FOR_DELIVERY,OrderStatus.DELIVERED];
    if(isStaff&&(order.assignedStaffId!==session.user.id||!staffStatuses.includes(data.status as OrderStatus)))return Response.json({error:"Staff can update only the progress of orders assigned to them."},{status:403});
    if(data.status===OrderStatus.WASHING_IN_PROGRESS&&order.paymentStatus!=="PAID")return Response.json({error:"The order must be paid before washing can begin."},{status:409});
    const assignmentOnly=!isStaff&&data.status===order.status&&data.staffId!==undefined;
    if(!assignmentOnly&&!canTransition(order.status,data.status as OrderStatus))return Response.json({error:`That status cannot follow ${order.status.toLowerCase().replaceAll("_"," ")}.`},{status:409});
    let staffId=order.assignedStaffId;
    if(!isStaff&&data.staffId){const staff=await prisma.user.findUnique({where:{id:data.staffId},select:{role:true,active:true}});if(!staff||staff.role!==Role.STAFF||!staff.active)return Response.json({error:"Choose an active staff account."},{status:400});staffId=data.staffId;}
    else if(!isStaff&&assignmentOnly)staffId=null;
    const result=await prisma.$transaction(async(tx)=>{const changed=await tx.booking.updateMany({where:{id:order.id,status:order.status},data:{status:data.status,assignedStaffId:staffId,rejectionNote:data.status===OrderStatus.REJECTED?(data.note??null):null}});if(changed.count!==1)return false;if(!assignmentOnly)await tx.orderStatusUpdate.create({data:{bookingId:order.id,actorId:session.user.id,status:data.status,note:data.note??null}});return true;});
    if(!result)return Response.json({error:"This order changed in another session. Refresh and try again."},{status:409});
    return Response.json({ok:true,status:data.status});
  }catch{return Response.json({error:"Could not update the order. Please try again."},{status:503});}
}
