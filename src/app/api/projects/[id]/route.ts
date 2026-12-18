import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedRequest } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { isProjectInput, slugify, toProjectRecord } from "@/lib/projects";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const project = await prisma.project.findFirst({
    where: { OR: [{ id }, { slug: id }], published: true },
  });
  if (!project)
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  return NextResponse.json({ project: toProjectRecord(project) });
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  if (!isAuthorizedRequest(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Expected a JSON body." },
      { status: 400 },
    );
  }
  if (!isProjectInput(body))
    return NextResponse.json(
      { error: "Project data must be an object." },
      { status: 400 },
    );

  const data: Record<string, unknown> = {};
  const textFields = [
    "title",
    "summary",
    "description",
    "category",
    "image",
    "liveUrl",
    "sourceUrl",
  ] as const;
  for (const field of textFields) {
    if (field in body) {
      if (body[field] !== null && typeof body[field] !== "string")
        return NextResponse.json(
          { error: `${field} must be a string.` },
          { status: 400 },
        );
      const value = typeof body[field] === "string" ? body[field].trim() : null;
      const max =
        field === "description" ? 4000 : field === "image" ? 500 : 220;
      if (value && value.length > max)
        return NextResponse.json(
          { error: `${field} is too long.` },
          { status: 400 },
        );
      data[field] = value || null;
    }
  }
  if (typeof body.slug === "string") data.slug = slugify(body.slug);
  if ("technologies" in body) {
    if (
      !Array.isArray(body.technologies) ||
      !body.technologies.every((item) => typeof item === "string")
    )
      return NextResponse.json(
        { error: "technologies must be a list of strings." },
        { status: 400 },
      );
    data.technologies = JSON.stringify(
      body.technologies.map((item) => item.trim()).filter(Boolean),
    );
  }
  for (const field of ["featured", "published"] as const) {
    if (field in body) {
      if (typeof body[field] !== "boolean")
        return NextResponse.json(
          { error: `${field} must be a boolean.` },
          { status: 400 },
        );
      data[field] = body[field];
    }
  }
  if ("sortOrder" in body) {
    if (!Number.isInteger(body.sortOrder))
      return NextResponse.json(
        { error: "sortOrder must be an integer." },
        { status: 400 },
      );
    data.sortOrder = body.sortOrder;
  }
  if (Object.keys(data).length === 0)
    return NextResponse.json(
      { error: "No editable fields were provided." },
      { status: 400 },
    );

  try {
    const project = await prisma.project.update({ where: { id }, data });
    return NextResponse.json({ project: toProjectRecord(project) });
  } catch (error) {
    console.error(`PATCH /api/projects/${id} failed:`, error);
    return NextResponse.json(
      {
        error: "Could not update project. Confirm the ID and slug are unique.",
      },
      { status: 404 },
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  if (!isAuthorizedRequest(request))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await prisma.project.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }
}
