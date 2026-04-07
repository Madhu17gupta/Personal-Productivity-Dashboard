import { useEffect, useMemo, useState } from 'react';
import type { Task } from '../types/task';

const API_URL = "http://localhost:5000/tasks";

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);

  // ================= LOAD FROM DB =================
  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => setTasks(data))
      .catch(err => console.error("Load Error:", err));
  }, []);

  // ================= ADD =================
  const addTask = async (payload: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask = {
      ...payload,
      createdAt: new Date().toISOString(),
    };

    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newTask),
    });

    const saved = await res.json();
    setTasks(prev => [saved, ...prev]);
  };

  // ================= DELETE =================
  const deleteTask = async (id: string) => {
    await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // ================= UPDATE (TEMP LOCAL) =================
  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      )
    );
  };

  const markCompleted = (id: string) => {
    updateTask(id, { status: 'Completed' });
  };

  // ================= STATS =================
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    const pending = total - completed;
    const progress = total ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, progress };
  }, [tasks]);

  return { tasks, addTask, deleteTask, updateTask, markCompleted, stats };
} 