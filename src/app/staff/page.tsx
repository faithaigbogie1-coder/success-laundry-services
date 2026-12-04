import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Role } from "@/generated/prisma/client";
import { SignOutButton } from "@/components/SignOutButton";
import { StatusControl } from "@/components/AdminControls";
import { statusLabels } from "@/lib/orders";
import { OrderPricingControl } from "@/components/OrderPricingControl";

export const metadata:Metadata={title:"Laundry staff dashboard"};
export const dynamic="force-dynamic";

export default async function StaffPage(){const session=await auth();if(!session?.user)redirect("/login");if(session.user.role===Role.ADMIN)redirect("/admin");if(session.user.role!==Role.STAFF)redirect("/account");const bookings=await prisma.booking.findMany({where:{assignedStaffId:session.user.id},orderBy:{pickupDate:"asc"},take:50,include:{items:{select:{id:true,serviceName:true,priceNaira:true,priceUnit:true,quantity:true,lineTotalNaira:true}}}});return <><section className="page-hero"><div className="container" style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:20}}><div><span className="eyebrow"><i/> LAUNDRY TEAM</span><h1>Your assigned orders.</h1><p>View relevant pickup details and update orders assigned to you.</p></div><SignOutButton/></div></section><section className="section"><div className="container"><h2 style={{marginTop:0,color:"#102b46",fontFamily:"Georgia,serif",fontSize:30,fontWeight:500}}>Assigned laundry</h2>{bookings.length===0?<div className="empty-state"><strong>No assigned orders.</strong>Your administrator will assign orders here.</div>:<div style={{display:"grid",gap:15}}>{bookings.map(booking=><article className="panel" key={booking.id}><div style={{display:"flex",justifyContent:"space-between",gap:15,flexWrap:"wrap"}}><div><span className="eyebrow"><i/> {booking.orderId}</span><h3 style={{margin:"12px 0 7px",color:"#102b46",fontFamily:"Georgia,serif",fontSize:23,fontWeight:500}}>{statusLabels[booking.status]}</h3><p style={{color:"#6f8493",fontSize:12,lineHeight:1.7}}>{booking.items.map(item=>item.serviceName).join(", ")}<br/>{booking.pickupDate.toLocaleDateString()} · {booking.pickupTime}<br/>{booking.pickupAddress}<br/>{booking.phone}</p></div><StatusControl orderId={booking.orderId} status={booking.status}/></div><OrderPricingControl orderId={booking.orderId} items={booking.items.map(item=>({...item,quantity:item.quantity===null?null:Number(item.quantity)}))} totalNaira={booking.totalNaira} paymentStatus={booking.paymentStatus}/>{booking.notes&&<p className="alert">Customer instructions: {booking.notes}</p>}</article>)}</div>}</div></section></>}
