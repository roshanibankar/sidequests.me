import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

const MAX_INITIALS_LENGTH = 8;

// DELETE a recipe (Chef only)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    await (prisma as any).recipe.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete recipe" }, { status: 500 });
  }
}

// PUT / UPDATE a recipe (Chef only)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { title, category, prepTime, servings, notes, ingredients, steps } = body;

    const cleanedInitials =
      typeof body.signedBy === "string"
        ? body.signedBy.trim().toUpperCase().slice(0, MAX_INITIALS_LENGTH)
        : "";
    const isRecommended = Boolean(body.isRecommended || category === "Recommended");

    const updatedRecipe = await (prisma as any).recipe.update({
      where: { id },
      data: {
        title,
        category,
        prepTime,
        servings,
        notes,
        imageUrl: body.imageUrl || null,
        ingredients,
        steps,
        signedBy: cleanedInitials || null,
        isRecommended,
      },
    });

    return NextResponse.json(updatedRecipe);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update recipe" }, { status: 500 });
  }
}