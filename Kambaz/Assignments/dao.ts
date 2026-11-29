import { randomUUID } from "node:crypto";

export default function AssignmentsDao(db) {
  function findAssignmentsForCourse(courseId: string) {
    const { assignments } = db;
    return assignments.filter((assignment) => assignment.course === courseId);
  }
  function createAssignment(assignment) {
    const newAssignment = { ...assignment, _id: randomUUID() };
    db.assignments = [...db.assignments, newAssignment];
    return newAssignment;
  }
  function deleteAssignment(assignmentId: string) {
    const { assignments } = db;
    db.assignments = assignments.filter(
      (assignment) => assignment._id !== assignmentId,
    );
  }
  function updateAssignment(assignmentId: string, assignmentUpdates) {
    const { assignments } = db;
    const assignment = assignments.find(
      (assignment) => assignment._id === assignmentId,
    );
    if (!assignment) {
      return null;
    }
    Object.assign(assignment, assignmentUpdates);
    return assignment;
  }
  return {
    findAssignmentsForCourse,
    createAssignment,
    deleteAssignment,
    updateAssignment,
  };
}
