import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendContactNotification } from "@/lib/mailtrap";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Expected a JSON body." },
      { status: 400 },
    );
  }
  if (typeof body !== "object" || body === null || Array.isArray(body))
    return NextResponse.json({ error: "Invalid message." }, { status: 400 });
  const fields = body as Record<string, unknown>;
  // Quietly accept bot submissions without persisting them.
  if (typeof fields.website === "string" && fields.website.trim())
    return NextResponse.json({ received: true }, { status: 201 });
  const name = typeof fields.name === "string" ? fields.name.trim() : "";
  const email = typeof fields.email === "string" ? fields.email.trim() : "";
  const phone = typeof fields.phone === "string" ? fields.phone.trim() : "";
  const message =
    typeof fields.message === "string" ? fields.message.trim() : "";

  if (name.length < 2 || name.length > 100)
    return NextResponse.json(
      { error: "Name must be between 2 and 100 characters." },
      { status: 400 },
    );
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  if (phone.length > 30)
    return NextResponse.json(
      { error: "Phone number is too long." },
      { status: 400 },
    );
  if (message.length < 10 || message.length > 5000)
    return NextResponse.json(
      { error: "Message must be between 10 and 5000 characters." },
      { status: 400 },
    );

  try {
    await prisma.contactMessage.create({
      data: { name, email, phone: phone || null, message },
    });

    let notificationSent = false;
    try {
      await sendContactNotification({ name, email, phone, message });
      notificationSent = true;
    } catch (notificationError) {
      console.error("Mailtrap contact notification failed:", notificationError);
    }

    return NextResponse.json(
      {
        received: true,
        notificationSent,
        message: notificationSent
          ? "Your message was saved and sent."
          : "Your message was saved, but the email notification could not be sent.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/contact failed:", error);
    return NextResponse.json(
      { error: "The message could not be saved right now." },
      { status: 500 },
    );
  }
}
