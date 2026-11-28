import { randomUUID } from 'expo-crypto';
import { useState } from 'react';

import type { Repeat, Task } from '../data/schema';
import { toIsoDate } from '../domain/dates';
import { isHabitEditValid, isNewHabitInputValid, newTask } from '../domain/forms';
import { linkOptions, selectedGoalIds, toggleLinkOption } from '../domain/links';
import { MESSAGES, type Message } from '../domain/messages';
import { useGoals, useHabits } from './useAppData';
import type { SubmitResult } from './useGoalForm';
import { useHabitActions } from './useHabitActions';

/**
 * Estado e envio do formulario de habito. Com `id` edita o habito; sem `id` cadastra.
 */
export function useHabitForm(id?: string) {
  const habits = useHabits();
  const goals = useGoals();
  const actions = useHabitActions();
  const isEdit = id !== undefined;

  const [initial] = useState(() => (isEdit ? habits.find((habit) => habit.id === id) : undefined));

  const [title, setTitle] = useState(initial?.title ?? '');
  const [tasks, setTasks] = useState<Task[]>(initial?.tasks ?? []);
  const [links, setLinks] = useState(() => linkOptions(goals, initial?.goalIds ?? []));

  function changeTask(index: number, change: Partial<Task>) {
    setTasks((current) => current.map((task, i) => (i === index ? { ...task, ...change } : task)));
  }

  function setTaskTitle(index: number, text: string) {
    changeTask(index, { title: text });
  }

  function setTaskRepeat(index: number, repeat: Repeat) {
    changeTask(index, { repeat });
  }

  function addTask() {
    setTasks((current) => [...current, newTask(randomUUID(), toIsoDate(new Date()))]);
  }

  function removeTask(index: number) {
    setTasks((current) => current.filter((_, i) => i !== index));
  }

  function toggleLink(goalId: string) {
    setLinks((current) => toggleLinkOption(current, goalId));
  }

  async function submit(): Promise<SubmitResult> {
    const input = { title, tasks, goalIds: selectedGoalIds(links) };
    if (isEdit) {
      if (!isHabitEditValid(input)) return { ok: false, message: MESSAGES.habitEditInvalid };
      await actions.edit(id, input);
      return { ok: true, message: MESSAGES.habitEdited };
    }
    if (!isNewHabitInputValid(input)) return { ok: false, message: MESSAGES.habitCreateInvalid };
    await actions.create(input);
    return { ok: true, message: MESSAGES.habitCreated };
  }

  async function remove(): Promise<Message> {
    if (isEdit) await actions.remove(id);
    return MESSAGES.habitDeleted;
  }

  return {
    isEdit,
    title,
    setTitle,
    tasks,
    setTaskTitle,
    setTaskRepeat,
    addTask,
    removeTask,
    links,
    toggleLink,
    submit,
    remove,
  };
}
