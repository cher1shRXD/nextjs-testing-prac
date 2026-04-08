/**
 * API 클라이언트
 *
 * 실무에서 백엔드 API와 통신하는 계층입니다.
 * 이 파일은 통합 테스트 또는 단위 테스트(fetch를 mock)로 테스트합니다.
 */

export type User = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
};

export type ApiResponse<T> = {
  data: T;
  message: string;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * 사용자 목록 조회
 */
export async function fetchUsers(): Promise<User[]> {
  const res = await fetch("/api/users");

  if (!res.ok) {
    throw new ApiError(res.status, `Failed to fetch users: ${res.statusText}`);
  }

  const json: ApiResponse<User[]> = await res.json();
  return json.data;
}

/**
 * 특정 사용자 조회
 */
export async function fetchUser(id: number): Promise<User> {
  const res = await fetch(`/api/users/${id}`);

  if (!res.ok) {
    if (res.status === 404) {
      throw new ApiError(404, "User not found");
    }
    throw new ApiError(res.status, "Failed to fetch user");
  }

  const json: ApiResponse<User> = await res.json();
  return json.data;
}

/**
 * 사용자 생성
 */
export async function createUser(
  data: Omit<User, "id">,
): Promise<User> {
  const res = await fetch("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new ApiError(res.status, "Failed to create user");
  }

  const json: ApiResponse<User> = await res.json();
  return json.data;
}
