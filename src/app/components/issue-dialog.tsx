"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import type { Issue, User, Label } from "@/lib/types";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

const issueSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.enum(["todo", "in-progress", "done"]),
  assigneeId: z.string().optional(),
  labels: z.array(z.string()).optional(),
  parentId: z.string().optional(),
});

interface IssueDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (issue: Omit<Issue, 'id' | 'authorId' | 'milestoneId'> & { id?: string, milestoneId: string }) => void;
  issue?: Issue;
  milestoneId: string | null;
  users: User[];
  labels: Label[];
  issues: Issue[];
}

export function IssueDialog({
  isOpen,
  onOpenChange,
  onSave,
  issue,
  milestoneId,
  users,
  labels,
  issues,
}: IssueDialogProps) {
  const form = useForm<z.infer<typeof issueSchema>>({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "todo",
      assigneeId: undefined,
      labels: [],
      parentId: undefined,
    },
  });

  useEffect(() => {
    if (issue) {
      form.reset({
        title: issue.title,
        description: issue.description,
        status: issue.status,
        assigneeId: issue.assigneeId,
        labels: issue.labels,
        parentId: issue.parentId,
      });
    } else {
      form.reset({
        title: "",
        description: "",
        status: "todo",
        assigneeId: undefined,
        labels: [],
        parentId: undefined,
      });
    }
  }, [issue, form]);

  const onSubmit = (values: z.infer<typeof issueSchema>) => {
    if (milestoneId) {
      onSave({ ...issue, ...values, milestoneId });
      onOpenChange(false);
    }
  };

  const selectedLabels = form.watch("labels") || [];
  
  const possibleParentIssues = issues.filter(i => i.milestoneId === milestoneId && i.id !== issue?.id);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{issue ? "Edit Issue" : "Add Issue"}</DialogTitle>
          <DialogDescription>
            {issue ? "Update the details of this issue." : "Create a new issue for this milestone."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Fix login button" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Details about the issue..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="todo">To Do</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="done">Done</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="assigneeId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assignee</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Assign to user" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="labels"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Labels</FormLabel>
                   <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "w-full justify-between",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            <div className="flex gap-1 flex-wrap">
                                {selectedLabels.map(labelId => {
                                    const label = labels.find(l => l.id === labelId);
                                    return label ? <Badge key={label.id} className={label.color + ' text-white'}>{label.name}</Badge> : null;
                                })}
                                {selectedLabels.length === 0 && "Select labels"}
                            </div>
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                        <Command>
                            <CommandInput placeholder="Search labels..." />
                            <CommandList>
                                <CommandEmpty>No labels found.</CommandEmpty>
                                <CommandGroup>
                                {labels.map((label) => (
                                    <CommandItem
                                        value={label.name}
                                        key={label.id}
                                        onSelect={() => {
                                            const current = field.value || [];
                                            const next = current.includes(label.id) 
                                                ? current.filter(l => l !== label.id)
                                                : [...current, label.id];
                                            field.onChange(next);
                                        }}
                                    >
                                        <Check
                                            className={cn(
                                            "mr-2 h-4 w-4",
                                            (field.value || []).includes(label.id)
                                                ? "opacity-100"
                                                : "opacity-0"
                                            )}
                                        />
                                        {label.name}
                                    </CommandItem>
                                ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="parentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Parent Issue (optional)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a parent issue" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {possibleParentIssues.map((pIssue) => (
                        <SelectItem key={pIssue.id} value={pIssue.id}>
                          #{pIssue.id.split('-')[1]}: {pIssue.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
