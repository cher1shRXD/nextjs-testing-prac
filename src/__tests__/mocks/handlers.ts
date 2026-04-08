/**
 * MSW (Mock Service Worker) 핸들러
 *
 * MSW는 실제 네트워크 레이어에서 요청을 가로챕니다.
 * fetch mock과 다르게:
 * - 실제 HTTP 요청처럼 동작
 * - 요청 URL, 메서드, 헤더, 바디를 그대로 검사 가능
 * - 브라우저/Node 환경 모두 지원
 *
 * 이 파일이 "기본 핸들러"입니다 — 성공 케이스를 여기에 정의합니다.
 * 에러 케이스는 각 테스트에서 server.use()로 오버라이드합니다.
 */

import { http, HttpResponse } from "msw";
import type { User, ApiResponse } from "@/lib/api";

const mockUsers: User[] = [
  { id: 1, name: "김철수", email: "kim@example.com", role: "admin" },
  { id: 2, name: "이영희", email: "lee@example.com", role: "user" },
];

export const handlers = [
  // GET /api/users
  http.get("/api/users", () => {
    return HttpResponse.json<ApiResponse<User[]>>({
      data: mockUsers,
      message: "사용자 목록을 가져왔습니다.",
    });
  }),

  // GET /api/users/:id
  http.get("/api/users/:id", ({ params }) => {
    const user = mockUsers.find((u) => u.id === Number(params.id));

    if (!user) {
      return HttpResponse.json(
        { message: "User not found" },
        { status: 404 },
      );
    }

    return HttpResponse.json<ApiResponse<User>>({
      data: user,
      message: "OK",
    });
  }),

  // POST /api/users
  http.post("/api/users", async ({ request }) => {
    const body = await request.json() as Omit<User, "id">;

    if (!body.name || !body.email) {
      return HttpResponse.json(
        { message: "name과 email은 필수입니다." },
        { status: 400 },
      );
    }

    const newUser: User = {
      id: mockUsers.length + 1,
      ...body,
    };

    return HttpResponse.json<ApiResponse<User>>(
      { data: newUser, message: "생성되었습니다." },
      { status: 201 },
    );
  }),
];
