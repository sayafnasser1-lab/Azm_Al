import { NextResponse } from "next/server";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Pairing-Token",
};

export function handleOptions() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export function jsonOk(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: corsHeaders });
}

export function jsonError(message: string, status = 500) {
  return NextResponse.json({ error: { message } }, { status, headers: corsHeaders });
}

export function getInternalBaseUrl() {
  const port = process.env.PORT || "3000";
  return `http://127.0.0.1:${port}`;
}