"use client";

import * as React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { IssueBoard } from "./issue-board";
import { MilestoneDialog } from "./milestone-dialog";
import { IssueDialog } from "./issue-dialog";
import type { AppData, Milestone, Issue } from "@/lib/types";
import { Bot, Calendar, Plus, Trash2, Edit, Loader2 } from "lucide-react";
import { prioritizeIssuesAction } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export function TaskTrackerApp({ initialData }: { initialData: AppData }) {
  const [milestones, setMilestones] = React.useState<Milestone[]>(initialData.milestones);
  const [issues, setIssues] = React.useState<Issue[]>(initialData.issues);
  const [users] = React.useState(initialData.users);
  const [labels] = React.useState(initialData.labels);
  const [currentUser] = React.useState(initialData.currentUser);

  const [isMilestoneDialogOpen, setMilestoneDialogOpen] = React.useState(false);
  const [isIssueDialogOpen, setIssueDialogOpen] = React.useState(false);
  const [editingMilestone, setEditingMilestone] = React.useState<Milestone | undefined>();
  const [editingIssue, setEditingIssue] = React.useState<Issue | undefined>();
  const [activeMilestoneId, setActiveMilestoneId] = React.useState<string | null>(null);

  const [prioritizingMilestone, setPrioritizingMilestone] = React.useState<string | null>(null);
  const { toast } = useToast();

  const handleSaveMilestone = (milestone: Milestone) => {
    if (editingMilestone) {
      setMilestones(milestones.map((m) => (m.id === milestone.id ? milestone : m)));
    } else {
      const newMilestone = { ...milestone, id: `milestone-${Date.now()}`, authorId: currentUser.id };
      setMilestones([...milestones, newMilestone]);
    }
  };

  const handleDeleteMilestone = (milestoneId: string) => {
    setMilestones(milestones.filter(m => m.id !== milestoneId));
    setIssues(issues.filter(i => i.milestoneId !== milestoneId));
  }

  const handleSaveIssue = (issue: Issue) => {
    if (editingIssue) {
      setIssues(issues.map((i) => (i.id === issue.id ? issue : i)));
    } else {
      const newIssue = { ...issue, id: `issue-${Date.now()}`, authorId: currentUser.id };
      setIssues([...issues, newIssue]);
    }
  };
  
  const handleDeleteIssue = (issueId: string) => {
    setIssues(issues.filter(i => i.id !== issueId && i.parentId !== issueId));
  }

  const handlePrioritize = async (milestoneId: string) => {
    setPrioritizingMilestone(milestoneId);
    const issuesForMilestone = issues.filter(i => i.milestoneId === milestoneId);
    const result = await prioritizeIssuesAction(issuesForMilestone);

    if (result.success && result.data) {
      const updatedIssues = issues.map(issue => {
        const prioritized = result.data.find(p => p.taskId === issue.id);
        if (prioritized) {
          return { ...issue, priorityScore: prioritized.priorityScore, aiReason: prioritized.reason };
        }
        return issue;
      });
      setIssues(updatedIssues);
      toast({
        title: "Prioritization Complete",
        description: `AI has successfully prioritized tasks for this milestone.`,
      });
    } else {
      toast({
        variant: "destructive",
        title: "Prioritization Failed",
        description: result.error || "An unknown error occurred.",
      });
    }
    setPrioritizingMilestone(null);
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-headline font-bold">Milestones</h1>
        <Button onClick={() => { setEditingMilestone(undefined); setMilestoneDialogOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" /> Add Milestone
        </Button>
      </div>

      <Accordion type="single" collapsible className="w-full space-y-4">
        {milestones.map((milestone) => {
          const milestoneIssues = issues.filter((i) => i.milestoneId === milestone.id);
          const completedIssues = milestoneIssues.filter((i) => i.status === "done").length;
          const progress = milestoneIssues.length > 0 ? (completedIssues / milestoneIssues.length) * 100 : 0;

          return (
            <AccordionItem value={milestone.id} key={milestone.id} className="border rounded-lg bg-card shadow-sm">
              <AccordionTrigger className="px-6 py-4 hover:no-underline">
                <div className="flex-1 text-left">
                  <h2 className="text-xl font-headline font-semibold">{milestone.title}</h2>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>Due by {new Date(milestone.dueDate).toLocaleDateString()}</span>
                    </div>
                    <span>{milestoneIssues.length} issues</span>
                  </div>
                  <Progress value={progress} className="mt-2 h-2" />
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <p className="mb-4 text-muted-foreground">{milestone.description}</p>
                <div className="flex items-center gap-2 mb-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActiveMilestoneId(milestone.id);
                      setEditingIssue(undefined);
                      setIssueDialogOpen(true);
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Add Issue
                  </Button>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePrioritize(milestone.id)}
                          disabled={prioritizingMilestone === milestone.id}
                        >
                          {prioritizingMilestone === milestone.id ? (
                             <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Bot className="mr-2 h-4 w-4" />
                          )}
                           Prioritize with AI
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Let AI suggest priority scores for issues.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  <div className="ml-auto flex items-center gap-2">
                     <Button variant="ghost" size="icon" onClick={() => { setEditingMilestone(milestone); setMilestoneDialogOpen(true); }}>
                        <Edit className="h-4 w-4" />
                     </Button>
                      <AlertDialog>
                          <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                  <Trash2 className="h-4 w-4" />
                              </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                              <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                      This will permanently delete the milestone and all its issues. This action cannot be undone.
                                  </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteMilestone(milestone.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                              </AlertDialogFooter>
                          </AlertDialogContent>
                      </AlertDialog>
                  </div>
                </div>

                <IssueBoard
                  issues={milestoneIssues}
                  users={users}
                  labels={labels}
                  onEditIssue={(issue) => {
                    setEditingIssue(issue);
                    setActiveMilestoneId(issue.milestoneId);
                    setIssueDialogOpen(true);
                  }}
                  onDeleteIssue={handleDeleteIssue}
                  onUpdateIssueStatus={(issueId, status) => {
                    setIssues(issues.map(i => i.id === issueId ? {...i, status} : i))
                  }}
                />
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

      <MilestoneDialog
        isOpen={isMilestoneDialogOpen}
        onOpenChange={setMilestoneDialogOpen}
        onSave={handleSaveMilestone}
        milestone={editingMilestone}
      />

      <IssueDialog
        isOpen={isIssueDialogOpen}
        onOpenChange={setIssueDialogOpen}
        onSave={handleSaveIssue}
        issue={editingIssue}
        milestoneId={activeMilestoneId}
        users={users}
        labels={labels}
        issues={issues}
      />
    </div>
  );
}
