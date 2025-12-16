"use client";

import type { Issue, User, Label, IssueStatus } from "@/lib/types";
import { IssueCard } from "./issue-card";

interface IssueBoardProps {
  issues: Issue[];
  users: User[];
  labels: Label[];
  onEditIssue: (issue: Issue) => void;
  onDeleteIssue: (issueId: string) => void;
  onUpdateIssueStatus: (issueId: string, status: IssueStatus) => void;
}

const statusColumns: { title: string; status: IssueStatus }[] = [
  { title: "To Do", status: "todo" },
  { title: "In Progress", status: "in-progress" },
  { title: "Done", status: "done" },
];

export function IssueBoard({ issues, users, labels, onEditIssue, onDeleteIssue, onUpdateIssueStatus }: IssueBoardProps) {
  const issuesByStatus = (status: IssueStatus) =>
    issues.filter((issue) => issue.status === status);

  const parentIssues = issues.filter(issue => !issue.parentId);

  const getSubIssues = (parentId: string) => {
    return issues.filter(issue => issue.parentId === parentId);
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4 border-t pt-6">
      {statusColumns.map(({ title, status }) => (
        <div key={status} className="flex flex-col gap-4">
          <h3 className="font-semibold text-lg font-headline flex items-center">
            {title}
            <span className="ml-2 text-sm text-muted-foreground bg-muted rounded-full px-2 py-0.5">
              {issuesByStatus(status).length}
            </span>
          </h3>
          <div className="flex flex-col gap-4 rounded-lg">
            {issuesByStatus(status).filter(i => !i.parentId).map((issue) => (
              <IssueCard
                key={issue.id}
                issue={issue}
                subIssues={getSubIssues(issue.id)}
                users={users}
                labels={labels}
                allIssues={issues}
                onEdit={onEditIssue}
                onDelete={onDeleteIssue}
                onUpdateStatus={onUpdateIssueStatus}
              />
            ))}
             {issuesByStatus(status).filter(i => i.parentId && !issues.find(p => p.id === i.parentId)).map((issue) => (
              <IssueCard
                key={issue.id}
                issue={issue}
                subIssues={[]}
                users={users}
                labels={labels}
                allIssues={issues}
                onEdit={onEditIssue}
                onDelete={onDeleteIssue}
                onUpdateStatus={onUpdateIssueStatus}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
