import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "../../../lib/prisma";

const MAX_INITIALS_LENGTH = 8;
const ALLOWED_CATEGORIES = new Set(["Breakfast", "Mains", "Snacks", "Desserts", "Drinks"]);

// GET: Fetch all recipes from Postgres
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

// POST: Add a new sticky note recipe (Chef or passwordless recommendation with initials)
export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    const body = await request.json();

    const cleanedInitials =
      typeof body.signedBy === "string"
        ? body.signedBy.trim().toUpperCase().slice(0, MAX_INITIALS_LENGTH)
        : "";

    // Guests can submit without a password only if they sign with their initials
    if (!session && !cleanedInitials) {
      return NextResponse.json(
        { error: "Please sign with your initials to recommend a recipe without logging in." },
        { status: 401 }
      );
    }

    const category = ALLOWED_CATEGORIES.has(body.category) ? body.category : "Mains";

    const recipe = await (prisma as any).recipe.create({
      data: {
        title: body.title,
        category,
        prepTime: body.prepTime || "15 mins",
        servings: body.servings || "2 servings",
        notes: body.notes || null,
        imageUrl: body.imageUrl || null,
        ingredients: body.ingredients,
        steps: body.steps,
        signedBy: cleanedInitials || null,
      },
    });

    return NextResponse.json(recipe, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create recipe" }, { status: 500 });
  }
}