/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 단위 테스트 — API 클라이언트 (fetch mock)
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * API 클라이언트는 fetch에 의존하므로,
 * fetch를 mock(가짜 함수)으로 교체해서 테스트합니다.
 *
 * Jest mock 핵심 개념:
 * - jest.fn() : 가짜 함수 생성
 * - jest.spyOn() : 기존 함수를 감시/교체
 * - mockResolvedValue() : Promise를 반환하는 mock 설정
 * - mockRejectedValue() : reject되는 Promise mock 설정
 */

import { fetchUsers, fetchUser, createUser, ApiError } from "@/lib/api";

// 전역 fetch를 Jest mock으로 교체
const mockFetch = jest.fn();
global.fetch = mockFetch;

// 헬퍼: fetch 성공 응답 만들기
function mockSuccessResponse(data: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: "OK",
    json: jest.fn().mockResolvedValue(data),
  };
}

// 헬퍼: fetch 실패 응답 만들기
function mockErrorResponse(status: number, statusText: string) {
  return {
    ok: false,
    status,
    statusText,
    json: jest.fn().mockResolvedValue({ error: statusText }),
  };
}

// 각 테스트 전에 mock 초기화
beforeEach(() => {
  mockFetch.mockClear();
});

describe("fetchUsers", () => {
  it("사용자 목록을 반환해야 한다", async () => {
    const mockUsers = [
      { id: 1, name: "김철수", email: "kim@example.com", role: "admin" },
      { id: 2, name: "이영희", email: "lee@example.com", role: "user" },
    ];

    // fetch가 이 응답을 반환하도록 설정
    mockFetch.mockResolvedValue(
      mockSuccessResponse({ data: mockUsers, message: "OK" }),
    );

    const users = await fetchUsers();

    // 올바른 엔드포인트를 호출했는지 확인
    expect(mockFetch).toHaveBeenCalledWith("/api/users");
    expect(users).toEqual(mockUsers);
  });

  it("서버 오류(500) 시 ApiError를 throw해야 한다", async () => {
    mockFetch.mockResolvedValue(
      mockErrorResponse(500, "Internal Server Error"),
    );

    // async 함수의 throw 테스트는 rejects.toThrow 사용
    await expect(fetchUsers()).rejects.toThrow(ApiError);
    await expect(fetchUsers()).rejects.toThrow(
      "Failed to fetch users: Internal Server Error",
    );
  });
});

describe("fetchUser", () => {
  it("id로 특정 사용자를 가져와야 한다", async () => {
    const mockUser = { id: 1, name: "김철수", email: "kim@example.com", role: "admin" };
    mockFetch.mockResolvedValue(
      mockSuccessResponse({ data: mockUser, message: "OK" }),
    );

    const user = await fetchUser(1);

    expect(mockFetch).toHaveBeenCalledWith("/api/users/1");
    expect(user).toEqual(mockUser);
  });

  it("404 응답 시 'User not found' 에러를 throw해야 한다", async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(404, "Not Found"));

    await expect(fetchUser(999)).rejects.toThrow("User not found");
  });
});

describe("createUser", () => {
  it("POST 요청으로 사용자를 생성해야 한다", async () => {
    const newUser = { name: "박민준", email: "park@example.com", role: "user" as const };
    const createdUser = { id: 3, ...newUser };

    mockFetch.mockResolvedValue(
      mockSuccessResponse({ data: createdUser, message: "생성됨" }, 201),
    );

    const result = await createUser(newUser);

    // 올바른 메서드와 헤더로 호출했는지 검증
    expect(mockFetch).toHaveBeenCalledWith("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    });
    expect(result).toEqual(createdUser);
  });
});
