import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/supabaseClient";

export async function GET(_request, context) {
  const { id } = await context.params;

  const { data, error } = await supabaseAdmin
    .from("api_keys")
    .select("id, name, value, created_at")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116" /* row not found */) {
      return NextResponse.json({ error: "Key not found." }, { status: 404 });
    }

    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

export async function PUT(request, context) {
  const { id } = await context.params;
  const body = await request.json();
  const name = body?.name?.trim();
  const value = body?.value?.trim();

  if (!name || !value) {
    return NextResponse.json(
      { error: "Both name and value are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("api_keys")
    .update({ name, value })
    .eq("id", id)
    .select("id, name, value, created_at")
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return NextResponse.json({ error: "Key not found." }, { status: 404 });
    }

    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

export async function DELETE(_request, context) {
  const { id } = await context.params;

  const { error } = await supabaseAdmin
    .from("api_keys")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  // Treat DELETE as idempotent at the API boundary: even if no row was
  // deleted, it's safe to report success to the client.
  return NextResponse.json({ success: true });
}

