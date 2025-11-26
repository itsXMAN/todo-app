import { Component, Input, OnInit } from '@angular/core';
import { ModalController, AlertController } from '@ionic/angular';
import { TaskService } from '../services/task.service';
import { Task } from '../models/task.model';

@Component({
  selector: 'app-task-modal',
  templateUrl: './task-modal.component.html',
  styleUrls: ['./task-modal.component.scss'],
  standalone: false
})
export class TaskModalComponent implements OnInit {
  @Input() mode: 'add' | 'edit' = 'add';
  @Input() task?: Task;

  title = '';
  description = '';
  duration?: number;
  dueDate?: string;
  delegateTo?: string;
  minDate: string = new Date().toISOString();

  constructor(
    private modalController: ModalController,
    private taskService: TaskService,
    private alertController: AlertController
  ) { }

  ngOnInit() {
    if (this.mode === 'edit' && this.task) {
      this.title = this.task.title;
      this.description = this.task.description || '';
      this.duration = this.task.duration;
      this.dueDate = this.task.dueDate;
      this.delegateTo = this.task.delegateTo;
    }
  }

  cancel() {
    this.modalController.dismiss();
  }

  async save() {
    // GTD Logic: 2 Minute Rule
    if (this.duration && this.duration < 2) {
      // If task takes less than 2 minutes, do it now!
      // We don't save it. If it was an existing task, we delete it (mark as done).
      if (this.mode === 'edit' && this.task) {
        await this.taskService.deleteTask(this.task.id);
      }
      this.modalController.dismiss({ role: 'done_immediately' });
      return;
    }

    // Determine Status
    let status: 'eingang' | 'todo' | 'delegieren' = 'eingang';
    if (this.delegateTo && this.delegateTo.trim() !== '') {
      status = 'delegieren';
    } else if (this.dueDate) {
      status = 'todo';
    }

    const taskData: Task = {
      id: this.task ? this.task.id : Date.now().toString(),
      title: this.title,
      description: this.description,
      status: status,
      duration: this.duration,
      dueDate: this.dueDate,
      delegateTo: this.delegateTo,
      createdAt: this.task ? this.task.createdAt : Date.now()
    };

    if (this.mode === 'add') {
      await this.taskService.addTask(taskData);
    } else {
      await this.taskService.updateTask(taskData);
    }

    this.modalController.dismiss({ role: 'saved' });
  }

  async delete() {
    const alert = await this.alertController.create({
      header: 'Aufgabe löschen',
      message: 'Möchten Sie diese Aufgabe wirklich löschen?',
      buttons: [
        {
          text: 'Abbrechen',
          role: 'cancel'
        },
        {
          text: 'Löschen',
          role: 'destructive',
          handler: async () => {
            if (this.task) {
              await this.taskService.deleteTask(this.task.id);
              this.modalController.dismiss({ role: 'deleted' });
            }
          }
        }
      ]
    });

    await alert.present();
  }
}
