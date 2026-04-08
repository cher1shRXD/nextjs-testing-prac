/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 통합 테스트 (Integration Test) — useUsers 훅
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 통합 테스트는 여러 모듈이 함께 동작하는 것을 테스트합니다.
 * 여기서는: useUsers 훅 + fetchUsers API + MSW 서버
 *
 * renderHook: 컴포넌트 없이 훅만 단독으로 테스트할 때 사용
 * act: 상태 변경을 일으키는 코드를 감싸서 React가 처리하게 함
 */

import { renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { server } from "@/__tests__/mocks/server";
import { useUsers } from "@/hooks/useUsers";

describe("useUsers", () => {
  it("초기에는 로딩 상태여야 한다", () => {
    const { result } = renderHook(() => useUsers());

    // 첫 렌더 직후 isLoading은 true
    expect(result.current.isLoading).toBe(true);
    expect(result.current.users).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it("성공적으로 사용자 목록을 로드해야 한다", async () => {
    const { result } = renderHook(() => useUsers());

    // 비동기 상태가 업데이트될 때까지 기다림
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.users).toHaveLength(2);
    expect(result.current.users[0].name).toBe("김철수");
    expect(result.current.error).toBeNull();
  });

  it("API 오류 시 error 상태를 설정해야 한다", async () => {
    // 이 테스트에서만 에러 응답으로 오버라이드
    server.use(
      http.get("/api/users", () => {
        return HttpResponse.json(
          { message: "서버 오류" },
          { status: 500 },
        );
      }),
    );

    const { result } = renderHook(() => useUsers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBeTruthy();
    expect(result.current.users).toEqual([]);
  });

  it("refetch 호출 시 데이터를 다시 로드해야 한다", async () => {
    const { result } = renderHook(() => useUsers());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // refetch 호출
    result.current.refetch();

    // 다시 로딩 상태로 전환
    await waitFor(() => expect(result.current.isLoading).toBe(true));
    // 로딩 완료
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.users).toHaveLength(2);
  });
});
