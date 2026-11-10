import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    
    // 1. Total users (excluding self)
    const userCount = await prisma.user.count({
      where: { role: "USER" },
    });
    
    // Dates for filtering
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // 2. Reservations today
    const reservationsTodayList = await prisma.booking.findMany({
      where: {
        dateTime: {
          gte: today,
          lt: tomorrow,
        },
        status: { in: ["CONFIRMADA", "REALIZADA", "PENDIENTE_PAGO"] },
      },
      include: { user: { select: { id: true, name: true, phone: true, category: true, federation: true } } },
      orderBy: { dateTime: "asc" },
    });
    
    // 3. Revenue this month
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Revenue from paid plans
    const paidPlans = await prisma.userPlan.findMany({
      where: {
        paymentStatus: "PAGADO",
        createdAt: { gte: firstDayOfMonth },
      },
      include: { plan: true },
    });
    
    // pricePaid guarda lo que se cobro en su dia; plan.price solo cubre los
    // registros antiguos anteriores a esa columna.
    const plansRevenue = paidPlans.reduce(
      (acc: number, up: any) => acc + (up.pricePaid ?? up.plan.price),
      0
    );

    // Revenue from confirmed/completed single bookings (not using a plan)
    const paidSingleBookings = await prisma.booking.findMany({
      where: {
        userPlanId: null,
        status: { in: ["CONFIRMADA", "REALIZADA"] },
        dateTime: { gte: firstDayOfMonth },
      },
    });

    // Tarifa vigente de la clase suelta, leida de BD: antes estaba fijada a
    // 20/35 y se quedaba obsoleta en cada subida de precios.
    const clasesSueltas = await prisma.plan.findMany({
      where: { totalSessions: 1 },
      select: { type: true, price: true },
    });
    const precioSuelta = new Map(clasesSueltas.map((p: any) => [p.type, p.price]));

    const singleRevenue = paidSingleBookings.reduce((acc: number, b: any) => {
      return acc + (precioSuelta.get(b.modality) ?? 0);
    }, 0);

    const monthlyRevenue = plansRevenue + singleRevenue;
    
    // 4. Pending payments
    const pendingBookingsList = await prisma.booking.findMany({
      where: { status: "PENDIENTE_PAGO" },
      include: { user: { select: { id: true, name: true, phone: true, category: true, federation: true } } },
      orderBy: { dateTime: "asc" },
    });
    
    // 5. Recent notifications/activity
    const recentActivity = await prisma.booking.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true } } },
    });
    
    // Check if refresh token is in DB or ENV
    let hasRefreshToken = !!process.env.GOOGLE_REFRESH_TOKEN;
    if (!hasRefreshToken) {
      const storedConfig = await prisma.adminTask.findUnique({
        where: { id: "google-calendar-config" }
      }).catch(() => null);
      if (storedConfig?.description) {
        hasRefreshToken = true;
      }
    }

    const googleCalendarEnabled = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && hasRefreshToken);
    
    return NextResponse.json({
      userCount,
      reservationsToday: reservationsTodayList.length,
      todayBookings: reservationsTodayList,
      monthlyRevenue,
      // Tarifa vigente de la clase suelta por modalidad, para que el panel pueda
      // sumar al vuelo lo que acaba de cobrar sin volver a incrustar importes.
      precioClaseSuelta: Object.fromEntries(precioSuelta),
      pendingPayments: pendingBookingsList.length,
      pendingBookings: pendingBookingsList,
      recentActivity,
      googleCalendarEnabled,
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json(
      { error: "Error interno" },
      { status: 500 }
    );
  }
}
