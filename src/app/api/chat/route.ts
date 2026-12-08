import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { z } from "zod";
import OpenAI from "openai";
import { INSTRUCCIONES, construirContexto } from "@/lib/chatbot";
import { permitir, permitirPorIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// gpt-4o-mini por defecto: el chat se usa mucho más que el generador del blog y
// para responder sobre la ficha de la alumna no hace falta el modelo grande.
const MODELO = process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";

// Solo se envían al modelo los últimos mensajes: la conversación de un chat de
// soporte no necesita más memoria y así el coste por pregunta no se dispara.
const MAX_TURNOS = 12;

const esquema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(2000),
      })
    )
    .min(1)
    .max(40),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const userId = (session.user as any)?.id;
    if (!userId) {
      return NextResponse.json({ error: "Sesión sin usuario" }, { status: 400 });
    }

    if (!process.env.OPENAI_API_KEY) {
      console.error("Chat: falta OPENAI_API_KEY");
      return NextResponse.json(
        { error: "El asistente no está disponible ahora mismo." },
        { status: 503 }
      );
    }

    // Cada mensaje cuesta dinero: se limita por alumna (el caso real) y por IP
    // (por si alguien reutiliza una sesión desde un script).
    if (!permitir(`chat:${userId}`, 20, 5 * 60_000)) {
      return NextResponse.json(
        { error: "Has escrito muchos mensajes seguidos. Prueba de nuevo en unos minutos." },
        { status: 429 }
      );
    }
    if (!permitirPorIp(req, "chat", 60, 5 * 60_000)) {
      return NextResponse.json({ error: "Demasiadas peticiones." }, { status: 429 });
    }

    const cuerpo = await req.json();
    const datos = esquema.safeParse(cuerpo);
    if (!datos.success) {
      return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
    }

    const historial = datos.data.messages.slice(-MAX_TURNOS);
    const contexto = await construirContexto(userId);

    const respuesta = await openai.chat.completions.create({
      model: MODELO,
      temperature: 0.6,
      max_tokens: 600,
      stream: true,
      messages: [
        { role: "system", content: `${INSTRUCCIONES}\n\n${contexto}` },
        ...historial,
      ],
    });

    // Se devuelve texto plano en streaming para que el widget vaya pintando la
    // respuesta según llega, en lugar de dejar a la alumna mirando un spinner.
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const trozo of respuesta) {
            const texto = trozo.choices[0]?.delta?.content;
            if (texto) controller.enqueue(encoder.encode(texto));
          }
        } catch (error) {
          console.error("Error durante el streaming del chat:", error);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    console.error("Error en el chat de alumnas:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
