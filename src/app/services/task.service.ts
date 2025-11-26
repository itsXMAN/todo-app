import { Injectable } from '@angular/core';
import { Task } from '../models/task.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private storageKey = 'tasks';
  private tasksSubject = new BehaviorSubject<Task[]>([]);

  constructor(private storageService: StorageService) {
    this.loadTasks();
  }

  getTasks(): Observable<Task[]> {
    return this.tasksSubject.asObservable();
  }

  private async loadTasks(): Promise<void> {
    const tasksJson = await this.storageService.get(this.storageKey);
    const tasks = tasksJson ? JSON.parse(tasksJson) : [];
    this.tasksSubject.next(tasks);
  }

  async addTask(task: Task): Promise<void> {
    const currentTasks = this.tasksSubject.value;
    const updatedTasks = [...currentTasks, task];
    await this.updateStorage(updatedTasks);
  }

  async updateTask(updatedTask: Task): Promise<void> {
    const currentTasks = this.tasksSubject.value;
    const updatedTasks = currentTasks.map(task =>
      task.id === updatedTask.id ? updatedTask : task
    );
    await this.updateStorage(updatedTasks);
  }

  async deleteTask(id: string): Promise<void> {
    const currentTasks = this.tasksSubject.value;
    const updatedTasks = currentTasks.filter(task => task.id !== id);
    await this.updateStorage(updatedTasks);
  }

  async resetStorage(): Promise<void> {
    await this.storageService.remove(this.storageKey);
    this.tasksSubject.next([]);
  }

  private async updateStorage(tasks: Task[]): Promise<void> {
    await this.storageService.set(this.storageKey, JSON.stringify(tasks));
    this.tasksSubject.next(tasks);
  }
}


