import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "../../../lib/prisma";

const MAX_INITIALS_LENGTH = 8;

// GET: Fetch all recipes from Vercel Postgres
export async function GET() {
  try {
    const recipes = await (prisma as any).recipe.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(recipes);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch recipes" }, { status: 500 });
  }
}

// POST: Add a new sticky note recipe or guest recommendation
export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    const body = await request.json();

    const cleanedInitials =
      typeof body.signedBy === "string"
        ? body.signedBy.trim().toUpperCase().slice(0, MAX_INITIALS_LENGTH)
        : "";
    const isRecommended = Boolean(body.isRecommended || body.category === "Recommended");

    if (!session) {
      if (!isRecommended || !cleanedInitials) {
        return NextResponse.json(
          { error: "Initials are required to submit a recommended recipe." },
          { status: 401 }
        );
      }
    }

    const recipe = await (prisma as any).recipe.create({
      data: {
        title: body.title,
        category: !session ? "Recommended" : body.category,
        prepTime: body.prepTime,
        servings: body.servings,
        notes: body.notes,
        imageUrl: body.imageUrl || null,
        ingredients: body.ingredients,
        steps: body.steps,
        signedBy: cleanedInitials || null,
        isRecommended: !session ? true : isRecommended,
      },
    });

    return NextResponse.json(recipe, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create recipe" }, { status: 500 });
  }
}