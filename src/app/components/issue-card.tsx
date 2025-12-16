import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical, Trash2, Edit, GitMerge, Flag, AlertCircle, ArrowUp } from "lucide-react";
import { UserAvatar } from "./user-avatar";
import type { Issue, User, Label, IssueStatus } from "@/lib/types";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";

interface IssueCardProps {
  issue: Issue;
  subIssues: Issue[];
  users: User[];
  labels: Label[];
  allIssues: Issue[];
  onEdit: (issue: Issue) => void;
  onDelete: (issueId: string) => void;
  onUpdateStatus: (issueId: string, status: IssueStatus) => void;
}

const PriorityIcon = ({ score }: { score: number }) => {
  if (score > 75) return <ArrowUp className="h-4 w-4 text-red-500" />;
  if (score > 50) return <ArrowUp className="h-4 w-4 text-orange-500" />;
  if (score > 25) return <Flag className="h-4 w-4 text-yellow-500" />;
  return <Flag className="h-4 w-4 text-gray-400" />;
};

export function IssueCard({ issue, subIssues, users, labels, allIssues, onEdit, onDelete, onUpdateStatus }: IssueCardProps) {
  const getLabelInfo = (labelId: string) => labels.find((l) => l.id === labelId);
  const parentIssue = issue.parentId ? allIssues.find(i => i.id === issue.parentId) : null;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-base font-medium leading-tight pr-4">{issue.title}</CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6 -mt-1 -mr-2 flex-shrink-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(issue)}>
                <Edit className="mr-2 h-4 w-4" />
                <span>Edit</span>
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                    <span>Change Status</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                    <DropdownMenuItem onClick={() => onUpdateStatus(issue.id, 'todo')}>To Do</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onUpdateStatus(issue.id, 'in-progress')}>In Progress</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onUpdateStatus(issue.id, 'done')}>Done</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
               <AlertDialog>
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete this issue.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(issue.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
         {parentIssue && (
          <div className="flex items-center text-xs text-muted-foreground mt-1">
            <GitMerge className="h-3 w-3 mr-1.5" />
            Sub-issue of <span className="font-semibold ml-1">#{parentIssue.id.split('-')[1]}</span>: {parentIssue.title}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {issue.labels.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {issue.labels.map((labelId) => {
              const label = getLabelInfo(labelId);
              return label ? (
                <Badge
                  key={label.id}
                  className={`text-white ${label.color}`}
                  variant="default"
                >
                  {label.name}
                </Badge>
              ) : null;
            })}
          </div>
        )}

        {subIssues.length > 0 && (
            <div>
                <Separator className="my-2"/>
                <h4 className="text-xs font-semibold text-muted-foreground mb-2">Sub-issues:</h4>
                <div className="space-y-2">
                    {subIssues.map(sub => (
                         <div key={sub.id} className="flex items-center justify-between text-sm p-2 rounded-md bg-muted/50">
                            <span className="truncate">{sub.title}</span>
                             <div className="flex items-center gap-2">
                                <UserAvatar userId={sub.assigneeId} users={users} />
                                {sub.status === 'done' && <div className="h-2 w-2 rounded-full bg-accent-foreground"></div>}
                                {sub.status === 'in-progress' && <div className="h-2 w-2 rounded-full bg-blue-500"></div>}
                                {sub.status === 'todo' && <div className="h-2 w-2 rounded-full bg-gray-300 dark:bg-gray-600"></div>}
                            </div>
                         </div>
                    ))}
                </div>
            </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          {issue.priorityScore !== undefined && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <div className="flex items-center gap-1 text-sm font-semibold">
                    <PriorityIcon score={issue.priorityScore} />
                    {issue.priorityScore}
                  </div>
                </TooltipTrigger>
                <TooltipContent align="start" className="max-w-xs">
                  <p className="font-bold text-base mb-1">AI Prioritization</p>
                  <p>{issue.aiReason}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">#{issue.id.split('-')[1]}</span>
          <UserAvatar userId={issue.assigneeId} users={users} />
        </div>
      </CardFooter>
    </Card>
  );
}
