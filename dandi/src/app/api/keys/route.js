import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../lib/supabaseClient";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("api_keys")
    .select("id, name, value, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    console.error(error)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data ?? []);
}

export async function POST(request) {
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
    .insert({ name, value })
    .select("id, name, value, created_at")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data, { status: 201 });
}

