import { Component, OnInit } from '@angular/core';
import { Task } from '../models/task.model';
import { TaskService } from '../services/task.service';
import { ModalController, AlertController, PopoverController } from '@ionic/angular';
import { TaskModalComponent } from '../task-modal/task-modal.component';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-delegieren',
  templateUrl: './delegieren.page.html',
  styleUrls: ['./delegieren.page.scss'],
  standalone: false
})
export class DelegierenPage implements OnInit {
  tasks$: Observable<Task[]> = of([]);

  constructor(
    private taskService: TaskService,
    private modalController: ModalController,
    private alertController: AlertController,
    private popoverController: PopoverController
  ) { }

  ngOnInit() {
    this.tasks$ = this.taskService.getTasks().pipe(
      map(tasks => tasks.filter(t => t.status === 'delegieren'))
    );
  }

  async openModal(task?: Task) {
    const modal = await this.modalController.create({
      component: TaskModalComponent,
      componentProps: {
        mode: task ? 'edit' : 'add',
        task: task
      }
    });
    await modal.present();
  }

  async handleEdit(task: Task) {
    await this.popoverController.dismiss();
    const alert = await this.alertController.create({
      header: 'Bearbeiten',
      message: `Möchten Sie die Aufgabe "${task.title}" bearbeiten?`,
      buttons: [
        {
          text: 'Abbrechen',
          role: 'cancel'
        },
        {
          text: 'Bearbeiten',
          handler: () => {
            this.openModal(task);
          }
        }
      ]
    });
    await alert.present();
  }

  async handleDelete(task: Task) {
    await this.popoverController.dismiss();
    const alert = await this.alertController.create({
      header: 'Löschen',
      message: `Möchten Sie die Aufgabe "${task.title}" wirklich löschen?`,
      buttons: [
        {
          text: 'Abbrechen',
          role: 'cancel'
        },
        {
          text: 'Löschen',
          role: 'destructive',
          handler: async () => {
            await this.taskService.deleteTask(task.id);
          }
        }
      ]
    });
    await alert.present();
  }

  async handleMoveTo(task: Task, status: 'eingang' | 'todo') {
    await this.popoverController.dismiss();
    const statusLabel = status === 'eingang' ? 'Eingang' : 'Todo';
    const alert = await this.alertController.create({
      header: `Nach ${statusLabel} verschieben`,
      message: `Möchten Sie die Aufgabe "${task.title}" nach ${statusLabel} verschieben?`,
      buttons: [
        {
          text: 'Abbrechen',
          role: 'cancel'
        },
        {
          text: 'Verschieben',
          handler: async () => {
            const updatedTask = {
              ...task,
              status
            };
            await this.taskService.updateTask(updatedTask);
          }
        }
      ]
    });
    await alert.present();
  }
}
