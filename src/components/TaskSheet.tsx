"use client";

import { useState } from "react";
import type { Task, TaskPatch } from "@/lib/types";
import Popup from "./Popup";
import { focusOpener } from "./Modal";
import { Question } from "./Question";
import TaskFields, { fieldsChanged, parseTaskFields, type TaskFieldValues } from "./TaskFields";

export default function TaskSheet({
  task,
  onClose,
  onSave,
  onDelete,
}: {
  task: Task;
  onClose: () => void;
  onSave: (patch: TaskPatch) => void;
  onDelete: () => void;
}) {
  const [initial] = useState<TaskFieldValues>({
    title: task.title,
    date: task.due_date ?? "",
    hours: task.hours == null ? "" : String(task.hours),
    note: task.note,
  });
  const [values, setValues] = useState(initial);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const patch = parseTaskFields(values);
    onSave({ ...patch, title: patch.title || task.title });
  }

  // Not window.confirm(): the browser decides where that box goes.
  const deleteQuestion = confirmingDelete && (
    <Question
      title="Delete this task?"
      text={<>&ldquo;{task.title}&rdquo; will be gone for good.</>}
      keepLabel="Cancel"
      actionLabel="Delete"
      onKeep={() => setConfirmingDelete(false)}
      onAction={onDelete}
    />
  );

  return (
    <>
      <Popup
        label="Task details"
        changed={fieldsChanged(initial, values)}
        onClose={onClose}
        onSubmit={onSubmit}
        actions={
          <button
            type="button"
            onClick={(e) => {
              focusOpener(e);
              setConfirmingDelete(true);
            }}
            className="rounded-md px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
          >
            Delete
          </button>
        }
      >
        <TaskFields values={values} onChange={setValues} />
      </Popup>
      {deleteQuestion}
    </>
  );
}
