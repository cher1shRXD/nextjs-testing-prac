/**
 * MSW 서버 설정 (Node 환경용)
 *
 * Jest는 Node 환경에서 실행되므로 setupServer를 사용합니다.
 * (브라우저에서는 setupWorker를 사용)
 */

import { setupServer } from "msw/node";
import { handlers } from "./handlers";

// 기본 핸들러로 서버 생성
export const server = setupServer(...handlers);
