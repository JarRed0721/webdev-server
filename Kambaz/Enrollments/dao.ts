import { randomUUID } from "node:crypto";

export default function EnrollmentsDao(db) {
  function enrollUserInCourse(userId: string, courseId: string) {
    db.enrollments.push({ _id: randomUUID(), user: userId, course: courseId });
  }
  return { enrollUserInCourse };
}
