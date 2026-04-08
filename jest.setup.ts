/**
 * Jest 전역 설정 파일
 *
 * 모든 테스트 파일이 실행되기 전에 한 번 실행됩니다.
 */
import "@testing-library/jest-dom";
import { server } from "@/__tests__/mocks/server";

// MSW 서버 생명주기 설정
// 모든 테스트 시작 전 서버 시작
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));

// 각 테스트 후 핸들러 초기화 (테스트 간 오염 방지)
afterEach(() => server.resetHandlers());

// 모든 테스트 종료 후 서버 닫기
afterAll(() => server.close());
