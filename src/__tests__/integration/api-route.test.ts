/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 통합 테스트 — Route Handler (API 엔드포인트)
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * Next.js Route Handler를 직접 import해서 테스트합니다.
 * 실제 HTTP 서버 없이 핸들러 함수를 직접 호출합니다.
 *
 * 이 방식은 "진짜 통합 테스트"입니다:
 * - 실제 Request/Response 객체 사용
 * - 입력 검증 로직 포함
 * - DB 계층과 분리 (여기선 in-memory)
 *
 * 실무 팁:
 * DB를 사용하는 경우 테스트 전용 DB(SQLite in-memory 등)를 사용합니다.
 */

import { GET, POST } from "@/app/api/users/route";
import { NextRequest } from "next/server";

describe("GET /api/users", () => {
  it("사용자 목록과 200 상태코드를 반환해야 한다", async () => {
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toBeInstanceOf(Array);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data[0]).toMatchObject({
      id: expect.any(Number),
      name: expect.any(String),
      email: expect.any(String),
      role: expect.stringMatching(/^(admin|user)$/),
    });
  });
});

describe("POST /api/users", () => {
  it("유효한 데이터로 사용자를 생성하고 201을 반환해야 한다", async () => {
    const requestBody = {
      name: "신규사용자",
      email: "new@example.com",
      role: "user",
    };

    // NextRequest 생성: Route Handler가 받는 실제 요청 객체
    const request = new NextRequest("http://localhost/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.data).toMatchObject({
      id: expect.any(Number),
      name: "신규사용자",
      email: "new@example.com",
      role: "user",
    });
  });

  it("name이 없으면 400을 반환해야 한다", async () => {
    const request = new NextRequest("http://localhost/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com" }), // name 누락
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.message).toContain("필수");
  });

  it("email이 없으면 400을 반환해야 한다", async () => {
    const request = new NextRequest("http://localhost/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "테스트" }), // email 누락
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });
});
