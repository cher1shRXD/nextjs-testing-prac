/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 컴포넌트 단위 테스트 — UserCard
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * Testing Library 핵심 원칙:
 * "사용자가 실제로 보고 상호작용하는 방식으로 테스트하라"
 *
 * 쿼리 우선순위 (실무 권장 순서):
 * 1. getByRole     → 접근성 역할로 찾기 (최우선)
 * 2. getByLabelText → 레이블로 찾기 (폼 요소)
 * 3. getByText     → 텍스트로 찾기
 * 4. getByTestId   → data-testid (최후 수단)
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UserCard } from "@/components/UserCard";
import type { User } from "@/lib/api";

// 테스트 전체에서 공용으로 사용할 픽스처(fixture) 데이터
const mockUser: User = {
  id: 1,
  name: "김철수",
  email: "kim@example.com",
  role: "user",
};

const mockAdmin: User = {
  id: 2,
  name: "이영희",
  email: "lee@example.com",
  role: "admin",
};

describe("UserCard", () => {
  it("사용자 이름과 이메일을 표시해야 한다", () => {
    render(<UserCard user={mockUser} />);

    // getByText: 텍스트로 요소 찾기
    expect(screen.getByText("김철수")).toBeInTheDocument();
    expect(screen.getByText("kim@example.com")).toBeInTheDocument();
  });

  it("role을 배지로 표시해야 한다", () => {
    render(<UserCard user={mockUser} />);
    expect(screen.getByTestId("user-role")).toHaveTextContent("user");
  });

  it("admin role일 때 다른 스타일을 적용해야 한다", () => {
    render(<UserCard user={mockAdmin} />);
    const roleBadge = screen.getByTestId("user-role");
    // 클래스 이름 대신 의미 있는 텍스트/접근성으로 테스트하는 것이 더 좋지만,
    // 시각적 차이 확인이 필요한 경우 이렇게 사용
    expect(roleBadge).toHaveClass("bg-purple-100");
  });

  describe("삭제 버튼", () => {
    it("onDelete prop이 없으면 삭제 버튼을 표시하지 않아야 한다", () => {
      render(<UserCard user={mockUser} />);
      // queryBy: 없으면 null 반환 (getBy는 없으면 에러 throw)
      expect(screen.queryByRole("button", { name: /삭제/ })).not.toBeInTheDocument();
    });

    it("삭제 버튼 클릭 시 onDelete를 사용자 id와 함께 호출해야 한다", async () => {
      // userEvent.setup()으로 사용자 이벤트 시뮬레이터를 생성
      const user = userEvent.setup();
      const handleDelete = jest.fn();

      render(<UserCard user={mockUser} onDelete={handleDelete} />);

      // aria-label로 버튼 찾기 (접근성 고려)
      const deleteButton = screen.getByRole("button", { name: "김철수 삭제" });
      await user.click(deleteButton);

      // mock 함수가 올바른 인자로 호출되었는지 검증
      expect(handleDelete).toHaveBeenCalledTimes(1);
      expect(handleDelete).toHaveBeenCalledWith(1);
    });
  });
});
