/**
 * UserCard 컴포넌트
 *
 * 사용자 정보를 카드 형태로 보여주는 컴포넌트입니다.
 * 이런 "표현 컴포넌트(Presentational Component)"는 단위 테스트하기 쉽습니다.
 */
import type { User } from "@/lib/api";

type UserCardProps = {
  user: User;
  onDelete?: (id: number) => void;
};

export function UserCard({ user, onDelete }: UserCardProps) {
  return (
    <div
      data-testid="user-card"
      className="rounded-lg border p-4 shadow-sm"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">{user.name}</h3>
          <p className="text-sm text-gray-500">{user.email}</p>
          <span
            data-testid="user-role"
            className={`mt-1 inline-block rounded px-2 py-0.5 text-xs font-medium ${
              user.role === "admin"
                ? "bg-purple-100 text-purple-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {user.role}
          </span>
        </div>

        {onDelete && (
          <button
            onClick={() => onDelete(user.id)}
            aria-label={`${user.name} 삭제`}
            className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500"
          >
            삭제
          </button>
        )}
      </div>
    </div>
  );
}
