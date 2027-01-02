export interface UserSeat {
  type: "User";
  userId: string;
  name: string;
  photoUrl: string | null;
  color: string;
}

export type Seat = UserSeat | { type: "Cpu" };

const ANONYMOUS_COLOR = "#8A8F98";

// The id is null for some users who are not logged in.
const getUserId = ({ id, sessionId }: User): string =>
  id ?? `session:${sessionId}`;

export const createUserSeat = (user: User): UserSeat => ({
  type: "User",
  userId: getUserId(user),
  name: user.name,
  photoUrl: user.photoUrl,
  color: user.id === null ? ANONYMOUS_COLOR : user.color,
});

export const isSeatOf = (seat: Seat | null, user: User | null): boolean =>
  seat?.type === "User" && user !== null && seat.userId === getUserId(user);

export const getSeatName = (seat: Seat): string =>
  seat.type === "Cpu" ? "CPU" : seat.name;
