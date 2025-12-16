export type User = {
  id: string;
  name: string;
  avatarUrl: string;
};

export type Label = {
  id: string;
  name: string;
  color: string;
};

export type Milestone = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  authorId: string;
};

export type IssueStatus = "todo" | "in-progress" | "done";

export type Issue = {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  labels: string[];
  milestoneId: string;
  authorId: string;
  assigneeId?: string;
  parentId?: string;
  priorityScore?: number;
  aiReason?: string;
  deadline?: string;
  dependencies?: string[];
};

export type AppData = {
  users: User[];
  labels: Label[];
  milestones: Milestone[];
  issues: Issue[];
  currentUser: User;
};
