/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 컴포넌트 통합 테스트 — UserForm
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 폼 테스트는 사용자 인터랙션이 핵심입니다:
 * - 입력 → 변경 → 제출 → 결과 확인
 *
 * userEvent vs fireEvent:
 * - userEvent: 실제 사용자처럼 이벤트 발생 (타이핑, 클릭, 탭 이동 등)
 * - fireEvent: 단순히 DOM 이벤트만 dispatch
 * → 실무에서는 userEvent를 기본으로 사용하세요!
 */

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UserForm } from "@/components/UserForm";

describe("UserForm", () => {
  // 각 테스트에서 공통으로 필요한 userEvent 설정
  const setup = () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<UserForm onSubmit={onSubmit} />);
    return { onSubmit, user };
  };

  describe("유효성 검사", () => {
    it("이름 없이 제출하면 에러 메시지를 표시해야 한다", async () => {
      const { user } = setup();

      await user.click(screen.getByRole("button", { name: "사용자 생성" }));

      // role="alert"로 에러 메시지 찾기 — 접근성 패턴
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "이름을 입력해주세요",
      );
    });

    it("잘못된 이메일 형식으로 제출하면 에러 메시지를 표시해야 한다", async () => {
      const { user } = setup();

      await user.type(screen.getByLabelText("이름"), "테스트");
      await user.type(screen.getByLabelText("이메일"), "invalid-email");
      await user.click(screen.getByRole("button", { name: "사용자 생성" }));

      // findBy: 비동기적으로 요소가 나타날 때까지 기다림
      expect(await screen.findByText("올바른 이메일 형식이 아닙니다")).toBeInTheDocument();
    });
  });

  describe("폼 제출", () => {
    it("유효한 데이터로 제출하면 onSubmit을 올바른 데이터와 함께 호출해야 한다", async () => {
      const { user, onSubmit } = setup();

      // 실제 사용자처럼 타이핑
      await user.type(screen.getByLabelText("이름"), "김철수");
      await user.type(screen.getByLabelText("이메일"), "kim@example.com");

      // select 박스에서 옵션 선택
      await user.selectOptions(screen.getByLabelText("역할"), "admin");

      await user.click(screen.getByRole("button", { name: "사용자 생성" }));

      // waitFor: 비동기 상태 변화가 완료될 때까지 기다림
      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalledWith({
          name: "김철수",
          email: "kim@example.com",
          role: "admin",
        });
      });
    });

    it("제출 중에는 버튼이 비활성화되고 '생성 중...' 텍스트를 표시해야 한다", async () => {
      const { user, onSubmit } = setup();

      // resolve가 지연되는 Promise로 로딩 상태 확인
      let resolveSubmit!: () => void;
      onSubmit.mockReturnValue(
        new Promise<void>((resolve) => {
          resolveSubmit = resolve;
        }),
      );

      await user.type(screen.getByLabelText("이름"), "김철수");
      await user.type(screen.getByLabelText("이메일"), "kim@example.com");
      await user.click(screen.getByRole("button", { name: "사용자 생성" }));

      // 제출 중 상태 확인
      expect(await screen.findByRole("button", { name: "생성 중..." })).toBeDisabled();

      // 제출 완료
      resolveSubmit();

      // 완료 후 버튼이 복구되는지 확인
      expect(await screen.findByRole("button", { name: "사용자 생성" })).not.toBeDisabled();
    });

    it("성공 후 성공 메시지를 표시하고 폼을 초기화해야 한다", async () => {
      const { user } = setup();

      await user.type(screen.getByLabelText("이름"), "김철수");
      await user.type(screen.getByLabelText("이메일"), "kim@example.com");
      await user.click(screen.getByRole("button", { name: "사용자 생성" }));

      // role="status"는 성공/정보 메시지에 사용 (role="alert"는 에러용)
      expect(await screen.findByRole("status")).toHaveTextContent(
        "사용자가 생성되었습니다.",
      );

      // 폼 초기화 확인
      expect(screen.getByLabelText("이름")).toHaveValue("");
      expect(screen.getByLabelText("이메일")).toHaveValue("");
    });
  });
});
