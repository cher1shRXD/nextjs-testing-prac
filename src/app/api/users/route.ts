/**
 * /api/users Route Handler
 *
 * Next.js App Router의 Route Handler입니다.
 * 통합 테스트에서는 이 핸들러를 직접 import하여 테스트합니다.
 */
import { NextRequest, NextResponse } from "next/server";
import type { User, ApiResponse } from "@/lib/api";

// 실무에서는 DB에서 읽어오지만, 여기선 in-memory 데이터 사용
const users: User[] = [
  { id: 1, name: "김철수", email: "kim@example.com", role: "admin" },
  { id: 2, name: "이영희", email: "lee@example.com", role: "user" },
  { id: 3, name: "박민준", email: "park@example.com", role: "user" },
];

export async function GET(): Promise<NextResponse<ApiResponse<User[]>>> {
  return NextResponse.json({
    data: users,
    message: "사용자 목록을 가져왔습니다.",
  });
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<ApiResponse<User>>> {
  const body = await request.json();

  // 입력 검증
  if (!body.name || !body.email) {
    return NextResponse.json(
      { data: null as unknown as User, message: "name과 email은 필수입니다." },
      { status: 400 },
    );
  }

  const newUser: User = {
    id: users.length + 1,
    name: body.name,
    email: body.email,
    role: body.role ?? "user",
  };

  users.push(newUser);

  return NextResponse.json(
    { data: newUser, message: "사용자가 생성되었습니다." },
    { status: 201 },
  );
}
