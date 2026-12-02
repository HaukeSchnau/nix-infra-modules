interface Titled {
  readonly title: string;
}

interface Task extends Titled {
  readonly done: boolean;
}

// oxlint-disable-next-line schnau/no-cast-wrapper -- fixture: an arrow that only casts its parameter
export const asTitled = (task: Task) => task as Titled;

// oxlint-disable-next-line schnau/no-cast-wrapper -- fixture: a function whose one statement returns a cast
export function toTitled(task: Task) {
  return task as Titled;
}

// oxlint-disable-next-line schnau/no-cast-wrapper, anti-slop/no-chained-type-assertions, typescript/no-unsafe-type-assertion -- fixture: a chain of casts
export const forceTask = (title: Titled) => title as unknown as Task;

// `as const` on a literal built from the parameters is no cast wrapper.
export const pair = (left: Task, right: Task) => [left, right] as const;

// A function that does more than the cast passes.
export const titled = (task: Task): Titled => ({ title: task.title.trim() });

// A cast of something other than a parameter passes.
const untitled = { title: "", done: false };
export const empty = () => untitled as Titled;
