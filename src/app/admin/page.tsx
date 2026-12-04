import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Role, OrderStatus, ReviewStatus } from "@/generated/prisma/client";
import { SignOutButton } from "@/components/SignOutButton";
import { AdminControls } from "@/components/AdminControls";

export const metadata:Metadata={title:"Administrator dashboard"};
export const dynamic="force-dynamic";

export default async function AdminPage(){
  const session=await auth();if(!session?.user)redirect("/login");if(session.user.role!==Role.ADMIN)redirect("/account");
  const activeStatuses=[OrderStatus.BOOKING_CONFIRMED,OrderStatus.PICKUP_SCHEDULED,OrderStatus.LAUNDRY_RECEIVED,OrderStatus.WASHING_IN_PROGRESS,OrderStatus.DRYING_IN_PROGRESS,OrderStatus.IRONING_AND_PACKAGING,OrderStatus.READY_FOR_DELIVERY,OrderStatus.OUT_FOR_DELIVERY];
  const [totalBookings,pendingCount,activeCount,customerCount,bookings,services,staff,users,reviews,messages]=await Promise.all([
    prisma.booking.count(),prisma.booking.count({where:{status:OrderStatus.PENDING}}),prisma.booking.count({where:{status:{in:activeStatuses}}}),prisma.user.count({where:{role:Role.CUSTOMER}}),
    prisma.booking.findMany({orderBy:[{status:"asc"},{createdAt:"desc"}],take:50,include:{customer:{select:{name:true,email:true}},items:{select:{id:true,serviceName:true,priceNaira:true,priceUnit:true,quantity:true,lineTotalNaira:true}},assignedStaff:{select:{id:true,name:true}}}}),
    prisma.service.findMany({orderBy:{name:"asc"}}),
    prisma.user.findMany({where:{role:Role.STAFF},orderBy:{name:"asc"},select:{id:true,name:true,email:true,role:true,active:true,phone:true}}),
    prisma.user.findMany({where:{role:{in:[Role.CUSTOMER,Role.STAFF]}},orderBy:{createdAt:"desc"},take:100,select:{id:true,name:true,email:true,role:true,active:true,phone:true}}),
    prisma.review.findMany({where:{status:{in:[ReviewStatus.PENDING_APPROVAL,ReviewStatus.APPROVED]}},orderBy:{createdAt:"desc"},take:40,include:{customer:{select:{name:true}},booking:{select:{orderId:true}}}}),
    prisma.contactMessage.findMany({orderBy:{createdAt:"desc"},take:50}),
  ]);
  const reviewRows=reviews.map(review=>({...review,status:review.status as ReviewStatus,createdAt:review.createdAt.toISOString()}));
  return <><section className="page-hero"><div className="container" style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:20}}><div><span className="eyebrow"><i/> SUCCESS LAUNDRY · ADMIN</span><h1>Operations, in one place.</h1><p>Review pickup requests, update orders, keep prices current, and manage your team.</p><a href="#admin-bookings" className="button button-dark" style={{marginTop:12}}>{pendingCount?`Review ${pendingCount} pending order${pendingCount===1?"":"s"}`:"View all orders"}</a></div><SignOutButton/></div></section><section className="section"><div className="container"><div className="stat-grid">{[["All bookings",totalBookings],["Awaiting review",pendingCount],["In progress",activeCount],["Customers",customerCount]].map(([label,count])=><article className="stat-card" key={String(label)}><span>{label}</span><strong>{count}</strong></article>)}</div><AdminControls bookings={bookings.map(booking=>({...booking,pickupDate:booking.pickupDate.toISOString(),totalNaira:booking.totalNaira,items:booking.items.map(item=>({...item,quantity:item.quantity===null?null:Number(item.quantity)}))}))} services={services} staff={staff} users={users} reviews={reviewRows} messages={messages.map(message=>({...message,createdAt:message.createdAt.toISOString(),readAt:message.readAt?.toISOString()??null}))}/></div></section></>;
}
